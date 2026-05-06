import type { Messages } from "./types";

export const ja: Messages = {
  locale: "ja",
  nav: {
    models: "モデル",
    pricing: "料金",
    docs: "ドキュメント",
    login: "ログイン",
    signup: "無料登録",
  },
  hero: {
    badge: "ベータ期間中無料、クレジットカード不要",
    title_main: "200以上のAIモデル",
    title_accent: "ネット最安値",
    subtitle:
      "Claude、GPT、Gemini、Qwen、DeepSeek、Doubao、Kimi、GLM など主要モデルを単一のAPIで。OpenAI / Anthropic SDK そのまま動作。",
    cta_primary: "無料で始める →",
    cta_secondary: "料金を見る",
  },
  stats: {
    models: "モデル",
    uptime: "稼働率",
    latency: "中央値レイテンシ",
    providers: "プロバイダー接続済み",
  },
  why: {
    title: "CNAPI を選ぶ理由",
    subtitle: "OpenRouter や公式 API を上回る3つの強み。",
    cards: [
      {
        icon: "💰",
        title: "業界最安値",
        body: "中国系モデルの卸価格をそのまま還元（Qwen 4割引、Seedance 2割引）。海外モデルは OpenRouter より常に安い。",
      },
      {
        icon: "⚡",
        title: "最高の安定性",
        body: "マルチプロバイダー自動フェイルオーバー、30+ リージョンのエッジ展開、99.9% 稼働率 SLA。",
      },
      {
        icon: "🔌",
        title: "シームレス統合",
        body: "Anthropic / OpenAI SDK そのまま。base_url を変えるだけ。ストリーミング、関数呼び出し、Vision 全て対応。",
      },
    ],
  },
  models_section: {
    title: "主要モデル全て、ひとつのキー",
    subtitle: "文字列を変えるだけでモデル切替。SDK も認証も変更不要。",
    table_model: "モデル",
    table_provider: "プロバイダー",
    table_input: "入力 / 1M",
    table_output: "出力 / 1M",
    table_savings: "公式比",
    cta_view_all: "200+ モデルを全て見る →",
  },
  pricing: {
    title: "透明性のある最安価格",
    subtitle: "OpenRouter と公式 API を比較してください。",
    column_model: "モデル",
    column_anthropic: "Anthropic",
    column_openai: "OpenAI",
    column_openrouter: "OpenRouter",
    column_cnapi: "CNAPI",
    note: "単位:USD / 1M tokens。OpenRouter は提供元価格に5%上乗せ。",
  },
  code: {
    title: "2行のコード",
    subtitle: "既にお使いの公式 SDK と互換。",
    tabs: { python: "Python", node: "TypeScript", curl: "curl" },
  },
  cta_bottom: {
    title: "30秒で開発開始",
    subtitle: "メール登録 → API キー → どのモデルでも呼べる。ベータ期間無料。",
    button: "無料登録",
    note: "クレジットカード不要、いつでも解約可能。",
  },
  footer: {
    tagline: "最も安く、最も安定した AI ゲートウェイ",
    contact: "お問い合わせ",
    terms: "利用規約",
    privacy: "プライバシー",
  },
};
