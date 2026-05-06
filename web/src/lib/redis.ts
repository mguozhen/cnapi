// Single Redis client + Ratelimit instances. Used across all serverless invocations.
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

export const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
});

// Per-API-key sliding window: 60 req / minute.
export const keyRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(
    Number(process.env.RATE_LIMIT_PER_KEY || 60),
    "1 m"
  ),
  analytics: true,
  prefix: "rl:key",
});

// Per-IP sliding window: 120 req / minute.
export const ipRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(
    Number(process.env.RATE_LIMIT_PER_IP || 120),
    "1 m"
  ),
  analytics: true,
  prefix: "rl:ip",
});
