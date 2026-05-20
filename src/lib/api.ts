import type { KOLReport } from "./types.js";

const API = "/api";

export async function lookupKOL(
  handle: string,
  opts: { generateDM?: boolean } = {}
): Promise<KOLReport> {
  const r = await fetch(`${API}/lookup`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ handle, generate_dm: opts.generateDM ?? true }),
  });
  if (!r.ok) {
    const err = (await r.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || `Lookup failed: ${r.status}`);
  }
  return r.json() as Promise<KOLReport>;
}

export async function regenerateDM(
  handle: string,
  tone?: string
): Promise<{ dm: string }> {
  const r = await fetch(`${API}/dm`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ handle, tone }),
  });
  if (!r.ok) throw new Error(`DM regen failed: ${r.status}`);
  return r.json();
}
