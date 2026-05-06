// Anthropic Messages API proxy.
// 1. Validate user's CNAPI key against one-api
// 2. Rate-limit per key + per IP via Upstash Redis
// 3. Forward to upstream pool with automatic failover (primary → fallback-1 → ...)
// 4. Log usage + failover events to Upstash
import { NextRequest } from "next/server";
import { validateApiKey, lookupUserIdByKey } from "@/lib/oneapi";
import { keyRatelimit, ipRatelimit, redis } from "@/lib/redis";
import { tryUpstreams } from "@/lib/upstreams";

export const runtime = "nodejs";
export const maxDuration = 60;

function errorResp(status: number, type: string, message: string, headers: Record<string, string> = {}) {
  return new Response(
    JSON.stringify({ type: "error", error: { type, message } }),
    { status, headers: { "content-type": "application/json", ...headers } }
  );
}

interface UpstreamUsage {
  input_tokens?: number;
  output_tokens?: number;
}

async function logUsage(opts: {
  userId: number | null;
  apiKey: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  servedBy: string;
}) {
  if (!opts.userId) return;
  const entry = {
    ts: Date.now(),
    model: opts.model,
    in: opts.inputTokens,
    out: opts.outputTokens,
    key: opts.apiKey.slice(0, 7) + "..." + opts.apiKey.slice(-4),
    by: opts.servedBy,
  };
  await redis.zadd(`usage:${opts.userId}`, {
    score: entry.ts,
    member: JSON.stringify(entry),
  }).catch((e) => console.warn("usage log failed:", e));
  await redis.zremrangebyrank(`usage:${opts.userId}`, 0, -501).catch(() => {});

  const day = new Date().toISOString().slice(0, 10);
  await redis.hincrby(`stats:${opts.userId}:${day}`, "requests", 1).catch(() => {});
  await redis.hincrby(`stats:${opts.userId}:${day}`, "in", opts.inputTokens).catch(() => {});
  await redis.hincrby(`stats:${opts.userId}:${day}`, "out", opts.outputTokens).catch(() => {});
  await redis.expire(`stats:${opts.userId}:${day}`, 60 * 60 * 24 * 60).catch(() => {});
}

async function logFailover(attempts: Array<{ name: string; status: number | "timeout" | "error" }>) {
  // Global counter per provider per day — for an admin dashboard later
  const day = new Date().toISOString().slice(0, 10);
  for (const a of attempts) {
    const ok = typeof a.status === "number" && a.status < 500;
    await redis.hincrby(`upstream:${day}`, `${a.name}:${ok ? "ok" : "fail"}`, 1).catch(() => {});
  }
  await redis.expire(`upstream:${day}`, 60 * 60 * 24 * 90).catch(() => {});
}

export async function POST(req: NextRequest) {
  const userKey =
    req.headers.get("x-api-key") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  if (!userKey) {
    return errorResp(401, "authentication_error", "Missing x-api-key header");
  }

  // ── Rate limit: per IP ──
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const ipResult = await ipRatelimit.limit(ip);
  if (!ipResult.success) {
    return errorResp(429, "rate_limit_error", `Too many requests from this IP. Limit: ${ipResult.limit}/min.`, {
      "retry-after": String(Math.ceil((ipResult.reset - Date.now()) / 1000)),
      "x-ratelimit-limit-ip": String(ipResult.limit),
      "x-ratelimit-remaining-ip": "0",
    });
  }

  // ── Rate limit: per API key ──
  const keyResult = await keyRatelimit.limit(userKey.slice(0, 32));
  if (!keyResult.success) {
    return errorResp(429, "rate_limit_error", `Too many requests for this key. Limit: ${keyResult.limit}/min.`, {
      "retry-after": String(Math.ceil((keyResult.reset - Date.now()) / 1000)),
      "x-ratelimit-limit-key": String(keyResult.limit),
      "x-ratelimit-remaining-key": "0",
    });
  }

  const valid = await validateApiKey(userKey);
  if (!valid) {
    return errorResp(401, "authentication_error", "Invalid API key");
  }

  // ── Forward with failover ──
  const body = await req.text();
  let parsedBody: { stream?: boolean; model?: string } = {};
  try { parsedBody = JSON.parse(body); } catch {}
  const isStream = req.headers.get("accept") === "text/event-stream" || parsedBody.stream === true;

  const rlHeaders = {
    "x-ratelimit-limit-key": String(keyResult.limit),
    "x-ratelimit-remaining-key": String(keyResult.remaining),
    "x-ratelimit-limit-ip": String(ipResult.limit),
    "x-ratelimit-remaining-ip": String(ipResult.remaining),
  };

  let upstream: Awaited<ReturnType<typeof tryUpstreams>>;
  try {
    upstream = await tryUpstreams({
      body,
      anthropicVersion: req.headers.get("anthropic-version") || "2023-06-01",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Upstream pool exhausted";
    console.error("All upstreams failed:", msg);
    return errorResp(502, "api_error", `All upstreams unavailable: ${msg}`, rlHeaders);
  }

  // Log failover analytics (fire-and-forget)
  logFailover(upstream.attempts).catch(() => {});

  const servedHeaders = {
    ...rlHeaders,
    "x-served-by": upstream.served_by,
    "x-upstream-attempts": String(upstream.attempts.length),
  };

  const userIdPromise = lookupUserIdByKey(userKey).catch(() => null);

  if (isStream && upstream.response.body) {
    userIdPromise.then((userId) => {
      logUsage({
        userId,
        apiKey: userKey,
        model: parsedBody.model || "unknown",
        inputTokens: 0,
        outputTokens: 0,
        servedBy: upstream.served_by,
      });
    });
    return new Response(upstream.response.body, {
      status: upstream.response.status,
      headers: {
        "content-type": "text/event-stream",
        "cache-control": "no-cache",
        "x-accel-buffering": "no",
        ...servedHeaders,
      },
    });
  }

  const text = await upstream.response.text();
  if (upstream.response.ok) {
    try {
      const data = JSON.parse(text) as { usage?: UpstreamUsage; model?: string };
      const userId = await userIdPromise;
      await logUsage({
        userId,
        apiKey: userKey,
        model: data.model || parsedBody.model || "unknown",
        inputTokens: data.usage?.input_tokens || 0,
        outputTokens: data.usage?.output_tokens || 0,
        servedBy: upstream.served_by,
      });
    } catch {}
  }

  return new Response(text, {
    status: upstream.response.status,
    headers: {
      "content-type": upstream.response.headers.get("content-type") || "application/json",
      ...servedHeaders,
    },
  });
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "content-type, x-api-key, anthropic-version, authorization",
      "access-control-max-age": "86400",
    },
  });
}
