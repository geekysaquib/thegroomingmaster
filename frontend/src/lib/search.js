// Shared search helpers, so every search box in the app behaves the same way.

// Lower-case and drop accents ("Café" -> "cafe").
const fold = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const digitsOf = (s) => String(s ?? "").replace(/\D/g, "");
const PHONE_LIKE = /^[\d\s+\-().]+$/;

/** The words in a query: "Sharma  aarav" -> ["sharma", "aarav"]. */
export const tokens = (query) => fold(query).split(/[\s,]+/).filter(Boolean);

/** A typed phone number as plain digits, without a +91 / 91 country prefix ("+91 98765-43210" -> "9876543210"). */
function phoneDigits(query) {
  const d = digitsOf(query);
  return d.length === 12 && d.startsWith("91") ? d.slice(2) : d;
}

/**
 * Does `text` match what the user typed?
 *  - every word must appear somewhere (any order, any case, accents ignored): "sharma aarav" finds "Aarav Sharma"
 *  - a typed phone number matches however the stored one is written: "98765-43210" finds "98765 43210" and "+91 9876543210"
 * An empty query matches everything.
 */
export function matches(text, query) {
  const words = tokens(query);
  if (!words.length) return true;
  const hay = fold(text);
  if (PHONE_LIKE.test(String(query).trim()) && digitsOf(query).length >= 3) {
    const want = phoneDigits(query);
    if (digitsOf(text).includes(want)) return true;
  }
  return words.every((w) => hay.includes(w));
}

/** Lower is better: 0 = name starts with the query, 1 = a word in the name starts with it, 2 = matches somewhere else. */
export function rank(label, query) {
  const q = fold(query).trim();
  if (!q) return 0;
  const name = fold(label);
  if (name.startsWith(q)) return 0;
  const first = tokens(query)[0];
  if (name.split(/[\s\-.]+/).some((w) => w.startsWith(first))) return 1;
  return 2;
}

/** Regex that finds the typed words inside a displayed string (for highlighting); null when there is nothing to highlight. */
export function highlightPattern(query) {
  const words = [...new Set(String(query ?? "").trim().split(/[\s,]+/).filter(Boolean))].sort((a, b) => b.length - a.length);
  if (!words.length) return null;
  return new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
}
