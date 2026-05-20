export function fmtNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 10_000) return Math.round(n / 1000) + "k";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return n.toLocaleString("en-US");
}

export function fmtCount(n: number): string {
  return n.toLocaleString("en-US");
}

export function fmtMonth(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", { month: "short", year: "numeric" });
}

export function handleAgeYears(iso: string): string {
  const d = Date.parse(iso);
  if (!d) return "—";
  const years = (Date.now() - d) / (1000 * 60 * 60 * 24 * 365.25);
  return `${years.toFixed(1)} yrs`;
}

export function fmtPctRoi(multiplier: number): string {
  if (multiplier === 0) return "0×";
  if (multiplier < 0) return `${Math.round(multiplier * 100)}%`;
  return `${multiplier.toFixed(2)}×`;
}

export function fmtCashRange(low: number, high: number): string {
  if (low === 0 && high === 0) return "—";
  if (low === high) return `$${fmtMoney(low)}`;
  return `$${fmtMoney(low)}–${fmtMoney(high)}`;
}

export function fmtMoney(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(/\.0$/, "") + "k";
  return n.toLocaleString("en-US");
}

export function fmtRelativeTime(iso: string): string {
  const ms = Date.now() - Date.parse(iso);
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

export function fmtCollab(c: string): string {
  return (
    {
      oneshot: "One-shot tweet",
      activity: "Activity / Leaderboard",
      ambassador: "Long-term Ambassador",
      affiliate: "Affiliate / KOC",
      launch: "Launch Coverage",
      skip: "Skip — manual review",
    } as Record<string, string>
  )[c] || c;
}

export function fmtStatus(s: string): string {
  return (
    {
      not_contacted: "Not contacted",
      dm_sent: "DM sent",
      in_discussion: "In discussion",
      signed: "Signed",
      declined: "Declined",
      skipped: "Skipped",
    } as Record<string, string>
  )[s] || s;
}
