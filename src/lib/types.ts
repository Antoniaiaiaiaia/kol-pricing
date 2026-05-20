export type Tier = "T" | "N" | "B" | "I" | "M";
export type CollabType =
  | "oneshot"
  | "activity"
  | "ambassador"
  | "affiliate"
  | "launch";

export interface XProfile {
  id: string;
  username: string;
  name: string;
  description: string;
  followers_count: number;
  following_count: number;
  tweet_count: number;
  listed_count: number;
  verified: boolean;
  verified_type: string;
  protected: boolean;
  created_at: string;
  location?: string;
  profile_image_url?: string;
  url?: string;
}

export interface TweetMetrics {
  like_count: number;
  retweet_count: number;
  reply_count: number;
  quote_count: number;
  impression_count: number;
}

export interface Tweet {
  id: string;
  text: string;
  created_at: string;
  public_metrics: TweetMetrics;
  context_annotations?: Array<{
    domain: { id: string; name: string };
    entity: { id: string; name: string };
  }>;
}

export interface ClassificationInput {
  profile: XProfile;
  tweets: Tweet[];
}

export interface EngagementStats {
  avg_likes: number;
  avg_retweets: number;
  avg_replies: number;
  avg_impressions: number;
  engagement_rate: number; // %
}

export interface Warning {
  level: "info" | "warn" | "danger";
  message: string;
}

export interface Classification {
  tier: Tier;
  is_tool_builder: boolean; // +E overlay
  preferred: boolean;
  excluded: boolean;
  rationale: string;
  matched_keywords: string[];
  matched_context_tags: string[];
}

export interface PricingMatrixRow {
  collab_type: CollabType;
  recommended: "yes" | "maybe" | "no";
  cash_low: number;
  cash_high: number;
  term: string;
  note: string;
}

export interface ROIEstimate {
  effective_impressions: number;
  estimated_registrations: number;
  estimated_subscriptions: number;
  estimated_ltv_revenue: number;
  cash_cost: number;
  roi_multiplier: number;
}

export interface Recommendation {
  top_pick_collab: CollabType | "skip";
  cash_low: number;
  cash_high: number;
  affiliate_pct: number | null;
  rationale: string;
  contract_terms: string[];
  roi: ROIEstimate;
}

export interface KOLReport {
  handle: string;
  profile: XProfile;
  engagement: EngagementStats;
  classification: Classification;
  warnings: Warning[];
  matrix: PricingMatrixRow[];
  recommendation: Recommendation;
  dm_template?: string;
  fetched_at: string;
  api_latency_ms: number;
}
