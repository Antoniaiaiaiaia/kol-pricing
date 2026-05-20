import type {
  Classification,
  CollabType,
  EngagementStats,
  KOLReport,
  PricingMatrixRow,
  Recommendation,
  ROIEstimate,
  Tier,
  XProfile,
} from "./types.js";
import { product } from "../../config/product.js";

/**
 * Reference pricing tables — adjust to your market.
 * Cash values are USD. Drop "sparks / plan" concepts that don't apply outside
 * a credit-based product; treat them as a separate offer alongside cash.
 */
interface TierRow {
  collab_type: CollabType;
  recommended: "yes" | "maybe" | "no";
  cash_low: number;
  cash_high: number;
  term: string;
  note: string;
}

const TIER_T: TierRow[] = [
  { collab_type: "oneshot",    recommended: "yes",   cash_low: 400, cash_high: 1000, term: "1 tweet",   note: "Volume / on-chain product launch." },
  { collab_type: "activity",   recommended: "yes",   cash_low: 700, cash_high: 1500, term: "2–6 weeks", note: "Trading contest / PnL leaderboard. Top pick." },
  { collab_type: "ambassador", recommended: "yes",   cash_low: 700, cash_high: 1800, term: "3–6 mo",    note: "High-frequency content fits this tier." },
  { collab_type: "affiliate",  recommended: "yes",   cash_low: 200, cash_high: 400,  term: "ongoing",   note: "Base + 20–30% trading-fee / LTV share." },
  { collab_type: "launch",     recommended: "yes",   cash_low: 500, cash_high: 1500, term: "7–14 days", note: "Use for product / feature launches." },
];

const TIER_N: TierRow[] = [
  { collab_type: "oneshot",    recommended: "yes",   cash_low: 300, cash_high: 800,  term: "1 tweet",   note: "Drop announcements / curated picks." },
  { collab_type: "activity",   recommended: "maybe", cash_low: 500, cash_high: 1200, term: "2–4 weeks", note: "Only if activity has visual / creator hook." },
  { collab_type: "ambassador", recommended: "yes",   cash_low: 500, cash_high: 1500, term: "3–6 mo",    note: "Curator voice converts steadily." },
  { collab_type: "affiliate",  recommended: "maybe", cash_low: 200, cash_high: 400,  term: "ongoing",   note: "NFT audience converts slower to non-NFT products." },
  { collab_type: "launch",     recommended: "yes",   cash_low: 400, cash_high: 1200, term: "7–14 days", note: "Drop / collection launches." },
];

const TIER_B: TierRow[] = [
  { collab_type: "oneshot",    recommended: "maybe", cash_low: 200, cash_high: 600,  term: "1 tweet",   note: "Builders rarely run pure paid posts." },
  { collab_type: "activity",   recommended: "yes",   cash_low: 400, cash_high: 1000, term: "2–6 weeks", note: "Hackathon / dev contest cohort." },
  { collab_type: "ambassador", recommended: "yes",   cash_low: 500, cash_high: 1500, term: "6+ mo",     note: "Long-term tutorial / education content." },
  { collab_type: "affiliate",  recommended: "yes",   cash_low: 200, cash_high: 400,  term: "ongoing",   note: "Base + 20–30% LTV. Builder audience converts." },
  { collab_type: "launch",     recommended: "yes",   cash_low: 400, cash_high: 1200, term: "7–14 days", note: "Dev-tool / SDK launches." },
];

const TIER_I: TierRow[] = [
  { collab_type: "oneshot",    recommended: "yes",   cash_low: 600, cash_high: 1800, term: "1 tweet",   note: "Research thread / framing piece." },
  { collab_type: "activity",   recommended: "maybe", cash_low: 800, cash_high: 1800, term: "2–6 weeks", note: "Activity only if it has a research angle." },
  { collab_type: "ambassador", recommended: "yes",   cash_low: 800, cash_high: 2000, term: "3–12 mo",   note: "Ongoing thesis / research content." },
  { collab_type: "affiliate",  recommended: "maybe", cash_low: 300, cash_high: 500,  term: "ongoing",   note: "Mixed conversion — research audience varies." },
  { collab_type: "launch",     recommended: "yes",   cash_low: 800, cash_high: 1800, term: "7–14 days", note: "Use for narrative-setting launches." },
];

