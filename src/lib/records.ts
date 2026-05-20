/**
 * Browser-local store of past KOL analyses. Persists via localStorage.
 */
import type { KOLReport } from "./types.js";

const KEY = "kol-pricing-records-v1";
const MAX = 200;

export interface LocalRecord {
  handle: string;
  name: string;
  avatar_url?: string;
  tier: string;
  is_tool_builder: boolean;
  preferred: boolean;
  excluded: boolean;
  top_pick: string;
  cash_low: number;
  cash_high: number;
  recommended_tone: "green" | "red" | "ink" | "amber";
  recommended_label: string;
  warnings_critical: boolean;
  fetched_at: string;
}

function read(): LocalRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? (arr as LocalRecord[]) : [];
  } catch {
    return [];
  }
}

function write(records: LocalRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(records.slice(0, MAX)));
  } catch {
    /* quota — skip */
  }
}

export function listRecords(): LocalRecord[] {
  return read().sort((a, b) => b.fetched_at.localeCompare(a.fetched_at));
}

export function saveRecord(report: KOLReport): void {
  const handle = report.handle.toLowerCase();
  const existing = read();

  const hasDanger = report.warnings.some((w) => w.level === "danger");
  const excluded = report.classification.excluded;
  const recommended_tone: LocalRecord["recommended_tone"] = excluded
    ? "red"
    : hasDanger
    ? "red"
    : report.classification.tier === "M"
    ? "ink"
    : report.recommendation.top_pick_collab === "skip"
    ? "amber"
    : "green";
  const recommended_label = excluded
    ? "Out of scope"
    : hasDanger
    ? "Skip recommended"
    : report.classification.tier === "M"
    ? "One-shot only"
    : report.recommendation.top_pick_collab === "skip"
    ? "Manual review"
    : report.classification.preferred
    ? "Preferred fit"
    : "Recommended";

  const entry: LocalRecord = {
    handle,
    name: report.profile.name,
    avatar_url: report.profile.profile_image_url,
    tier: report.classification.tier,
    is_tool_builder: report.classification.is_tool_builder,
    preferred: report.classification.preferred,
    excluded: report.classification.excluded,
    top_pick: report.recommendation.top_pick_collab,
    cash_low: report.recommendation.cash_low,
    cash_high: report.recommendation.cash_high,
    recommended_tone,
    recommended_label,
    warnings_critical: hasDanger,
    fetched_at: report.fetched_at,
  };

  const deduped = existing.filter((r) => r.handle !== handle);
  deduped.unshift(entry);
  write(deduped);
}

export function deleteRecord(handle: string): void {
  const h = handle.toLowerCase();
  write(read().filter((r) => r.handle !== h));
}

export function clearRecords(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}
