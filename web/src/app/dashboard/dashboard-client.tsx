"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Tab = "overview" | "keys" | "activity" | "docs";

interface ApiKey {
  id: number;
  name: string;
  api_key: string;
  created_at: number;
  status: number;
}

interface UsageData {
  account: { email: string; used_quota: number; balance_quota: number };
  total: { requests: number; input_tokens: number; output_tokens: number; cost_usd: number };
  by_model: Record<string, { requests: number; tokens: number; cost: number }>;
  recent: Array<{
    id: number;
    time: number;
    model: string;
    token_name: string;
    input: number;
    output: number;
    cost_usd: number;
  }>;
}

export default function DashboardClient({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [email] = useState(initialEmail);
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showKey, setShowKey] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");

  useEffect(() => {
    init();
  }, []);

  async function init() {
    // Email already passed from server component; just load data
    await Promise.all([loadKeys(), loadUsage()]);
    setLoading(false);
  }

  async function loadKeys() {
    const res = await fetch("/api/keys");
    if (res.status === 401) return router.push("/login");
    const data = await res.json();
    setKeys(data.keys || []);
  }

  async function loadUsage() {
    const res = await fetch("/api/usage");
    if (res.ok) setUsage(await res.json());
  }

  async function createKey() {
    setCreating(true);
    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newKeyName || "Default" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setNewKeyName("");
      setShowKey((s) => ({ ...s, [data.id]: true }));
      await loadKeys();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    } finally {
      setCreating(false);
    }
  }

  async function deleteKey(id: number) {
    if (!confirm("Delete this key? Apps using it will break immediately.")) return;
    const res = await fetch(`/api/keys/${id}`, { method: "DELETE" });
    if (res.ok) loadKeys();
  }

  async function copyKey(id: number, key: string) {
    await navigator.clipboard.writeText(key);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  function maskKey(key: string) {
    return `${key.slice(0, 7)}${"•".repeat(20)}${key.slice(-4)}`;
  }

  function fmtTime(ts: number) {
    const d = new Date(ts * 1000);
    return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      {/* Top nav */}
      <nav className="border-b border-gray-800 sticky top-0 z-40 bg-gray-950/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">CN</div>
            <span className="font-bold text-lg tracking-tight">CNAPI</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-400 hidden md:inline">{email}</span>
            <button onClick={logout} className="text-gray-400 hover:text-white">Log out</button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-800 mb-8 overflow-x-auto">
          {(["overview", "keys", "activity", "docs"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap ${
                tab === t ? "border-blue-500 text-white" : "border-transparent text-gray-500 hover:text-gray-300"
              }`}
            >
              {t === "overview" ? "Overview" : t === "keys" ? "API Keys" : t === "activity" ? "Activity" : "Docs"}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === "overview" && (
          <div className="space-y-6">
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Requests" value={usage?.total.requests ?? 0} />
              <StatCard label="Input tokens" value={usage?.total.input_tokens ?? 0} />
              <StatCard label="Output tokens" value={usage?.total.output_tokens ?? 0} />
              <StatCard label="Cost (USD)" value={`$${(usage?.total.cost_usd ?? 0).toFixed(4)}`} />
            </div>

            {/* By-model breakdown */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-4">Usage by Model</h2>
              {usage && Object.keys(usage.by_model).length > 0 ? (
                <div className="space-y-3">
                  {Object.entries(usage.by_model)
                    .sort((a, b) => b[1].requests - a[1].requests)
                    .map(([model, m]) => {
                      const max = Math.max(...Object.values(usage.by_model).map((x) => x.requests));
                      const pct = (m.requests / max) * 100;
                      return (
                        <div key={model}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-mono text-gray-300">{model}</span>
                            <span className="text-gray-500">{m.requests} req · {(m.tokens).toLocaleString()} tokens</span>
                          </div>
                          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }}></div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No requests yet. Create an API key and try a request.</p>
              )}
            </div>

            {/* Quick actions */}
            <div className="grid md:grid-cols-2 gap-4">
              <button
                onClick={() => setTab("keys")}
                className="bg-gray-900 border border-gray-800 hover:border-blue-600 rounded-2xl p-6 text-left transition-colors"
              >
                <div className="text-2xl mb-2">🔑</div>
                <div className="font-semibold mb-1">Manage API Keys</div>
                <div className="text-sm text-gray-500">{keys.length} key{keys.length !== 1 && "s"}</div>
              </button>
              <button
                onClick={() => setTab("docs")}
                className="bg-gray-900 border border-gray-800 hover:border-blue-600 rounded-2xl p-6 text-left transition-colors"
              >
                <div className="text-2xl mb-2">📖</div>
                <div className="font-semibold mb-1">Quick Start</div>
                <div className="text-sm text-gray-500">SDK examples in 4 languages</div>
              </button>
            </div>
          </div>
        )}

        {/* API Keys */}
        {tab === "keys" && (
          <div className="space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="Key name (e.g., 'Production app')"
                  maxLength={20}
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={createKey}
                  disabled={creating}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold transition-colors whitespace-nowrap"
                >
                  {creating ? "..." : "+ New Key"}
                </button>
              </div>
            </div>

            {keys.length === 0 ? (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center">
                <p className="text-gray-400 mb-2">No API keys yet.</p>
                <p className="text-gray-500 text-sm">Create your first key above to start using Claude.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {keys.map((k) => (
                  <div key={k.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="font-semibold">{k.name}</div>
                        <div className="text-xs text-gray-500 mt-0.5">Created {fmtTime(k.created_at)}</div>
                      </div>
                      <button onClick={() => deleteKey(k.id)} className="text-red-400 hover:text-red-300 text-xs">
                        Delete
                      </button>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-sm">
                      <code className="flex-1 bg-gray-950 rounded-lg px-3 py-2 text-blue-300 break-all">
                        {showKey[k.id] ? k.api_key : maskKey(k.api_key)}
                      </code>
                      <button
                        onClick={() => setShowKey((s) => ({ ...s, [k.id]: !s[k.id] }))}
                        className="text-gray-400 hover:text-white text-xs px-3 py-2 border border-gray-700 rounded-lg whitespace-nowrap"
                      >
                        {showKey[k.id] ? "Hide" : "Show"}
                      </button>
                      <button
                        onClick={() => copyKey(k.id, k.api_key)}
                        className={`text-xs px-3 py-2 rounded-lg whitespace-nowrap transition-colors ${
                          copied === k.id ? "bg-green-600 text-white" : "border border-gray-700 text-gray-400 hover:text-white"
                        }`}
                      >
                        {copied === k.id ? "✓ Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Activity */}
        {tab === "activity" && (
          <div className="space-y-4">
            <div className="bg-blue-950/40 border border-blue-800/50 rounded-2xl p-4 text-sm text-blue-200">
              <strong>Usage tracking is in beta.</strong> Per-request logs may take a few minutes to appear.
              Granular per-key tracking ships next.
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              {usage?.recent && usage.recent.length > 0 ? (
                <table className="w-full text-sm">
                  <thead className="bg-gray-900/80 border-b border-gray-800">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold text-gray-400">Time</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-400">Model</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-400">Key</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-400">Input</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-400">Output</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-400">Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {usage.recent.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-900/30">
                        <td className="py-3 px-4 text-gray-400 whitespace-nowrap">{fmtTime(r.time)}</td>
                        <td className="py-3 px-4 font-mono text-xs">{r.model}</td>
                        <td className="py-3 px-4 text-gray-400">{r.token_name || "—"}</td>
                        <td className="py-3 px-4 text-right font-mono text-gray-300">{r.input.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right font-mono text-gray-300">{r.output.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right font-mono text-green-400">${r.cost_usd.toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-12 text-center">
                  <p className="text-gray-400 mb-2">No logs yet.</p>
                  <p className="text-gray-500 text-sm">Make your first API call to see activity here.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Docs */}
        {tab === "docs" && (
          <div className="space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-2">Python (Anthropic SDK)</h2>
              <p className="text-sm text-gray-400 mb-4">Drop-in replacement for the official SDK.</p>
              <CodeBlock>{`pip install anthropic

from anthropic import Anthropic

client = Anthropic(
  api_key="<YOUR_KEY>",
  base_url="https://cnapi.io"
)

response = client.messages.create(
  model="claude-haiku",
  max_tokens=256,
  messages=[{"role": "user", "content": "Hello!"}]
)
print(response.content[0].text)`}</CodeBlock>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-2">TypeScript / Node</h2>
              <CodeBlock>{`npm install @anthropic-ai/sdk

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: "<YOUR_KEY>",
  baseURL: "https://cnapi.io",
});

const response = await client.messages.create({
  model: "claude-haiku",
  max_tokens: 256,
  messages: [{ role: "user", content: "Hello!" }],
});
console.log(response.content[0].text);`}</CodeBlock>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-2">curl</h2>
              <CodeBlock>{`curl -X POST https://cnapi.io/v1/messages \\
  -H "x-api-key: <YOUR_KEY>" \\
  -H "content-type: application/json" \\
  -H "anthropic-version: 2023-06-01" \\
  -d '{
    "model": "claude-haiku",
    "max_tokens": 256,
    "messages": [{"role": "user", "content": "Hello!"}]
  }'`}</CodeBlock>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-2">Available Models</h2>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between"><span className="font-mono text-blue-300">claude-haiku</span><span className="text-gray-500">Fast, capable</span></li>
                <li className="flex justify-between"><span className="font-mono text-blue-300">claude-sonnet</span><span className="text-gray-500">Balanced</span></li>
                <li className="flex justify-between"><span className="font-mono text-blue-300">claude-opus</span><span className="text-gray-500">Coming soon</span></li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
      <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-2xl font-bold">
        {typeof value === "number" ? value.toLocaleString() : value}
      </div>
    </div>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="font-mono bg-gray-950 rounded-xl p-4 text-sm overflow-x-auto text-gray-300">{children}</pre>
  );
}
