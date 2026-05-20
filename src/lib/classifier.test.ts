import { expect, test, describe } from "bun:test";
import { classify, computeEngagement, buildWarnings } from "./classifier.js";
import { parseHandle } from "./parseHandle.js";
import type { ClassificationInput, Tweet, XProfile } from "./types.js";

function mockProfile(overrides: Partial<XProfile> = {}): XProfile {
  return {
    id: "1",
    username: "test",
    name: "Test",
    description: "",
    followers_count: 5000,
    following_count: 100,
    tweet_count: 1000,
    listed_count: 10,
    verified: false,
    verified_type: "none",
    protected: false,
    created_at: "2020-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function mockTweet(text: string): Tweet {
  return {
    id: Math.random().toString(),
    text,
    created_at: "2026-05-01T00:00:00.000Z",
    public_metrics: {
      like_count: 10,
      retweet_count: 2,
      reply_count: 3,
      quote_count: 0,
      impression_count: 500,
    },
  };
}

describe("parseHandle", () => {
  test("strips @ prefix", () => expect(parseHandle("@ashensoul")).toBe("ashensoul"));
  test("parses x.com URL", () =>
    expect(parseHandle("https://x.com/0xashensoul")).toBe("0xashensoul"));
  test("parses twitter status URL", () =>
    expect(parseHandle("https://twitter.com/Route2FI/status/123")).toBe("route2fi"));
  test("rejects garbage", () => expect(parseHandle("hello world spaces")).toBeNull());
});

describe("classify — Trader (T)", () => {
  const input: ClassificationInput = {
    profile: mockProfile({
      description: "Hyperliquid perp trader. 100x degen. Long ETH",
      followers_count: 45000,
    }),
    tweets: [
      mockTweet("Funding rate flipped negative on HYPE perp, time to long with leverage"),
    ],
  };
  const c = classify(input);
  test("tier = T", () => expect(c.tier).toBe("T"));
});

describe("classify — NFT/Creator (N)", () => {
  const input: ClassificationInput = {
    profile: mockProfile({
      description: "1/1 generative artist. drops on Magic Eden",
      followers_count: 8000,
    }),
    tweets: [mockTweet("New collection minting tomorrow. PFP drop with 5k pieces.")],
  };
  const c = classify(input);
  test("tier = N", () => expect(c.tier).toBe("N"));
});

describe("classify — Builder (B)", () => {
  const input: ClassificationInput = {
    profile: mockProfile({
      description: "Cofounder. Shipping infra. github.com/foo/bar",
      followers_count: 12000,
    }),
    tweets: [
      mockTweet("Just shipped a new SDK feature for solidity contracts on foundry"),
    ],
  };
  const c = classify(input);
  test("tier = B", () => expect(c.tier).toBe("B"));
  test("+E tool builder", () => expect(c.is_tool_builder).toBe(true));
});

describe("classify — Influencer/Research (I)", () => {
  const input: ClassificationInput = {
    profile: mockProfile({
      description: "Research lead. Macro narrative + on-chain analysis.",
      followers_count: 80000,
    }),
    tweets: [
      mockTweet("Defi llama data on TVL shows a clear thesis emerging across L2s"),
    ],
  };
  const c = classify(input);
  test("tier = I", () => expect(c.tier).toBe("I"));
});

describe("classify — Mass (M) for large generalist", () => {
  const input: ClassificationInput = {
    profile: mockProfile({
      description: "thoughts. random takes.",
      followers_count: 314000,
    }),
    tweets: [mockTweet("good morning")],
  };
  const c = classify(input);
  test("tier = M", () => expect(c.tier).toBe("M"));
});

describe("engagement & warnings", () => {
  test("low engagement triggers danger", () => {
    const profile = mockProfile({ followers_count: 5000 });
    const tweets = Array.from({ length: 10 }, () => {
      const t = mockTweet("hi");
      t.public_metrics.like_count = 0;
      t.public_metrics.retweet_count = 0;
      t.public_metrics.reply_count = 0;
      t.public_metrics.impression_count = 50;
      return t;
    });
    const eng = computeEngagement(tweets, profile.followers_count);
    expect(eng.engagement_rate).toBeLessThan(0.5);
    const c = classify({ profile, tweets });
    const w = buildWarnings(profile, eng, c);
    expect(w.some((x) => x.level === "danger")).toBe(true);
  });

  test("private account", () => {
    const profile = mockProfile({ protected: true });
    const eng = computeEngagement([], profile.followers_count);
    const c = classify({ profile, tweets: [] });
    const w = buildWarnings(profile, eng, c);
    expect(w.length).toBe(1);
    expect(w[0].level).toBe("danger");
  });
});
