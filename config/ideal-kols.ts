/**
 * YOUR IDEAL KOL PROFILE — edit before deploying.
 *
 * The classifier always picks a tier from the framework (T/N/B/I/M + optional E).
 * This file lets you tell the UI which tiers you'd actually pay for, and
 * mark the rest as "out of scope". It does not change the classification —
 * just how recommendations are presented.
 *
 * Tiers (built into the framework):
 *   T  — Trader        (active on-chain / DEX / perp / TA)
 *   N  — NFT & Creator (collections, art, music, drops)
 *   B  — Builder       (engineers, OSS authors, infra people)
 *   I  — Influencer    (research, alpha threads, narrative)
 *   M  — Mass          (150k+ generalists, paid-post-only)
 *   +E — Tool Builder  (overlay: anyone shipping an OSS tool)
 */
export interface IdealKOLConfig {
  /** Tiers your product wants to engage with. KOLs in other tiers get downgraded. */
  preferred_tiers: ("T" | "N" | "B" | "I" | "M")[];
  /** Tiers you flat-out don't engage. Shown as "out of scope" in the verdict. */
  excluded_tiers: ("T" | "N" | "B" | "I" | "M")[];
  /** Optional extra keywords that should bump a KOL toward your preferred tier */
  extra_keywords: string[];
  /** Minimum follower count you'll consider, regardless of tier. */
  min_followers: number;
  /** Engagement-rate floor (%) below which the tool marks the KOL as risky */
  engagement_floor_pct: number;
}

export const idealKOLs: IdealKOLConfig = {
  preferred_tiers: ["T", "B"],
  excluded_tiers: [],
  extra_keywords: [
    // e.g. "your-product-name", "yourcompetitor", "specific market vertical"
  ],
  min_followers: 1000,
  engagement_floor_pct: 0.5,
};
