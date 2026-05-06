"use client";

import Link from "next/link";
import { useState } from "react";
import type { Messages } from "@/lib/messages";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/messages";
import { FEATURED_MODELS, PRICE_COMPARE } from "@/lib/models-catalog";

const LOCALE_PATH: Record<Locale, string> = { en: "/", zh: "/zh", ja: "/ja", es: "/es" };

const PROVIDER_COLOR: Record<string, string> = {
  Anthropic: "from-orange-500/20 to-orange-700/10 border-orange-700/40",
  OpenAI: "from-emerald-500/20 to-emerald-700/10 border-emerald-700/40",
  Google: "from-blue-500/20 to-blue-700/10 border-blue-700/40",
  Meta: "from-indigo-500/20 to-indigo-700/10 border-indigo-700/40",
  xAI: "from-gray-500/20 to-gray-700/10 border-gray-700/40",
  Mistral: "from-rose-500/20 to-rose-700/10 border-rose-700/40",
  Alibaba: "from-orange-500/20 to-red-700/10 border-orange-700/40",
  DeepSeek: "from-purple-500/20 to-purple-700/10 border-purple-700/40",
  ByteDance: "from-cyan-500/20 to-cyan-700/10 border-cyan-700/40",
  Moonshot: "from-yellow-500/20 to-yellow-700/10 border-yellow-700/40",
  Zhipu: "from-teal-500/20 to-teal-700/10 border-teal-700/40",
  MiniMax: "from-pink-500/20 to-pink-700/10 border-pink-700/40",
};

export default function LandingPage({ m }: { m: Messages }) {
  const [codeTab, setCodeTab] = useState<"python" | "node" | "curl">("python");

  const codeSnippets = {
    python: `from anthropic import Anthropic

client = Anthropic(
    api_key="sk-cnapi-your-key",
    base_url="https://cnapi.io"
)

response = client.messages.create(
    model="claude-haiku",
    max_tokens=256,
    messages=[{"role": "user", "content": "Hello!"}]
)`,
    node: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: "sk-cnapi-your-key",
  baseURL: "https://cnapi.io",
});

