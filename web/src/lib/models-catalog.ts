// Featured model catalog shown on the homepage. Prices are USD per 1M tokens.
// "official" = list price from the model owner; "cnapi" = our price.
export interface ModelEntry {
  id: string;
  name: string;
  provider: "Anthropic" | "OpenAI" | "Google" | "Meta" | "xAI" | "Mistral" | "Alibaba" | "DeepSeek" | "ByteDance" | "Moonshot" | "Zhipu" | "MiniMax";
  region: "US" | "CN";
  inputOfficial: number;
  outputOfficial: number;
  inputCnapi: number;
  outputCnapi: number;
}

export const FEATURED_MODELS: ModelEntry[] = [
  // Overseas mainstream
  { id: "claude-haiku",      name: "Claude Haiku 4.5",      provider: "Anthropic", region: "US", inputOfficial: 0.80, outputOfficial: 4.00,  inputCnapi: 0.65, outputCnapi: 3.20 },
  { id: "claude-sonnet",     name: "Claude Sonnet 4.7",     provider: "Anthropic", region: "US", inputOfficial: 3.00, outputOfficial: 15.00, inputCnapi: 2.40, outputCnapi: 12.00 },
  { id: "claude-opus",       name: "Claude Opus 4.7",       provider: "Anthropic", region: "US", inputOfficial: 15.00, outputOfficial: 75.00, inputCnapi: 12.00, outputCnapi: 60.00 },
  { id: "gpt-4o",            name: "GPT-4o",                provider: "OpenAI",    region: "US", inputOfficial: 2.50, outputOfficial: 10.00, inputCnapi: 2.00, outputCnapi: 8.00 },
  { id: "gpt-4o-mini",       name: "GPT-4o mini",           provider: "OpenAI",    region: "US", inputOfficial: 0.15, outputOfficial: 0.60,  inputCnapi: 0.12, outputCnapi: 0.50 },
  { id: "o1",                name: "OpenAI o1",             provider: "OpenAI",    region: "US", inputOfficial: 15.00, outputOfficial: 60.00, inputCnapi: 12.00, outputCnapi: 48.00 },
  { id: "gemini-2.0-pro",    name: "Gemini 2.0 Pro",        provider: "Google",    region: "US", inputOfficial: 2.00, outputOfficial: 10.00, inputCnapi: 1.50, outputCnapi: 8.00 },
  { id: "gemini-2.0-flash",  name: "Gemini 2.0 Flash",      provider: "Google",    region: "US", inputOfficial: 0.10, outputOfficial: 0.40,  inputCnapi: 0.08, outputCnapi: 0.32 },
  { id: "llama-3.3-70b",     name: "Llama 3.3 70B",         provider: "Meta",      region: "US", inputOfficial: 0.60, outputOfficial: 0.80,  inputCnapi: 0.40, outputCnapi: 0.55 },
  { id: "grok-3",            name: "Grok 3",                provider: "xAI",       region: "US", inputOfficial: 5.00, outputOfficial: 15.00, inputCnapi: 4.00, outputCnapi: 12.00 },

  // Chinese frontier (with our wholesale advantage)
  { id: "qwen-max",          name: "Qwen Max",              provider: "Alibaba",   region: "CN", inputOfficial: 0.40, outputOfficial: 1.20,  inputCnapi: 0.16, outputCnapi: 0.50 },
  { id: "qwen-2.5-72b",      name: "Qwen 2.5 72B",          provider: "Alibaba",   region: "CN", inputOfficial: 0.23, outputOfficial: 0.69,  inputCnapi: 0.10, outputCnapi: 0.30 },
  { id: "qwen-long",         name: "Qwen Long (10M ctx)",   provider: "Alibaba",   region: "CN", inputOfficial: 0.07, outputOfficial: 0.28,  inputCnapi: 0.03, outputCnapi: 0.12 },
  { id: "deepseek-chat",     name: "DeepSeek V3",           provider: "DeepSeek",  region: "CN", inputOfficial: 0.27, outputOfficial: 1.10,  inputCnapi: 0.22, outputCnapi: 0.90 },
  { id: "deepseek-reasoner", name: "DeepSeek R1",           provider: "DeepSeek",  region: "CN", inputOfficial: 0.55, outputOfficial: 2.19,  inputCnapi: 0.45, outputCnapi: 1.80 },
  { id: "doubao-pro-32k",    name: "Doubao Pro 32K",        provider: "ByteDance", region: "CN", inputOfficial: 0.12, outputOfficial: 0.30,  inputCnapi: 0.10, outputCnapi: 0.25 },
  { id: "kimi-k1",           name: "Kimi K1",               provider: "Moonshot",  region: "CN", inputOfficial: 0.20, outputOfficial: 0.80,  inputCnapi: 0.16, outputCnapi: 0.65 },
  { id: "glm-4-6",           name: "GLM-4.6",               provider: "Zhipu",     region: "CN", inputOfficial: 0.50, outputOfficial: 1.50,  inputCnapi: 0.40, outputCnapi: 1.20 },
  { id: "minimax-text",      name: "MiniMax Text-01",       provider: "MiniMax",   region: "CN", inputOfficial: 0.20, outputOfficial: 1.10,  inputCnapi: 0.16, outputCnapi: 0.90 },
];

// Comparison table: shows cnapi vs anthropic/openai/openrouter for top models
export interface PriceCompareRow {
  model: string;
  anthropic: number | null;   // input/output combined as a placeholder; we render two cols
  openai: number | null;
  openrouter: number | null;
  cnapi: number;              // our combined indicator
  inputs: { official: number; cnapi: number };
  outputs: { official: number; cnapi: number };
}

export const PRICE_COMPARE: Array<{
  model: string;
  display: string;
  anthropic: string;
  openai: string;
  openrouter: string;
  cnapi: string;
  highlight: boolean;
}> = [
  {
    model: "claude-haiku",
    display: "Claude Haiku",
    anthropic: "$0.80 / $4.00",
    openai: "—",
    openrouter: "$0.84 / $4.20",
    cnapi: "$0.65 / $3.20",
    highlight: true,
  },
  {
    model: "claude-sonnet",
    display: "Claude Sonnet",
    anthropic: "$3.00 / $15.00",
    openai: "—",
    openrouter: "$3.15 / $15.75",
    cnapi: "$2.40 / $12.00",
    highlight: true,
  },
  {
    model: "gpt-4o",
    display: "GPT-4o",
    anthropic: "—",
    openai: "$2.50 / $10.00",
    openrouter: "$2.63 / $10.50",
    cnapi: "$2.00 / $8.00",
    highlight: true,
  },
  {
    model: "qwen-2.5-72b",
    display: "Qwen 2.5 72B",
    anthropic: "—",
    openai: "—",
    openrouter: "$0.30 / $0.90",
    cnapi: "$0.10 / $0.30",
    highlight: true,
  },
  {
    model: "deepseek-chat",
    display: "DeepSeek V3",
    anthropic: "—",
    openai: "—",
    openrouter: "$0.27 / $1.10",
    cnapi: "$0.22 / $0.90",
    highlight: true,
  },
];
