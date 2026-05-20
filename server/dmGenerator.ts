import Anthropic from "@anthropic-ai/sdk";
import type { KOLReport, Tweet } from "../src/lib/types.js";
import { product } from "../config/product.js";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (client) return client;
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY not set");
  client = new Anthropic({ apiKey: key });
  return client;
}

const MODEL = "claude-haiku-4-5-20251001";

const TONE_INSTRUCTIONS: Record<string, string> = {
  default:
    "Practitioner, direct, slightly warm. Sentence-level English. No hype, no emojis, no marketing-speak. Reference one specific recent tweet they posted.",
  formal: "Professional, like an institutional BD email. No slang, no abbreviations.",
  casual: "Friendly DM tone, contractions OK, can open with a small genuine compliment.",
  chinese:
    "Switch to natural conversational Chinese (中文), keep it crisp, mention one specific recent tweet from them.",
};

export interface DMInput {
  report: KOLReport;
  recentTweets: Tweet[];
  tone?: string;
}

export async function generateDM(input: DMInput): Promise<string> {
  const { report, recentTweets, tone = "default" } = input;
  const toneInstr = TONE_INSTRUCTIONS[tone] ?? TONE_INSTRUCTIONS.default;

  const rec = report.recommendation;
  const offer =
    rec.top_pick_collab === "skip"
      ? "a low-commitment KOC affiliate trial (zero base, % LTV cut, gift access)"
      : formatOffer(rec);

  const recentSamples = recentTweets
    .slice(0, 6)
    .map((t, i) => `[${i + 1}] ${t.text.replace(/\s+/g, " ").trim().slice(0, 220)}`)
    .join("\n");

  const sys = `You write outbound DMs for the growth team at ${product.name}. Output ONLY the DM body (no subject, no greeting from us, no signature). 60–110 words. ${toneInstr}`;

  const userMsg = `KOL handle: @${report.profile.username}
Display name: ${report.profile.name}
Bio: ${report.profile.description || "(empty)"}
Followers: ${report.profile.followers_count.toLocaleString()}
Tier: ${report.classification.tier}${report.classification.is_tool_builder ? "+E (tool builder)" : ""}

What we're pitching: ${product.name} — ${product.tagline}
About us: ${product.pitch}
Desired action: ${product.desired_action}
Product URL: ${product.url}

Offer to make them: ${offer}.

Recent tweets we should reference exactly one of (don't fabricate):
${recentSamples || "(no recent tweets returned)"}

Constraints:
- Quote or paraphrase one specific recent tweet — be concrete, don't say "your great content".
- No emojis. No exclamation marks. No "Hope this finds you well".
- Mention ${product.name} naturally. End with a single low-friction ask, not a hard sell.`;

  const resp = await getClient().messages.create({
    model: MODEL,
    max_tokens: 400,
    system: sys,
    messages: [{ role: "user", content: userMsg }],
  });
  const block = resp.content[0];
  if (!block || block.type !== "text") return "";
  return block.text.trim();
}

function formatOffer(rec: KOLReport["recommendation"]): string {
  const parts: string[] = [];
  if (rec.cash_low && rec.cash_high) parts.push(`$${rec.cash_low}–$${rec.cash_high} cash`);
  if (rec.affiliate_pct) parts.push(`+ ${rec.affiliate_pct}% LTV revenue share`);
  const collab = rec.top_pick_collab.replace("_", " ");
  return `${collab} deal: ${parts.join(" + ")}`;
}
