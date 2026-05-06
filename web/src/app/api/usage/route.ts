// GET /api/usage — recent activity + aggregate stats from Upstash
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { redis } from "@/lib/redis";

interface LogEntry {
  ts: number;
  model: string;
  in: number;
  out: number;
  key: string;
}

// Anthropic public pricing (USD per 1M tokens) — used to estimate cost.
// claude-haiku is mapped to Claude 3.5 Haiku pricing as a sensible default.
const PRICING: Record<string, { input: number; output: number }> = {
  "claude-haiku":  { input: 0.80, output: 4.00 },
  "claude-sonnet": { input: 3.00, output: 15.00 },
  "claude-opus":   { input: 15.00, output: 75.00 },
};

function estimateCost(model: string, input: number, output: number) {
  const p = PRICING[model] || { input: 1, output: 5 };
  return (input * p.input + output * p.output) / 1_000_000;
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.oneapiUserId;

  // Recent 100 calls
  const raw = await redis
    .zrange<string[]>(`usage:${userId}`, 0, 99, { rev: true })
    .catch(() => [] as string[]);

  const logs: LogEntry[] = raw.map((s) => {
    if (typeof s === "string") {
      try { return JSON.parse(s); } catch { return null; }
    }
    return s as unknown as LogEntry;
  }).filter(Boolean) as LogEntry[];

  // Aggregate
  const total = {
    requests: logs.length,
    input_tokens: logs.reduce((s, l) => s + (l.in || 0), 0),
    output_tokens: logs.reduce((s, l) => s + (l.out || 0), 0),
    cost_usd: logs.reduce((s, l) => s + estimateCost(l.model, l.in || 0, l.out || 0), 0),
  };

  const byModel: Record<string, { requests: number; tokens: number; cost: number }> = {};
  for (const l of logs) {
    const m = l.model || "unknown";
    if (!byModel[m]) byModel[m] = { requests: 0, tokens: 0, cost: 0 };
    byModel[m].requests += 1;
    byModel[m].tokens += (l.in || 0) + (l.out || 0);
    byModel[m].cost += estimateCost(m, l.in || 0, l.out || 0);
  }

  return NextResponse.json({
    account: { email: session.email },
    total,
    by_model: byModel,
    recent: logs.slice(0, 50).map((l) => ({
      id: l.ts,
      time: Math.floor(l.ts / 1000),
      model: l.model,
      token_name: l.key,
      input: l.in || 0,
      output: l.out || 0,
      cost_usd: estimateCost(l.model, l.in || 0, l.out || 0),
    })),
  });
}
