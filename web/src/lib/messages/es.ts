import type { Messages } from "./types";

export const es: Messages = {
  locale: "es",
  nav: {
    models: "Modelos",
    pricing: "Precios",
    docs: "Docs",
    login: "Iniciar sesión",
    signup: "Registro gratis",
  },
  hero: {
    badge: "Gratis durante la beta — sin tarjeta",
    title_main: "200+ modelos IA.",
    title_accent: "Los precios más bajos.",
    subtitle:
      "Una API para Claude, GPT, Gemini, Qwen, DeepSeek, Doubao, Kimi, GLM y más. Compatible plug-and-play con los SDK de OpenAI y Anthropic.",
    cta_primary: "Empezar gratis →",
    cta_secondary: "Ver precios",
  },
  stats: {
    models: "modelos",
    uptime: "disponibilidad",
    latency: "latencia mediana",
    providers: "proveedores integrados",
  },
  why: {
    title: "Por qué CNAPI",
    subtitle: "Tres razones para abandonar OpenRouter y las APIs oficiales.",
    cards: [
      {
        icon: "💰",
        title: "El más barato.",
        body: "Trasladamos descuentos mayoristas de modelos chinos (Qwen 60% off, Seedance 20% off) y rebajamos a OpenRouter en cada modelo extranjero.",
      },
      {
        icon: "⚡",
        title: "El más estable.",
        body: "Failover multi-proveedor, despliegue edge en 30+ regiones, SLA 99.9%. Si un proveedor falla, enrutamos automáticamente.",
      },
      {
        icon: "🔌",
        title: "Plug-and-play.",
        body: "Los SDK de Anthropic y OpenAI funcionan sin cambios. Solo cambia base_url. Streaming, function calling, vision — todo soportado.",
      },
    ],
  },
  models_section: {
    title: "Todos los modelos, una key",
    subtitle: "Cambia modelos con un string. Sin nuevo SDK, sin nueva auth.",
    table_model: "Modelo",
    table_provider: "Proveedor",
    table_input: "Entrada /1M",
    table_output: "Salida /1M",
    table_savings: "vs oficial",
    cta_view_all: "Ver los 200+ modelos →",
  },
  pricing: {
    title: "Precios bajos y transparentes",
    subtitle: "Compáranos contra OpenRouter y las APIs oficiales.",
    column_model: "Modelo",
    column_anthropic: "Anthropic",
    column_openai: "OpenAI",
    column_openrouter: "OpenRouter",
    column_cnapi: "CNAPI",
    note: "Precios en USD por 1M tokens. OpenRouter añade 5% sobre el precio del proveedor.",
  },
  code: {
    title: "Dos líneas de código.",
    subtitle: "Compatible con los SDK oficiales que ya usas.",
    tabs: { python: "Python", node: "TypeScript", curl: "curl" },
  },
  cta_bottom: {
    title: "Empieza en 30 segundos.",
    subtitle: "Regístrate por email, obtén tu API key, llama cualquier modelo. Gratis durante la beta.",
    button: "Registro gratis",
    note: "Sin tarjeta. Sin compromiso.",
  },
  footer: {
    tagline: "El gateway IA más barato y estable.",
    contact: "Contacto",
    terms: "Términos",
    privacy: "Privacidad",
  },
};
