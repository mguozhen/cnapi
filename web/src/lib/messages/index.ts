import type { Messages } from "./types";
import { en } from "./en";
import { zh } from "./zh";
import { ja } from "./ja";
import { es } from "./es";

export type Locale = "en" | "zh" | "ja" | "es";

export const LOCALES: Locale[] = ["en", "zh", "ja", "es"];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  zh: "简体中文",
  ja: "日本語",
  es: "Español",
};

export const messages: Record<Locale, Messages> = { en, zh, ja, es };

export type { Messages } from "./types";
