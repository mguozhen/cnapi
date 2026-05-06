// Upstream endpoint config + failover policy.
// Reads from env vars in two ways:
//
//   1. JSON form (preferred for >=2 endpoints):
//      CLAUDE_PROVIDERS='[{"name":"primary","url":"https://x.com","token":"sk-..."},{"name":"backup","url":"https://y.com","token":"sk-..."}]'
//
//   2. Slot form (legacy, kept for compat):
//      CLAUDE_ENDPOINT + CLAUDE_MASTER_TOKEN (slot 0)
//      CLAUDE_FALLBACK_ENDPOINT + CLAUDE_FALLBACK_TOKEN (slot 1)
//
// Iterate slot N until one succeeds.

export interface Upstream {
  name: string;
  url: string;
  token: string;
}

let cached: Upstream[] | null = null;

export function getUpstreams(): Upstream[] {
  if (cached) return cached;
  const list: Upstream[] = [];

  // Try JSON form first
  if (process.env.CLAUDE_PROVIDERS) {
    try {
      const parsed = JSON.parse(process.env.CLAUDE_PROVIDERS) as Upstream[];
      if (Array.isArray(parsed)) {
        for (const p of parsed) {
          if (p.url && p.token) list.push({ name: p.name || `provider-${list.length}`, url: p.url, token: p.token });
        }
      }
    } catch (err) {
      console.warn("CLAUDE_PROVIDERS JSON parse failed:", err);
    }
  }

  // Add slot form (only if not already covered)
  if (process.env.CLAUDE_ENDPOINT && process.env.CLAUDE_MASTER_TOKEN) {
    list.push({ name: "primary", url: process.env.CLAUDE_ENDPOINT, token: process.env.CLAUDE_MASTER_TOKEN });
  }
  if (process.env.CLAUDE_FALLBACK_ENDPOINT && process.env.CLAUDE_FALLBACK_TOKEN) {
    list.push({ name: "fallback-1", url: process.env.CLAUDE_FALLBACK_ENDPOINT, token: process.env.CLAUDE_FALLBACK_TOKEN });
  }
  if (process.env.CLAUDE_FALLBACK_ENDPOINT_2 && process.env.CLAUDE_FALLBACK_TOKEN_2) {
    list.push({ name: "fallback-2", url: process.env.CLAUDE_FALLBACK_ENDPOINT_2, token: process.env.CLAUDE_FALLBACK_TOKEN_2 });
  }

  // Dedup by url (avoid double config when both forms point to same)
  const seen = new Set<string>();
  cached = list.filter((u) => {
    if (seen.has(u.url)) return false;
    seen.add(u.url);
    return true;
  });
  return cached;
}

export interface FailoverResult {
  response: Response;
  served_by: string;
  attempts: Array<{ name: string; status: number | "timeout" | "error"; error?: string }>;
}

const TIMEOUT_MS = Number(process.env.UPSTREAM_TIMEOUT_MS || 45_000);
// 5xx and 429 are retryable; 4xx (except 429) are user errors and shouldn't retry.
function isRetryable(status: number): boolean {
  return status === 429 || (status >= 500 && status <= 599);
}

export async function tryUpstreams(opts: {
  body: string;
  anthropicVersion: string;
}): Promise<FailoverResult> {
  const upstreams = getUpstreams();
  if (upstreams.length === 0) {
    throw new Error("No upstream providers configured");
  }

  const attempts: FailoverResult["attempts"] = [];

  for (const u of upstreams) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);

    try {
      const res = await fetch(`${u.url}/v1/messages`, {
        method: "POST",
        headers: {
          "x-api-key": u.token,
          "content-type": "application/json",
          "anthropic-version": opts.anthropicVersion,
        },
        body: opts.body,
        signal: ctrl.signal,
      });
      clearTimeout(timer);

      if (res.ok || !isRetryable(res.status)) {
        attempts.push({ name: u.name, status: res.status });
        return { response: res, served_by: u.name, attempts };
      }
      // Retryable failure (5xx / 429): record + try next
      attempts.push({ name: u.name, status: res.status });
      // We can't retry if it's the last upstream — return its response
      if (u === upstreams[upstreams.length - 1]) {
        return { response: res, served_by: u.name, attempts };
      }
    } catch (err) {
      clearTimeout(timer);
      const msg = err instanceof Error ? err.message : String(err);
      attempts.push({
        name: u.name,
        status: msg.includes("abort") || msg.includes("timeout") ? "timeout" : "error",
        error: msg,
      });
      // network/timeout: fall through to next upstream
      if (u === upstreams[upstreams.length - 1]) throw err;
    }
  }

  // Should not reach here
  throw new Error("All upstreams exhausted");
}
