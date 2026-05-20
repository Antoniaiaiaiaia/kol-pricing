import { Hono } from "hono";
import { cors } from "hono/cors";
import { parseHandle } from "../src/lib/parseHandle.js";
import {
  classify,
  computeEngagement,
  buildWarnings,
} from "../src/lib/classifier.js";
import { assembleReport } from "../src/lib/pricing.js";
import { fetchProfile, fetchRecentTweets, XAPIError } from "./xClient.js";
import { generateDM } from "./dmGenerator.js";
import type { KOLReport, Tweet } from "../src/lib/types.js";

const app = new Hono();
app.use("*", cors());

app.get("/api/health", (c) => c.json({ ok: true, ts: new Date().toISOString() }));

async function lookupAndBuild(
  handle: string,
  options: { generateDm: boolean }
): Promise<{ report: KOLReport; tweets: Tweet[]; status: number } | { error: string; status: number }> {
  const start = Date.now();
  try {
    const profile = await fetchProfile(handle);
    let tweets: Tweet[] = [];
    if (!profile.protected) {
      try {
        tweets = await fetchRecentTweets(profile.id, 10);
      } catch {
        tweets = [];
      }
    }
    const engagement = computeEngagement(tweets, profile.followers_count);
    const classification = classify({ profile, tweets });
    const warnings = buildWarnings(profile, engagement, classification);
    const report: KOLReport = assembleReport(
      handle,
      profile,
      engagement,
      classification,
      warnings,
      Date.now() - start
    );
    if (options.generateDm && !profile.protected) {
      try {
        report.dm_template = await generateDM({ report, recentTweets: tweets });
      } catch (e) {
        console.error("DM generation failed:", e);
      }
    }
    return { report, tweets, status: 200 };
  } catch (e) {
    if (e instanceof XAPIError) {
      if (e.status === 404) return { error: "User not found on X.", status: 404 };
      if (e.status === 429)
        return { error: "X API rate-limited. Try again in a few minutes.", status: 429 };
      return { error: `X API error: ${e.title}`, status: 502 };
    }
    console.error("lookup failed", e);
    return { error: "Internal error.", status: 500 };
  }
}

app.post("/api/lookup", async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as {
    handle?: string;
    generate_dm?: boolean;
  };
  const handle = parseHandle(body.handle ?? "");
  if (!handle) {
    return c.json({ error: "Invalid handle. Expected @username or x.com URL." }, 400);
  }
  const result = await lookupAndBuild(handle, { generateDm: body.generate_dm !== false });
  if ("error" in result) return c.json({ error: result.error }, result.status as 400);
  return c.json(result.report);
});

app.post("/api/dm", async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as {
    handle?: string;
    tone?: string;
  };
  const handle = parseHandle(body.handle ?? "");
  if (!handle) return c.json({ error: "Invalid handle." }, 400);

  // Re-run classification — no cache layer in this build.
  const result = await lookupAndBuild(handle, { generateDm: false });
  if ("error" in result) return c.json({ error: result.error }, result.status as 400);

  try {
    const dm = await generateDM({
      report: result.report,
      recentTweets: result.tweets,
      tone: body.tone,
    });
    return c.json({ dm });
  } catch (e) {
    return c.json(
      { error: `DM generation failed: ${(e as Error).message}` },
      500
    );
  }
});

export default app;
