/**
 * CFICP NLP & Entity Extraction (rule + keyword based, deterministic).
 * Pure functions — safe to import from server functions and client code.
 */

export type EntityType = "mobile" | "email" | "upi" | "domain" | "account";

export interface ExtractedEntity {
  type: EntityType;
  value: string;
  normalized: string;
}

const CATEGORIES: { name: string; keywords: string[] }[] = [
  { name: "Task Scam", keywords: ["telegram", "task", "like", "youtube", "subscribe", "review job", "part time"] },
  { name: "Investment Fraud", keywords: ["invest", "trading", "stock tip", "guaranteed return", "double money", "crypto profit", "ponzi"] },
  { name: "KYC Fraud", keywords: ["kyc", "aadhaar update", "pan update", "bank kyc", "freeze account", "block account"] },
  { name: "OTP Fraud", keywords: ["otp", "one time password", "share otp", "verify otp"] },
  { name: "Loan App Fraud", keywords: ["loan app", "instant loan", "harassment", "morphed photo", "blackmail loan"] },
  { name: "Romance/Matrimonial", keywords: ["dating", "matrimonial", "girlfriend", "boyfriend", "love", "gift parcel", "customs"] },
  { name: "Job Fraud", keywords: ["job offer", "interview fee", "registration fee", "placement", "work from home"] },
  { name: "Phishing", keywords: ["click link", "verify account", "suspended", "login", "password", "phish"] },
  { name: "UPI Fraud", keywords: ["upi", "request money", "collect request", "scan qr", "refund"] },
  { name: "Crypto Scam", keywords: ["bitcoin", "btc", "usdt", "wallet address", "crypto", "binance"] },
  { name: "Sextortion", keywords: ["nude", "video call", "skype", "blackmail", "screenshot"] },
];

export function classifyComplaint(text: string): { category: string; confidence: number; matchedKeywords: string[] } {
  const lower = (text || "").toLowerCase();
  let best = { name: "Other", score: 0, matched: [] as string[] };
  for (const c of CATEGORIES) {
    const matched = c.keywords.filter((k) => lower.includes(k));
    if (matched.length > best.score) best = { name: c.name, score: matched.length, matched };
  }
  // Confidence: scale from match count + length bonus, capped 98
  const base = Math.min(60 + best.score * 12, 96);
  const lengthBonus = Math.min(Math.floor(lower.length / 80), 2);
  const confidence = best.score === 0 ? 35 : Math.min(base + lengthBonus, 98);
  return { category: best.name, confidence, matchedKeywords: best.matched };
}

const RX = {
  mobile: /(?:\+?91[-\s]?)?[6-9]\d{9}\b/g,
  email: /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi,
  upi: /\b[a-z0-9._-]{2,}@[a-z]{2,}\b/gi,
  domain: /\b(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+\.(?:com|in|net|org|co|io|xyz|info|biz|app|site|online|store|club|link|me|tk|ml|ga|cf))\b/gi,
  account: /\b\d{9,18}\b/g,
};

function normalizeMobile(v: string) {
  const digits = v.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function extractEntities(text: string): ExtractedEntity[] {
  const t = text || "";
  const out: ExtractedEntity[] = [];
  const seen = new Set<string>();
  const add = (type: EntityType, value: string, normalized: string) => {
    const key = `${type}:${normalized}`;
    if (!normalized || seen.has(key)) return;
    seen.add(key);
    out.push({ type, value, normalized });
  };

  for (const m of t.matchAll(RX.mobile)) add("mobile", m[0], normalizeMobile(m[0]));
  for (const m of t.matchAll(RX.email)) add("email", m[0], m[0].toLowerCase());
  for (const m of t.matchAll(RX.upi)) {
    // exclude things that look like emails (already captured) — UPI handles end with provider not TLD
    const v = m[0].toLowerCase();
    const right = v.split("@")[1];
    if (right && !right.includes(".")) add("upi", v, v);
  }
  for (const m of t.matchAll(RX.domain)) add("domain", m[0], (m[1] || m[0]).toLowerCase());
  for (const m of t.matchAll(RX.account)) {
    const v = m[0];
    if (v.length >= 9 && v.length <= 18 && !/^[6-9]\d{9}$/.test(v)) add("account", v, v);
  }
  return out;
}

export function tokenize(text: string): string[] {
  return (text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length >= 4);
}

export function jaccardSimilarity(a: string, b: string): number {
  const sa = new Set(tokenize(a));
  const sb = new Set(tokenize(b));
  if (sa.size === 0 || sb.size === 0) return 0;
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  return inter / (sa.size + sb.size - inter);
}

export function computeRiskScore(input: {
  sharedEntityCount: number;
  linkedComplaintsCount: number;
  distinctLinkedEntities: number;
  classificationConfidence: number;
  hasAccount: boolean;
  hasDomain: boolean;
}): number {
  const a = Math.min(input.linkedComplaintsCount * 6, 45);
  const b = Math.min(input.distinctLinkedEntities * 4, 24);
  const c = Math.min(Math.floor(input.classificationConfidence / 5), 12);
  const d = input.sharedEntityCount > 0 ? 8 : 0;
  const e = (input.hasAccount ? 4 : 0) + (input.hasDomain ? 4 : 0);
  return Math.min(20 + a + b + c + d + e, 100);
}

export function maskValue(type: EntityType, v: string): string {
  if (!v) return v;
  if (type === "mobile" && v.length >= 10) return v.slice(0, 3) + "XXXX" + v.slice(-3);
  if (type === "email") {
    const [u, d] = v.split("@");
    if (!u || !d) return v;
    return u.slice(0, 2) + "***@" + d;
  }
  if (type === "upi") {
    const [u, d] = v.split("@");
    return (u || "").slice(0, 2) + "***@" + (d || "");
  }
  if (type === "account") return "XXXX" + v.slice(-4);
  return v;
}
