import { createHash } from "node:crypto";

const IP_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_IP = 4;
const MAX_TRACKED_IPS = 10_000;

const GLOBAL_HOURLY_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_EMAILS_PER_HOUR = 25;

const GLOBAL_DAILY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_EMAILS_PER_DAY = 150;

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_TRACKED_DUPLICATES = 1_000;

export const MIN_FORM_FILL_MS = 2_000;
export const MAX_PAYLOAD_BYTES = 16 * 1024; // 16 KB

interface GuardStore {
  ipHits: Map<string, number[]>;
  globalEmailTimestamps: number[];
  recentSubmissions: Map<string, number>;
}

const GUARD_STORE_KEY = Symbol.for("portfolio.enquiryGuardStore");

function getStore(): GuardStore {
  const g = globalThis as Record<symbol, GuardStore | undefined>;
  if (!g[GUARD_STORE_KEY]) {
    g[GUARD_STORE_KEY] = {
      ipHits: new Map(),
      globalEmailTimestamps: [],
      recentSubmissions: new Map(),
    };
  }
  return g[GUARD_STORE_KEY];
}

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "unknown";
}

function normalizeHost(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isAllowedOrigin(request: Request): boolean {
  const originHeader = request.headers.get("origin")?.trim();
  const refererHeader = request.headers.get("referer")?.trim();

  const expectedHosts = new Set<string>();
  const forwardedHost = request.headers.get("x-forwarded-host");
  const host = request.headers.get("host");

  if (forwardedHost) {
    for (const h of forwardedHost.split(",")) {
      const normalized = normalizeHost(h);
      if (normalized) expectedHosts.add(normalized);
    }
  }
  if (host) {
    expectedHosts.add(normalizeHost(host));
  }

  const extraOrigins = process.env.ALLOWED_ORIGINS?.split(",") ?? [];
  for (const rawOrigin of extraOrigins) {
    try {
      const parsed = new URL(rawOrigin.trim());
      expectedHosts.add(normalizeHost(parsed.host));
    } catch {
      // Ignore malformed env entries
    }
  }

  if (originHeader) {
    try {
      const parsedOrigin = new URL(originHeader);
      return expectedHosts.has(normalizeHost(parsedOrigin.host));
    } catch {
      return false;
    }
  }

  if (refererHeader) {
    try {
      const parsedReferer = new URL(refererHeader);
      return expectedHosts.has(normalizeHost(parsedReferer.host));
    } catch {
      return false;
    }
  }

  // Browser fetch() POST requests always send Origin; allow missing headers only in dev
  return process.env.NODE_ENV !== "production";
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function checkIpRateLimit(ip: string, now = Date.now()): RateLimitResult {
  const store = getStore();
  const cutoff = now - IP_WINDOW_MS;

  // Prune stale entries if map grows large to prevent memory exhaustion
  if (store.ipHits.size >= MAX_TRACKED_IPS) {
    for (const [key, timestamps] of store.ipHits) {
      const recent = timestamps.filter((t) => t > cutoff);
      if (recent.length === 0) {
        store.ipHits.delete(key);
      } else {
        store.ipHits.set(key, recent);
      }
    }
    if (store.ipHits.size >= MAX_TRACKED_IPS) {
      const oldestKey = store.ipHits.keys().next().value;
      if (oldestKey !== undefined) store.ipHits.delete(oldestKey);
    }
  }

  const existing = (store.ipHits.get(ip) ?? []).filter((t) => t > cutoff);

  if (existing.length >= MAX_REQUESTS_PER_IP) {
    const oldestHit = existing[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestHit + IP_WINDOW_MS - now) / 1000),
    );
    store.ipHits.set(ip, existing);
    return { allowed: false, retryAfterSeconds };
  }

  existing.push(now);
  store.ipHits.set(ip, existing);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function checkGlobalEmailCap(now = Date.now()): RateLimitResult {
  const store = getStore();
  const dayCutoff = now - GLOBAL_DAILY_WINDOW_MS;
  const hourCutoff = now - GLOBAL_HOURLY_WINDOW_MS;

  store.globalEmailTimestamps = store.globalEmailTimestamps.filter(
    (t) => t > dayCutoff,
  );

  if (store.globalEmailTimestamps.length >= MAX_EMAILS_PER_DAY) {
    const oldest = store.globalEmailTimestamps[0] ?? now;
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        60,
        Math.ceil((oldest + GLOBAL_DAILY_WINDOW_MS - now) / 1000),
      ),
    };
  }

  const hourlyHits = store.globalEmailTimestamps.filter((t) => t > hourCutoff);
  if (hourlyHits.length >= MAX_EMAILS_PER_HOUR) {
    const oldest = hourlyHits[0] ?? now;
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        30,
        Math.ceil((oldest + GLOBAL_HOURLY_WINDOW_MS - now) / 1000),
      ),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordGlobalEmailSent(now = Date.now()): void {
  const store = getStore();
  store.globalEmailTimestamps.push(now);
}

function hashSubmission(email: string, message: string): string {
  return createHash("sha256")
    .update(`${email.toLowerCase().trim()}\n${message.trim()}`)
    .digest("hex");
}

export function isDuplicateSubmission(
  email: string,
  message: string,
  now = Date.now(),
): boolean {
  const store = getStore();
  const cutoff = now - DUPLICATE_WINDOW_MS;

  for (const [hash, ts] of store.recentSubmissions) {
    if (ts <= cutoff) {
      store.recentSubmissions.delete(hash);
    }
  }

  const key = hashSubmission(email, message);
  const lastSeen = store.recentSubmissions.get(key);
  return lastSeen !== undefined && lastSeen > cutoff;
}

export function recordSubmission(
  email: string,
  message: string,
  now = Date.now(),
): void {
  const store = getStore();
  if (store.recentSubmissions.size >= MAX_TRACKED_DUPLICATES) {
    const oldestKey = store.recentSubmissions.keys().next().value;
    if (oldestKey !== undefined) store.recentSubmissions.delete(oldestKey);
  }
  store.recentSubmissions.set(hashSubmission(email, message), now);
}

export function isSubmissionTooFast(elapsedMs: unknown): boolean {
  if (typeof elapsedMs !== "number" || !Number.isFinite(elapsedMs)) {
    return true;
  }
  return elapsedMs < MIN_FORM_FILL_MS;
}
