/**
 * YOUR PRODUCT — edit this file before deploying.
 *
 * Everything in here is used to:
 *   - Personalize DM templates so they pitch YOUR product
 *   - Bias the classifier toward KOLs who fit your audience
 *   - Adjust ROI estimates based on your subscription LTV
 *
 * No part of this is sent anywhere. It just travels into the prompt
 * for DM generation and into the classifier's rationale text.
 */
export interface ProductConfig {
  /** Brand name shown in headers, DMs, and the audit footer */
  name: string;
  /** Short one-liner describing what you sell */
  tagline: string;
  /** 2-4 sentence elevator pitch used inside DM prompts */
  pitch: string;
  /** What you actually want a KOL to drive: signups / trading volume / token swaps / etc */
  desired_action: string;
  /** Estimated lifetime value of a paying customer in USD — used for ROI math */
  ltv_usd: number;
  /** Optional X/Twitter handle (with @) for DMs to mention */
  twitter_handle: string;
  /** Public URL of your product, for DMs / signup links */
  url: string;
}

export const product: ProductConfig = {
  name: "YourProduct",
  tagline: "What you do, in one line.",
  pitch:
    "YourProduct is [what it is]. We serve [audience] by [doing what]. Why now: [hook].",
  desired_action: "sign up and make their first trade",
  ltv_usd: 120,
  twitter_handle: "@yourhandle",
  url: "https://yourproduct.example.com",
};
