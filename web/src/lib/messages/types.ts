// Shared message schema across all locales.
export interface Messages {
  locale: "en" | "zh" | "ja" | "es";
  nav: {
    models: string;
    pricing: string;
    docs: string;
    login: string;
    signup: string;
  };
  hero: {
    badge: string;
    title_main: string;
    title_accent: string;
    subtitle: string;
    cta_primary: string;
    cta_secondary: string;
  };
  stats: {
    models: string;
    uptime: string;
    latency: string;
    providers: string;
  };
  why: {
    title: string;
    subtitle: string;
    cards: Array<{ icon: string; title: string; body: string }>;
  };
  models_section: {
    title: string;
    subtitle: string;
    table_model: string;
    table_provider: string;
    table_input: string;
    table_output: string;
    table_savings: string;
    cta_view_all: string;
  };
  pricing: {
    title: string;
    subtitle: string;
    column_model: string;
    column_anthropic: string;
    column_openai: string;
    column_openrouter: string;
    column_cnapi: string;
    note: string;
  };
  code: {
    title: string;
    subtitle: string;
    tabs: { python: string; node: string; curl: string };
  };
  cta_bottom: {
    title: string;
    subtitle: string;
    button: string;
    note: string;
  };
  footer: {
    tagline: string;
    contact: string;
    terms: string;
    privacy: string;
  };
}
