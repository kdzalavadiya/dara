/**
 * Lightweight in-memory rate limiting and duplicate-submission protection.
 * For multi-instance cloud deployment, swap the Map backing store for Redis/KV.
 */
interface Bucket {
  timestamps: number[];
}

const ipBuckets = new Map<string, Bucket>();
const recentSubmissions = new Map<string, { refId: string; expiresAt: number }>();

export function checkRateLimit(
  ip: string,
  maxRequests = 12,
  windowMs = 10 * 60 * 1000,
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const key = ip || "unknown";
  let bucket = ipBuckets.get(key);
  if (!bucket) {
    bucket = { timestamps: [] };
    ipBuckets.set(key, bucket);
  }

  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);
  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps.push(now);
  // Occasional cleanup to avoid unbounded growth
  if (ipBuckets.size > 5000) {
    for (const [k, v] of ipBuckets.entries()) {
      v.timestamps = v.timestamps.filter((t) => now - t < windowMs);
      if (v.timestamps.length === 0) ipBuckets.delete(k);
    }
  }
  return { allowed: true, retryAfterSec: 0 };
}

export async function computeSubmissionFingerprint(payload: unknown): Promise<string> {
  const raw = JSON.stringify(payload);
  const data = new TextEncoder().encode(raw);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function findRecentDuplicate(key: string): string | null {
  const now = Date.now();
  const entry = recentSubmissions.get(key);
  if (!entry) return null;
  if (entry.expiresAt < now) {
    recentSubmissions.delete(key);
    return null;
  }
  return entry.refId;
}

export function recordRecentSubmission(key: string, refId: string, ttlMs = 2 * 60 * 1000): void {
  const now = Date.now();
  recentSubmissions.set(key, { refId, expiresAt: now + ttlMs });
  if (recentSubmissions.size > 2000) {
    for (const [k, v] of recentSubmissions.entries()) {
      if (v.expiresAt < now) recentSubmissions.delete(k);
    }
  }
}

export function resetRateLimitState(): void {
  ipBuckets.clear();
  recentSubmissions.clear();
}