const TIER_M: TierRow[] = [
  { collab_type: "oneshot",    recommended: "yes",   cash_low: 2000, cash_high: 6000, term: "1 tweet",   note: "Brand-reach play. Pin 24h." },
  { collab_type: "activity",   recommended: "no",    cash_low: 0,    cash_high: 0,    term: "—",         note: "Top-tier KOLs do not actually sign up and play." },
  { collab_type: "ambassador", recommended: "no",    cash_low: 0,    cash_high: 0,    term: "—",         note: "ROI is dreadful at this price." },
  { collab_type: "affiliate",  recommended: "no",    cash_low: 0,    cash_high: 0,    term: "—",         note: "Top influencers don't accept rev share." },
  { collab_type: "launch",     recommended: "yes",   cash_low: 3000, cash_high: 8000, term: "7–14 days", note: "Use for major launches as a volume anchor." },
];

const MATRIX: Record<Tier, TierRow[]> = { T: TIER_T, N: TIER_N, B: TIER_B, I: TIER_I, M: TIER_M };

interface TierConversion {
  impression_rate: number;
  effective_view_rate: number;
  registration_rate: number;
  subscription_rate: number;
}

const CONVERSION: Record<Tier, TierConversion> = {
  T: { impression_rate: 0.06, effective_view_rate: 0.30, registration_rate: 0.20, subscription_rate: 0.10 },
  N: { impression_rate: 0.05, effective_view_rate: 0.28, registration_rate: 0.10, subscription_rate: 0.08 },
  B: { impression_rate: 0.07, effective_view_rate: 0.30, registration_rate: 0.15, subscription_rate: 0.12 },
  I: { impression_rate: 0.06, effective_view_rate: 0.30, registration_rate: 0.12, subscription_rate: 0.10 },
  M: { impression_rate: 0.08, effective_view_rate: 0.30, registration_rate: 0.05, subscription_rate: 0.08 },
};

const TOUCH_POINTS: Record<CollabType, number> = {
  oneshot: 1, activity: 6, ambassador: 5, affiliate: 2.5, launch: 4,
};

export function buildMatrix(
  classification: Classification,
  engagement: EngagementStats,
  warnings_have_danger: boolean
): PricingMatrixRow[] {
  const base = MATRIX[classification.tier];
  const toolBoost = classification.is_tool_builder ? 1.20 : 1.0;
  const engBoost = engagement.engagement_rate < 0.5 ? 0.7 : 1.0;

  return base.map((row) => ({
    collab_type: row.collab_type,
    recommended:
      warnings_have_danger && classification.tier !== "M"
        ? row.recommended === "yes" ? "maybe" : row.recommended
        : row.recommended,
    cash_low: row.recommended === "no" ? 0 : Math.round(row.cash_low * toolBoost * engBoost),
    cash_high: row.recommended === "no" ? 0 : Math.round(row.cash_high * toolBoost * engBoost),
    term: row.term,
    note: row.note,
  }));
}

export function chooseTopPick(
  tier: Tier,
  matrix: PricingMatrixRow[],
  engagement: EngagementStats,
  excluded: boolean
): CollabType | "skip" {
  if (excluded) return "skip";
  if (tier !== "M" && engagement.engagement_rate < 0.1) return "skip";

  const defaults: Record<Tier, CollabType> = {
    T: "activity",
    N: "oneshot",
    B: "ambassador",
    I: "oneshot",
    M: "oneshot",
  };
  const pick = defaults[tier];
  const row = matrix.find((r) => r.collab_type === pick);
  if (row && row.recommended !== "no") return pick;
  return (matrix.find((r) => r.recommended === "yes")?.collab_type ?? "skip") as CollabType | "skip";
}

export function estimateROI(
  profile: XProfile,
  engagement: EngagementStats,
  classification: Classification,
  collab: CollabType,
  cashAvg: number
): ROIEstimate {
  const conv = CONVERSION[classification.tier];
  const touches = TOUCH_POINTS[collab];
  const followers = profile.followers_count;

  let effective =
    touches * followers * conv.impression_rate * conv.effective_view_rate;
  if (engagement.engagement_rate < 0.5) effective *= 0.3;

  const regs = effective * conv.registration_rate;
  const subs = regs * conv.subscription_rate;
  const ltv = subs * product.ltv_usd;
  const roi = cashAvg > 0 ? (ltv - cashAvg) / cashAvg : 0;
  return {
    effective_impressions: Math.round(effective),
    estimated_registrations: Math.round(regs),
    estimated_subscriptions: Math.round(subs),
    estimated_ltv_revenue: Math.round(ltv),
    cash_cost: Math.round(cashAvg),
    roi_multiplier: Math.round(roi * 100) / 100,
  };
}

