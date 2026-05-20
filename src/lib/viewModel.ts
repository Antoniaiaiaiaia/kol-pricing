import type {
  Classification,
  CollabType,
  EngagementStats,
  KOLReport,
  PricingMatrixRow,
  ROIEstimate,
  Tier,
} from "./types.js";
import {
  fmtCashRange,
  fmtCollab,
  fmtCount,
  fmtMoney,
  fmtMonth,
  fmtNumber,
  handleAgeYears,
} from "./format.js";

const TIER_LABELS: Record<Tier, string> = {
  T: "Trader",
  N: "NFT / Creator",
  B: "Builder",
  I: "Influencer / Research",
  M: "Mass-reach",
};

export interface MetricVM {
  label: string;
  value: string;
  sub?: string;
  tone: "neutral" | "green" | "amber" | "red";
}

export interface ProfileHeaderVM {
  name: string;
  handle: string;
  bio: string;
  verified: boolean;
  gold: boolean;
  location?: string;
  joined: string;
  handleAge: string;
  avatarUrl?: string;
  metrics: MetricVM[];
}

export interface VerdictVM {
  tier: Tier | string;
  plusE: boolean;
  muted: boolean;
  tierLabel: string;
  preferred: boolean;
  excluded: boolean;
  rationale: string;
  tags: string[];
}

export type CollabFit = "rec" | "ok" | "no" | "red";
export interface CollabRowVM {
  type: string;
  collab_type: CollabType;
  fit: CollabFit;
  locked: boolean;
  cash: string;
  term: string;
  note: string;
}

export interface RoiSegmentVM {
  pct: number;
  label: string;
  value: string;
  color: string;
}
export interface RoiVM {
  bar: RoiSegmentVM[];
  multiplier: string;
  negative: boolean;
  bonus?: string;
}
export interface TopPickStatVM {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}
export interface TopPickVM {
  title: string;
  stats: TopPickStatVM[];
  rationale: string;
  roi: RoiVM;
}

export interface WarningVM {
  severity: "red" | "amber";
  tag: string;
  detail: string;
}

export interface AuditVM {
  when: string;
  latency: string;
  tokens: string;
  methodology: string;
}

export interface ResultVM {
  handle: string;
  recommendedTag: "green" | "red" | "ink" | "amber";
  recommendedLabel: string;
  profile: ProfileHeaderVM;
  verdict: VerdictVM;
  warnings: WarningVM[];
  warningsCritical: boolean;
  rows: CollabRowVM[];
  pick: TopPickVM;
  contract: { title: string; detail?: string }[];
  dm: { text: string; highlight?: boolean }[];
  audit: AuditVM;
}

function metricTone(
  rate: number,
  kind: "engagement" | "impressions"
): MetricVM["tone"] {
  if (kind === "engagement") {
    if (rate < 0.5) return "red";
    if (rate < 1.5) return "amber";
    return "green";
  }
  if (rate < 200) return "red";
  if (rate < 1000) return "amber";
  return "green";
}

function fitFromRow(r: PricingMatrixRow, tier: Tier): { fit: CollabFit; locked: boolean } {
  if (r.recommended === "yes") return { fit: "rec", locked: false };
  if (r.recommended === "maybe") return { fit: "ok", locked: false };
  if (tier === "M") return { fit: "no", locked: true };
  return { fit: "red", locked: false };
}

function recommendedTag(report: KOLReport): {
  tone: ResultVM["recommendedTag"];
  label: string;
} {
  const hasDanger = report.warnings.some((w) => w.level === "danger");
  if (report.classification.excluded) return { tone: "red", label: "Out of scope" };
  if (hasDanger) return { tone: "red", label: "Skip recommended" };
  if (report.classification.tier === "M") return { tone: "ink", label: "One-shot only" };
  if (report.recommendation.top_pick_collab === "skip")
    return { tone: "amber", label: "Manual review" };
  if (report.classification.preferred) return { tone: "green", label: "Preferred fit" };
  return { tone: "green", label: "Recommended" };
}

function buildBar(roi: ROIEstimate, collab: CollabType | "skip"): RoiVM {
  return {
    bar: [
      {
        pct: roi.cash_cost > 0 ? 18 : 12,
        label: "Cash cost",
        value: roi.cash_cost > 0 ? `$${fmtMoney(roi.cash_cost)}` : "$0",
        color: "#9D2A2A",
      },
      {
        pct: 14,
        label: "Touch",
        value: `${fmtCount(roi.effective_impressions)} eff`,
        color: "#646262",
      },
      {
        pct: 30,
        label: "Registrations",
        value: `~${fmtCount(roi.estimated_registrations)}`,
        color: "#15171A",
      },
      {
        pct: 38,
        label: "LTV revenue",
        value: `$${fmtMoney(roi.estimated_ltv_revenue)}`,
        color: "#1AB173",
      },
    ],
    multiplier:
      roi.roi_multiplier === 0
        ? collab === "skip" ? "skip" : "—"
        : roi.roi_multiplier < 0
        ? `${Math.round(roi.roi_multiplier * 100)}%`
        : `${roi.roi_multiplier.toFixed(roi.roi_multiplier >= 10 ? 0 : 2).replace(/\.00$/, "")}×`,
    negative: roi.roi_multiplier < 0 || collab === "skip",
  };
}

