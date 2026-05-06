import type { Messages } from "./types";

export const en: Messages = {
  locale: "en",
  nav: {
    models: "Models",
    pricing: "Pricing",
    docs: "Docs",
    login: "Log in",
    signup: "Sign up free",
  },
  hero: {
    badge: "Free during beta — no credit card",
    title_main: "200+ AI models.",
    title_accent: "Lowest prices on the net.",
    subtitle:
      "One API for Claude, GPT, Gemini, Qwen, DeepSeek, Doubao, Kimi, GLM, and more. Drop-in compatible with OpenAI and Anthropic SDKs.",
    cta_primary: "Start building free →",
    cta_secondary: "View pricing",
  },
  stats: {
    models: "models",
    uptime: "uptime",
    latency: "median latency",
    providers: "providers integrated",
  },
  why: {
    title: "Why CNAPI",
    subtitle: "Three things that beat OpenRouter and the official APIs.",
    cards: [
      {
        icon: "💰",
        title: "Cheapest, period.",
        body: "We pass on wholesale discounts on Chinese models (Qwen 4折, Seedance 8折) and undercut OpenRouter on every overseas model.",
      },
      {
        icon: "⚡",
        title: "Most stable.",
        body: "Multi-provider failover, edge-deployed in 30+ regions, 99.9% uptime SLA. When one provider blips, we route around it.",
      },
      {
        icon: "🔌",
        title: "Drop-in easy.",
        body: "Anthropic SDK works as-is. Just change base_url. Stream support, function calling, vision — all of it.",
      },
    ],
  },
  models_section: {
    title: "All major models, one key",
    subtitle: "Switch models with a string. No new SDK, no new auth.",
    table_model: "Model",
    table_provider: "Provider",
    table_input: "Input /1M",
    table_output: "Output /1M",
    table_savings: "vs official",
    cta_view_all: "View all 200+ models →",
  },
  pricing: {
    title: "Lowest prices, transparent",
    subtitle: "Compare us against OpenRouter and the official APIs.",
    column_model: "Model",
    column_anthropic: "Anthropic",
    column_openai: "OpenAI",
    column_openrouter: "OpenRouter",
    column_cnapi: "CNAPI",
    note: "Prices in USD per 1M tokens. OpenRouter adds 5% on top of provider price.",
  },
  code: {
    title: "Two lines of code.",
    subtitle: "Works with the official SDKs you already use.",
    tabs: { python: "Python", node: "TypeScript", curl: "curl" },
  },
  cta_bottom: {
    title: "Start building in 30 seconds.",
    subtitle: "Email signup, get an API key, call any model. Free during beta.",
    button: "Sign up free",
    note: "No credit card. No commitment.",
  },
  footer: {
    tagline: "The cheapest, most stable AI gateway.",
    contact: "Contact",
    terms: "Terms",
    privacy: "Privacy",
  },
};