const CONTRACT_TERMS: Record<CollabType, string[]> = {
  oneshot: [
    "1 original tweet (no RT/quote) within 48 hours of contract.",
    "Tag your brand handle + use the provided UTM link.",
    "Tweet content reviewed 24 hours before publish.",
    "Tweet must remain live for ≥ 30 days.",
  ],
  activity: [
    "Sign up + bind X handle within 48 hours.",
    "1 enrollment tweet + 3 progress tweets + 1 final-result tweet.",
    "Discount 20% per missed tweet.",
    "Must use UTM tied to the activity slug.",
  ],
  ambassador: [
    "Monthly retainer: 4 original threads + 2 quote-retweets + 1 deep piece.",
    "Quarterly: 1 Space / livestream appearance.",
    "Exclusivity: no paid content for direct competitors during retainer.",
    "Quarterly review; unmet quarter prorated as refund.",
  ],
  affiliate: [
    "1-month base salary + referral code issued at onboard.",
    "Revenue share on signups for 12 months from each referred user.",
    "Anti-fraud: same-IP, self-buys, disposable emails voided.",
    "Monthly payout on the 10th.",
  ],
  launch: [
    "Day 0: announcement tweet (required).",
    "Day +3: hands-on / first-impression tweet.",
    "Day +7: data or result recap tweet.",
    "Launch-specific UTM on all 3.",
    "Early access provided 7 days before launch.",
  ],
};

export function buildRecommendation(
  profile: XProfile,
  engagement: EngagementStats,
  classification: Classification,
  matrix: PricingMatrixRow[]
): Recommendation {
  const topPick = chooseTopPick(
    classification.tier,
    matrix,
    engagement,
    classification.excluded
  );

  if (topPick === "skip") {
    return {
      top_pick_collab: "skip",
      cash_low: 0,
      cash_high: 0,
      affiliate_pct: null,
      rationale: classification.excluded
        ? "Tier excluded by your ideal-KOL config. Skip."
        : "Engagement too low and audience fit too weak for a paid deal. Either pass or offer a zero-cash affiliate trial.",
      contract_terms: [
        "Zero base, gift access, % LTV referral cut only.",
        "Custom UTM, no minimum tweet KPI.",
        "Drop after 2 months if signups < 5.",
      ],
      roi: estimateROI(profile, engagement, classification, "oneshot", 0),
    };
  }

  const row = matrix.find((r) => r.collab_type === topPick)!;
  const cashAvg = (row.cash_low + row.cash_high) / 2;

  const affiliatePct =
    topPick === "affiliate"
      ? classification.tier === "T" ? 25
        : classification.tier === "B" ? 25
        : classification.tier === "N" ? 20
        : classification.tier === "I" ? 20
        : null
      : null;

  return {
    top_pick_collab: topPick,
    cash_low: row.cash_low,
    cash_high: row.cash_high,
    affiliate_pct: affiliatePct,
    rationale: `${tierLabel(classification.tier)} match → ${row.collab_type.toUpperCase()} at $${row.cash_low}–${row.cash_high}. ${row.note}`,
    contract_terms: CONTRACT_TERMS[topPick],
    roi: estimateROI(profile, engagement, classification, topPick, cashAvg),
  };
}

function tierLabel(t: Tier): string {
  return {
    T: "Trader",
    N: "NFT / Creator",
    B: "Builder",
    I: "Influencer / Research",
    M: "Mass-reach",
  }[t];
}

export function assembleReport(
  handle: string,
  profile: XProfile,
  engagement: EngagementStats,
  classification: Classification,
  warnings: KOLReport["warnings"],
  latencyMs: number
): Omit<KOLReport, "dm_template"> {
  const hasDanger = warnings.some((w) => w.level === "danger");
  const matrix = buildMatrix(classification, engagement, hasDanger);
  const recommendation = buildRecommendation(profile, engagement, classification, matrix);
  return {
    handle,
    profile,
    engagement,
    classification,
    warnings,
    matrix,
    recommendation,
    fetched_at: new Date().toISOString(),
    api_latency_ms: latencyMs,
  };
}
