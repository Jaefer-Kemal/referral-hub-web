/**
 * People never see a raw UUID. A referral is shown by a short reference, the first eight
 * characters of its ID in capitals (for example "Ref 7F3A9C12"), which staff can read out on
 * the phone. The ID stays the real key in the database, the API and the URLs; this only changes
 * what is displayed and what a search box understands.
 */

const clean = (value: string) => value.replace(/[^0-9a-f]/gi, "").toLowerCase();

/** "7F3A9C12", or "—" when there is no ID. */
export function shortRef(id?: string | null): string {
  if (!id) return "—";
  return clean(id).slice(0, 8).toUpperCase() || "—";
}

/** "Ref 7F3A9C12" */
export function formatRef(id?: string | null): string {
  return id ? `Ref ${shortRef(id)}` : "—";
}

/**
 * True when what the user typed is the start of this ID. Accepts "7f3a", "REF 7F3A9C12",
 * "ref-7f3a" and a full UUID. Too-short text (under 3 characters) never matches, so a search
 * for "ab" does not return every referral that has those letters in its ID.
 */
export function matchesRef(id: string | null | undefined, query: string): boolean {
  if (!id) return false;
  const q = clean(query.replace(/^\s*#?\s*ref[\s:#-]*/i, ""));
  if (q.length < 3) return false;
  return clean(id).startsWith(q);
}