function highlightDm(dm: string): { text: string; highlight?: boolean }[] {
  if (!dm) return [{ text: "" }];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*/g;
  const out: { text: string; highlight?: boolean }[] = [];
  let i = 0;
  for (const m of dm.matchAll(re)) {
    const start = m.index ?? 0;
    if (start > i) out.push({ text: dm.slice(i, start) });
    out.push({ text: m[1] || m[2], highlight: true });
    i = start + m[0].length;
  }
  if (i < dm.length) out.push({ text: dm.slice(i) });
  return out.length ? out : [{ text: dm }];
}

export function toResultVM(report: KOLReport): ResultVM {
  const p = report.profile;
  const c = report.classification;
  const e = report.engagement;
  const rec = report.recommendation;
  const tier = c.tier as Tier;

  const metrics: MetricVM[] = [
    {
      label: "Followers",
      value: fmtNumber(p.followers_count),
      sub: `${fmtCount(p.following_count)} following`,
      tone: "neutral",
    },
    {
      label: "Avg engagement",
      value: `${e.engagement_rate.toFixed(2)}%`,
      sub:
        e.engagement_rate < 0.5 ? "critical · below floor"
        : e.engagement_rate < 1.5 ? "borderline" : "healthy",
      tone: metricTone(e.engagement_rate, "engagement"),
    },
    {
      label: "Avg impressions",
      value: fmtCount(e.avg_impressions),
      sub: e.avg_impressions < 200 ? "possible shadowban" : "last 10 posts",
      tone: metricTone(e.avg_impressions, "impressions"),
    },
    {
      label: "Tweet count",
      value: fmtNumber(p.tweet_count),
      sub: `${fmtCount(p.listed_count)} lists`,
      tone: "neutral",
    },
  ];

  const verdict: VerdictVM = {
    tier,
    plusE: c.is_tool_builder,
    muted: report.warnings.some((w) => w.level === "danger") || c.excluded,
    tierLabel: TIER_LABELS[tier] || tier,
    preferred: c.preferred,
    excluded: c.excluded,
    rationale: c.rationale,
    tags: c.matched_keywords.slice(0, 6),
  };

  const rows: CollabRowVM[] = report.matrix.map((r) => {
    const { fit, locked } = fitFromRow(r, tier);
    return {
      type: fmtCollab(r.collab_type),
      collab_type: r.collab_type,
      fit,
      locked,
      cash: fmtCashRange(r.cash_low, r.cash_high),
      term: r.term,
      note: r.note,
    };
  });

  const isSkip = rec.top_pick_collab === "skip";
  const pick: TopPickVM = {
    title: isSkip ? "Skip — manual review or zero-cash trial" : fmtCollab(rec.top_pick_collab),
    stats: [
      {
        label: "Cash",
        value: isSkip ? "$0" : fmtCashRange(rec.cash_low, rec.cash_high),
        sub: isSkip ? "do not commit budget" : "negotiable",
        accent: !isSkip,
      },
      { label: "Term", value: report.matrix.find((r) => r.collab_type === rec.top_pick_collab)?.term ?? "—" },
      {
        label: "Affiliate cut",
        value: rec.affiliate_pct ? `${rec.affiliate_pct}% LTV` : "—",
        sub: rec.affiliate_pct ? "12 months" : undefined,
      },
      {
        label: "Preferred",
        value: c.preferred ? "yes" : c.excluded ? "no" : "neutral",
        sub: "per your config",
      },
    ],
    rationale: rec.rationale,
    roi: buildBar(rec.roi, rec.top_pick_collab),
  };

  const contract = rec.contract_terms.map((t) => ({ title: t }));

  const warnings: WarningVM[] = report.warnings.map((w) => ({
    severity: w.level === "danger" ? "red" : "amber",
    tag: w.message.split("—")[0]?.trim() || w.message.split(".")[0],
    detail: w.message.includes("—")
      ? w.message.split("—").slice(1).join("—").trim()
      : w.message,
  }));
  const warningsCritical = warnings.some((w) => w.severity === "red");

  const audit: AuditVM = {
    when: new Date(report.fetched_at).toLocaleString("en-US", {
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false,
    }),
    latency: `${(report.api_latency_ms / 1000).toFixed(1)}s`,
    tokens: report.dm_template
      ? `~${fmtCount(Math.round(report.dm_template.length / 4))}`
      : "—",
    methodology: "open-source",
  };

  const recTag = recommendedTag(report);

  return {
    handle: p.username,
    recommendedTag: recTag.tone,
    recommendedLabel: recTag.label,
    profile: {
      name: p.name,
      handle: p.username,
      bio: p.description,
      verified: p.verified,
      gold: p.verified_type === "business",
      location: p.location,
      joined: fmtMonth(p.created_at),
      handleAge: handleAgeYears(p.created_at),
      avatarUrl: p.profile_image_url,
      metrics,
    },
    verdict,
    warnings,
    warningsCritical,
    rows,
    pick,
    contract,
    dm: highlightDm(report.dm_template ?? ""),
    audit,
  };
}