const response = await client.messages.create({
  model: "claude-haiku",
  max_tokens: 256,
  messages: [{ role: "user", content: "Hello!" }],
});`,
    curl: `curl https://cnapi.io/v1/messages \\
  -H "x-api-key: sk-cnapi-your-key" \\
  -H "content-type: application/json" \\
  -H "anthropic-version: 2023-06-01" \\
  -d '{
    "model": "claude-haiku",
    "max_tokens": 256,
    "messages": [{"role": "user", "content": "Hello!"}]
  }'`,
  };

  return (
    <main>
      {/* Nav */}
      <nav className="border-b border-gray-800 sticky top-0 z-50 bg-gray-950/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href={LOCALE_PATH[m.locale]} className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">CN</div>
            <span className="font-bold text-lg tracking-tight">CNAPI</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-400">
            <a href="#models" className="hover:text-white">{m.nav.models}</a>
            <a href="#pricing" className="hover:text-white">{m.nav.pricing}</a>
            <a href="#code" className="hover:text-white">{m.nav.docs}</a>
            <Link href="/login" className="hover:text-white">{m.nav.login}</Link>
          </div>
          <div className="flex items-center gap-3">
            <LocaleSwitcher current={m.locale} />
            <Link href="/login" className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
              {m.nav.signup}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-950/60 border border-blue-800/50 rounded-full px-4 py-1.5 text-sm text-blue-300 mb-8">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          {m.hero.badge}
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6 text-balance">
          {m.hero.title_main}
          <br />
          <span className="gradient-text">{m.hero.title_accent}</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          {m.hero.subtitle}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/login" className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-colors glow">
            {m.hero.cta_primary}
          </Link>
          <a href="#pricing" className="border border-gray-700 hover:border-gray-500 text-gray-300 px-8 py-4 rounded-xl text-lg font-medium transition-colors">
            {m.hero.cta_secondary}
          </a>
        </div>

        {/* Stats bar */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto text-center">
          <Stat n="200+" label={m.stats.models} />
          <Stat n="99.9%" label={m.stats.uptime} />
          <Stat n="<200ms" label={m.stats.latency} />
          <Stat n="12" label={m.stats.providers} />
        </div>
      </section>

      {/* Why CNAPI */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-3">{m.why.title}</h2>
          <p className="text-gray-400">{m.why.subtitle}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {m.why.cards.map((c) => (
            <div key={c.title} className="bg-gray-900 border border-gray-800 rounded-2xl p-8 hover:border-gray-700 transition-colors">
              <div className="text-4xl mb-4">{c.icon}</div>
              <h3 className="text-xl font-bold mb-3">{c.title}</h3>
              <p className="text-gray-400 leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Models */}
      <section id="models" className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-3">{m.models_section.title}</h2>
          <p className="text-gray-400">{m.models_section.subtitle}</p>
        </div>

        {/* Provider logos (visual heavy header) */}
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 mb-12">
          {[...new Set(FEATURED_MODELS.map((mdl) => mdl.provider))].map((p) => (
            <div key={p} className={`bg-gradient-to-br ${PROVIDER_COLOR[p] || "from-gray-800 to-gray-900 border-gray-700"} border rounded-xl p-4 text-center text-sm font-semibold`}>
              {p}
            </div>
          ))}
        </div>

        {/* Compact model list with pricing */}
        <div className="overflow-x-auto rounded-2xl border border-gray-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-900/50">
                <th className="text-left py-4 px-6 font-semibold text-gray-400">{m.models_section.table_model}</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-400">{m.models_section.table_provider}</th>
                <th className="text-right py-4 px-6 font-semibold text-gray-400">{m.models_section.table_input}</th>
                <th className="text-right py-4 px-6 font-semibold text-gray-400">{m.models_section.table_output}</th>
                <th className="text-right py-4 px-6 font-semibold text-gray-400">{m.models_section.table_savings}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {FEATURED_MODELS.map((mdl) => {
                const off = (mdl.inputOfficial + mdl.outputOfficial) / 2;
                const ours = (mdl.inputCnapi + mdl.outputCnapi) / 2;
                const savings = off > 0 ? Math.round((1 - ours / off) * 100) : 0;
                return (
                  <tr key={mdl.id} className="hover:bg-gray-900/30 transition-colors">
                    <td className="py-3 px-6">
                      <div className="font-semibold">{mdl.name}</div>
                      <code className="text-xs text-gray-500">{mdl.id}</code>
                    </td>
                    <td className="py-3 px-6 text-gray-400">{mdl.provider}</td>
                    <td className="py-3 px-6 text-right text-green-400 font-mono">${mdl.inputCnapi.toFixed(2)}</td>
                    <td className="py-3 px-6 text-right text-green-400 font-mono">${mdl.outputCnapi.toFixed(2)}</td>
                    <td className="py-3 px-6 text-right">
                      <span className="bg-green-950 text-green-400 px-2 py-0.5 rounded text-xs font-bold">−{savings}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Price comparison */}
      <section id="pricing" className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-3">{m.pricing.title}</h2>
          <p className="text-gray-400">{m.pricing.subtitle}</p>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-gray-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-900/50">
                <th className="text-left py-4 px-6 font-semibold text-gray-400">{m.pricing.column_model}</th>
                <th className="text-right py-4 px-6 font-semibold text-gray-400">{m.pricing.column_anthropic}</th>
                <th className="text-right py-4 px-6 font-semibold text-gray-400">{m.pricing.column_openai}</th>
                <th className="text-right py-4 px-6 font-semibold text-gray-400">{m.pricing.column_openrouter}</th>
                <th className="text-right py-4 px-6 font-semibold text-blue-400">{m.pricing.column_cnapi}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {PRICE_COMPARE.map((row) => (
                <tr key={row.model} className="hover:bg-gray-900/30">
                  <td className="py-4 px-6 font-semibold">{row.display}</td>
                  <td className="py-4 px-6 text-right text-gray-500 font-mono">{row.anthropic}</td>
                  <td className="py-4 px-6 text-right text-gray-500 font-mono">{row.openai}</td>
                  <td className="py-4 px-6 text-right text-gray-500 font-mono">{row.openrouter}</td>
                  <td className="py-4 px-6 text-right">
                    <span className="text-green-400 font-mono font-bold">{row.cnapi}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-center text-gray-500 text-xs mt-4">{m.pricing.note}</p>
      </section>

      {/* Code snippet */}
      <section id="code" className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold mb-3">{m.code.title}</h2>
          <p className="text-gray-400">{m.code.subtitle}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="flex border-b border-gray-800">
            {(["python", "node", "curl"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setCodeTab(t)}
                className={`px-6 py-3 text-sm font-medium transition-colors ${
                  codeTab === t ? "bg-gray-950 text-white" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {m.code.tabs[t]}
              </button>
            ))}
          </div>
          <pre className="font-mono p-6 text-sm overflow-x-auto text-gray-300 leading-relaxed">{codeSnippets[codeTab]}</pre>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h2 className="text-4xl font-bold mb-4">{m.cta_bottom.title}</h2>
        <p className="text-gray-400 mb-8">{m.cta_bottom.subtitle}</p>
        <Link href="/login" className="inline-block bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-colors glow">
          {m.cta_bottom.button} →
        </Link>
        <p className="text-gray-500 text-sm mt-4">{m.cta_bottom.note}</p>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-12">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded text-white text-xs font-bold flex items-center justify-center">CN</div>
            <span>CNAPI · {m.footer.tagline}</span>
          </div>
          <div className="flex gap-6">
            <a href="mailto:hello@cnapi.io" className="hover:text-gray-300">{m.footer.contact}</a>
            <Link href="/terms" className="hover:text-gray-300">{m.footer.terms}</Link>
            <Link href="/privacy" className="hover:text-gray-300">{m.footer.privacy}</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <div>
      <div className="text-3xl md:text-4xl font-bold text-white">{n}</div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
    </div>
  );
}

function LocaleSwitcher({ current }: { current: Locale }) {
  return (
    <div className="hidden sm:flex items-center gap-1 text-xs text-gray-500">
      {LOCALES.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 && <span className="text-gray-700">·</span>}
          <Link
            href={LOCALE_PATH[l]}
            className={l === current ? "text-blue-400 font-semibold" : "hover:text-gray-300"}
          >
            {LOCALE_LABELS[l]}
          </Link>
        </span>
      ))}
    </div>
  );
}
