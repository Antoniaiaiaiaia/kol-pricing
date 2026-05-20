import type {
  Classification,
  ClassificationInput,
  EngagementStats,
  Tier,
  Tweet,
  Warning,
} from "./types.js";
import { idealKOLs } from "../../config/ideal-kols.js";

/**
 * Crypto-native generic KOL classifier.
 *
 *   T  — Trader        (active on-chain / DEX / perp / TA)
 *   N  — NFT & Creator (collections, art, music, drops)
 *   B  — Builder       (engineers, OSS authors, infra)
 *   I  — Influencer    (research, alpha threads, narrative)
 *   M  — Mass          (150k+ generalists, paid-post only)
 *   +E (overlay)       — anyone visibly shipping an OSS tool
 */
const KEYWORDS: Record<Tier, string[]> = {
  T: [
    "trading", "trader", "trade ", "perp", "perpetual", "leverage", "leveraged",
    "long ", "short ", "hyperliquid", "dydx", "aevo", "drift", "gmx", "vertex",
    "paradex", "100x", "50x", "20x", "liquidation", "funding rate", "position",
    "ta ", "technical analysis", "chart", "support", "resistance", "candle",
    "rsi", "macd", "ema", "futures", "spot", "swap", "dex", "alpha trade",
    "p&l", "pnl", "scalp", "swing", "polymarket", "kalshi", "prediction market",
  ],
  N: [
    "nft", "collection", "minting", "minted", "mint ", "opensea", "magic eden",
    "blur.io", "blur ", "art", "artist", "curator", "drop", "generative", "pfp",
    "profile picture", "bayc", "azuki", "moonbirds", "miladys", "music nft",
    "on-chain art", "1/1", "ordinals", "inscription",
  ],
  B: [
    "building", "builder", " dev ", " devs", "developer", "engineer",
    "engineering", "founder", "cofounder", "co-founder", "open source",
    "opensource", "github.com/", "sdk", "library", "framework",
    "smart contract", "solidity", "rust", "foundry", "hardhat", "anchor",
    "infra", "protocol", "shipping", "shipped",
  ],
  I: [
    "research", "researcher", "analyst", "alpha", "thesis", "macro",
    "narrative", "on-chain analysis", "glassnode", "dune", "defi llama",
    "messari", "delphi", "paradigm", "vc ", "venture", "fund",
  ],
  M: [],
};

const TOOL_BUILDER_KEYWORDS = [
  "building ", "github.com/", "open source", "opensource",
  "dev tool", "shipped", "shipping",
];

const TIER_ORDER: Tier[] = ["T", "N", "B", "I", "M"];

export function computeEngagement(
  tweets: Tweet[],
  followers: number
): EngagementStats {
  if (tweets.length === 0 || followers === 0) {
    return {
      avg_likes: 0, avg_retweets: 0, avg_replies: 0,
      avg_impressions: 0, engagement_rate: 0,
    };
  }
  const sum = tweets.reduce(
    (acc, t) => {
      acc.likes += t.public_metrics.like_count;
      acc.rts += t.public_metrics.retweet_count;
      acc.replies += t.public_metrics.reply_count;
      acc.impressions += t.public_metrics.impression_count;
      return acc;
    },
    { likes: 0, rts: 0, replies: 0, impressions: 0 }
  );
  const n = tweets.length;
  return {
    avg_likes: round(sum.likes / n, 2),
    avg_retweets: round(sum.rts / n, 2),
    avg_replies: round(sum.replies / n, 2),
    avg_impressions: Math.round(sum.impressions / n),
    engagement_rate: round(
      ((sum.likes + sum.rts + sum.replies) / n / followers) * 100,
      3
    ),
  };
}

function round(n: number, digits: number): number {
  const f = Math.pow(10, digits);
  return Math.round(n * f) / f;
}

function buildHaystack(input: ClassificationInput): {
  text: string;
  contextTags: string[];
} {
  const bio = (input.profile.description || "").toLowerCase();
  const tweetText = input.tweets.map((t) => t.text.toLowerCase()).join(" • ");
  const contextTags: string[] = [];
  for (const t of input.tweets) {
    for (const ca of t.context_annotations || []) {
      if (ca.entity?.name) contextTags.push(ca.entity.name);
      if (ca.domain?.name) contextTags.push(ca.domain.name);
    }
  }
  return {
    text: `${bio}\n${tweetText}\n${contextTags.join(" ").toLowerCase()}`,
    contextTags,
  };
}

function scoreTier(
  tier: Tier,
  haystack: string
): { hits: number; matched: string[] } {
  const matched: string[] = [];
  let hits = 0;
  for (const kw of KEYWORDS[tier]) {
    if (haystack.includes(kw)) {
      hits++;
      matched.push(kw);
    }
  }
  return { hits, matched };
}

