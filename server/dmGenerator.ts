import type { KOLReport, Tweet } from "../src/lib/types.js";
import { product } from "../config/product.js";

/**
 * DM provider auto-detection:
 *   ANTHROPIC_API_KEY set → Anthropic (Claude Haiku 4.5)
 *   DEEPSEEK_API_KEY set  → DeepSeek (deepseek-chat)
 *   Both set             → Anthropic preferred (backward compatible)
 *   Neither set          → silent no-op, rest of tool still works
 */

type Provider = "anthropic" | "deepseek" | "none";

function detectProvider(): Provider {
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (process.env.DEEPSEEK_API_KEY) return "deepseek";
  return "none";
}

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
  const provider = detectProvider();
  if (provider === "none") return "";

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

  if (provider === "deepseek") {
    return callDeepSeek(sys, userMsg);
  }
  return callAnthropic(sys, userMsg);
}

// ── Anthropic (Claude Haiku 4.5) ──────────────────────────────────

async function callAnthropic(system: string, userMessage: string): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY!;
  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 400,
      system,
      messages: [{ role: "user", content: userMessage }],
    }),
  });

  if (!resp.ok) {
    const err = await resp.text().catch(() => "");
    throw new Error(`Anthropic API error ${resp.status}: ${err.slice(0, 200)}`);
  }

  const data = (await resp.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };
  const block = data.content?.[0];
  if (block?.type !== "text" || !block.text) return "";
  return block.text.trim();
}

// ── DeepSeek (deepseek-chat) ───────────────────────────────────────

async function callDeepSeek(system: string, userMessage: string): Promise<string> {
  const key = process.env.DEEPSEEK_API_KEY!;
  const resp = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: system },
        { role: "user", content: userMessage },
      ],
      max_tokens: 400,
      temperature: 0.7,
    }),
  });

  if (!resp.ok) {
    const err = await resp.text().catch(() => "");
    throw new Error(`DeepSeek API error ${resp.status}: ${err.slice(0, 200)}`);
  }

  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() ?? "";
}

// ── Shared ─────────────────────────────────────────────────────────

function formatOffer(rec: KOLReport["recommendation"]): string {
  const parts: string[] = [];
  if (rec.cash_low && rec.cash_high) parts.push(`$${rec.cash_low}–$${rec.cash_high} cash`);
  if (rec.affiliate_pct) parts.push(`+ ${rec.affiliate_pct}% LTV revenue share`);
  const collab = rec.top_pick_collab.replace("_", " ");
  return `${collab} deal: ${parts.join(" + ")}`;
}
