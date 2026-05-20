import type { Tweet, XProfile } from "../src/lib/types.js";

const X_API = "https://api.x.com/2";

function bearer(): string {
  const b = process.env.X_BEARER_TOKEN;
  if (!b) throw new Error("X_BEARER_TOKEN not set in .env.local");
  return b;
}

export class XAPIError extends Error {
  constructor(public status: number, public title: string, message: string) {
    super(message);
    this.name = "XAPIError";
  }
}

async function xFetch<T>(path: string): Promise<T> {
  const r = await fetch(`${X_API}${path}`, {
    headers: { Authorization: `Bearer ${bearer()}` },
  });
  if (!r.ok) {
    let title = r.statusText;
    let detail = "";
    try {
      const body = (await r.json()) as { title?: string; detail?: string; errors?: unknown };
      title = body.title ?? title;
      detail = body.detail ?? "";
    } catch {
      /* ignore body parse */
    }
    throw new XAPIError(r.status, title, detail || title);
  }
  return r.json() as Promise<T>;
}

export async function fetchProfile(username: string): Promise<XProfile> {
  const fields =
    "public_metrics,description,verified,verified_type,created_at,location,url,protected,profile_image_url";
  const path = `/users/by/username/${encodeURIComponent(username)}?user.fields=${fields}`;
  const res = await xFetch<{ data?: RawProfile; errors?: Array<{ title: string; detail?: string }> }>(path);
  if (!res.data) {
    const err = res.errors?.[0];
    throw new XAPIError(404, err?.title || "Not Found", err?.detail || "User not found");
  }
  return normalizeProfile(res.data);
}

export async function fetchRecentTweets(userId: string, maxResults = 10): Promise<Tweet[]> {
  const fields = "public_metrics,created_at,context_annotations";
  const path = `/users/${userId}/tweets?max_results=${maxResults}&tweet.fields=${fields}&exclude=retweets,replies`;
  const res = await xFetch<{ data?: Tweet[] }>(path);
  return res.data ?? [];
}

interface RawProfile {
  id: string;
  username: string;
  name: string;
  description?: string;
  public_metrics?: {
    followers_count?: number;
    following_count?: number;
    tweet_count?: number;
    listed_count?: number;
  };
  verified?: boolean;
  verified_type?: string;
  protected?: boolean;
  created_at?: string;
  location?: string;
  url?: string;
  profile_image_url?: string;
}

function normalizeProfile(raw: RawProfile): XProfile {
  return {
    id: raw.id,
    username: raw.username,
    name: raw.name,
    description: raw.description ?? "",
    followers_count: raw.public_metrics?.followers_count ?? 0,
    following_count: raw.public_metrics?.following_count ?? 0,
    tweet_count: raw.public_metrics?.tweet_count ?? 0,
    listed_count: raw.public_metrics?.listed_count ?? 0,
    verified: raw.verified ?? false,
    verified_type: raw.verified_type ?? "none",
    protected: raw.protected ?? false,
    created_at: raw.created_at ?? "1970-01-01T00:00:00.000Z",
    location: raw.location,
    profile_image_url: raw.profile_image_url,
    url: raw.url,
  };
}