export function classify(input: ClassificationInput): Classification {
  const { text: haystack, contextTags } = buildHaystack(input);
  const followers = input.profile.followers_count;

  const scores: Record<Tier, { hits: number; matched: string[] }> = {
    T: scoreTier("T", haystack),
    N: scoreTier("N", haystack),
    B: scoreTier("B", haystack),
    I: scoreTier("I", haystack),
    M: { hits: 0, matched: [] },
  };

  // User-defined extra keywords boost their first preferred tier
  const extraMatched: string[] = [];
  for (const kw of idealKOLs.extra_keywords) {
    if (kw && haystack.includes(kw.toLowerCase())) extraMatched.push(kw);
  }
  if (extraMatched.length && idealKOLs.preferred_tiers[0]) {
    const target = idealKOLs.preferred_tiers[0];
    scores[target].hits += extraMatched.length;
    scores[target].matched.push(...extraMatched);
  }

  let is_tool_builder = false;
  const matchedTool: string[] = [];
  for (const kw of TOOL_BUILDER_KEYWORDS) {
    if (haystack.includes(kw)) {
      is_tool_builder = true;
      matchedTool.push(kw);
    }
  }

  let chosen: Tier = "M";
  let maxHits = 0;
  for (const tier of TIER_ORDER) {
    if (tier === "M") continue;
    const h = scores[tier].hits;
    if (h > maxHits) {
      maxHits = h;
      chosen = tier;
    }
  }
  if (maxHits === 0) chosen = "M";

  const preferred = idealKOLs.preferred_tiers.includes(chosen);
  const excluded = idealKOLs.excluded_tiers.includes(chosen);

  return {
    tier: chosen,
    is_tool_builder,
    preferred,
    excluded,
    rationale: buildRationale(
      chosen,
      is_tool_builder,
      scores[chosen].matched,
      matchedTool,
      followers,
      preferred,
      excluded
    ),
    matched_keywords: [...scores[chosen].matched, ...matchedTool],
    matched_context_tags: dedupeFirst(contextTags, 6),
  };
}

function dedupeFirst(arr: string[], n: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const x of arr) {
    if (!seen.has(x)) {
      seen.add(x);
      out.push(x);
    }
    if (out.length >= n) break;
  }
  return out;
}

function buildRationale(
  tier: Tier,
  toolBuilder: boolean,
  primaryKws: string[],
  toolKws: string[],
  followers: number,
  preferred: boolean,
  excluded: boolean
): string {
  const tierName: Record<Tier, string> = {
    T: "Trader",
    N: "NFT / Creator",
    B: "Builder",
    I: "Influencer / Research",
    M: "Mass-reach generalist",
  };
  const head = excluded
    ? `${tierName[tier]} — flagged as out-of-scope per your ideal-KOL config.`
    : preferred
    ? `${tierName[tier]} — matches your ideal-KOL profile.`
    : `${tierName[tier]}.`;

  if (tier === "M") {
    if (followers >= 150_000) {
      return `${head} ${followers.toLocaleString()} followers and no specific tier signal. Treat as brand-reach play only — paid posts, no leaderboard / ambassador.`;
    }
    return `${head} No tier-specific signal found. Audience fit unclear without further research.`;
  }

  const kwQuote = primaryKws.slice(0, 4).join(", ");
  const tail = toolBuilder
    ? ` Also a tool builder (matched: ${toolKws.slice(0, 3).join(", ")}) — explore integration upside.`
    : "";
  return `${head} Matched [${kwQuote}] in bio and/or recent tweets.${tail}`;
}

export function buildWarnings(
  profile: ClassificationInput["profile"],
  engagement: EngagementStats,
  classification: Classification
): Warning[] {
  const warnings: Warning[] = [];

  if (profile.protected) {
    warnings.push({ level: "danger", message: "Private account — can't evaluate. Skip." });
    return warnings;
  }

  if (
    profile.followers_count < idealKOLs.min_followers &&
    !classification.is_tool_builder
  ) {
    warnings.push({
      level: "warn",
      message: `Followers ${profile.followers_count} — below your minimum (${idealKOLs.min_followers}).`,
    });
  }

  const ageMonths =
    (Date.now() - Date.parse(profile.created_at)) / (1000 * 60 * 60 * 24 * 30);
  if (ageMonths < 6 && profile.followers_count < 5000) {
    warnings.push({
      level: "warn",
      message: `Account < 6 months old (${Math.round(ageMonths)}mo) and < 5k followers — possible bot.`,
    });
  }

  const floor = idealKOLs.engagement_floor_pct;
  if (engagement.engagement_rate < floor) {
    warnings.push({
      level: "danger",
      message: `Engagement ${engagement.engagement_rate}% — below your floor of ${floor}%. Likely bot followers or shadowban.`,
    });
  } else if (engagement.engagement_rate > 8) {
    warnings.push({
      level: "info",
      message: `Engagement ${engagement.engagement_rate}% is excellent — can pay 10–20% above base.`,
    });
  }

  if (classification.excluded) {
    warnings.push({
      level: "danger",
      message: `Tier ${classification.tier} is excluded by your ideal-KOL config. Do not engage.`,
    });
  }

  return warnings;
}
