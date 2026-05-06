import type { Messages } from "./types";

export const zh: Messages = {
  locale: "zh",
  nav: {
    models: "模型",
    pricing: "价格",
    docs: "文档",
    login: "登录",
    signup: "免费注册",
  },
  hero: {
    badge: "公测期免费，无需绑卡",
    title_main: "200+ AI 模型",
    title_accent: "全网最低价",
    subtitle:
      "一个 API 调用 Claude、GPT、Gemini、Qwen、DeepSeek、豆包、Kimi、智谱 GLM 等所有主流模型。完美兼容 OpenAI 与 Anthropic SDK。",
    cta_primary: "免费开始 →",
    cta_secondary: "查看价格",
  },
  stats: {
    models: "模型",
    uptime: "可用性",
    latency: "中位延迟",
    providers: "提供商已接入",
  },
  why: {
    title: "为什么选 CNAPI",
    subtitle: "三个理由让你抛弃 OpenRouter 和官方 API。",
    cards: [
      {
        icon: "💰",
        title: "全网最便宜",
        body: "中国模型批发折扣直接让利（Qwen 4折、Seedance 8折），海外模型每一项都比 OpenRouter 便宜。",
      },
      {
        icon: "⚡",
        title: "最稳定",
        body: "多提供商自动 failover，30+ 区域边缘部署，99.9% 可用性 SLA。某家服务波动，自动路由绕过。",
      },
      {
        icon: "🔌",
        title: "无缝接入",
        body: "Anthropic / OpenAI SDK 完全兼容，只改 base_url。流式响应、Function Calling、Vision 全支持。",
      },
    ],
  },
  models_section: {
    title: "所有主流模型，一个 Key",
    subtitle: "改字符串就能切模型，不换 SDK，不换鉴权。",
    table_model: "模型",
    table_provider: "提供商",
    table_input: "输入 / 1M",
    table_output: "输出 / 1M",
    table_savings: "vs 官方价",
    cta_view_all: "查看全部 200+ 模型 →",
  },
  pricing: {
    title: "价格透明，永远最低",
    subtitle: "和 OpenRouter 与官方 API 对比一下。",
    column_model: "模型",
    column_anthropic: "Anthropic",
    column_openai: "OpenAI",
    column_openrouter: "OpenRouter",
    column_cnapi: "CNAPI",
    note: "单位：美元 / 1M tokens。OpenRouter 在提供商价格基础上加 5%。",
  },
  code: {
    title: "两行代码",
    subtitle: "兼容你已经在用的官方 SDK。",
    tabs: { python: "Python", node: "TypeScript", curl: "curl" },
  },
  cta_bottom: {
    title: "30 秒开始构建",
    subtitle: "邮箱注册，拿 API Key，调任意模型。公测期免费。",
    button: "免费注册",
    note: "无需信用卡，随时退出。",
  },
  footer: {
    tagline: "最便宜、最稳定的 AI 网关",
    contact: "联系",
    terms: "条款",
    privacy: "隐私",
  },
};
