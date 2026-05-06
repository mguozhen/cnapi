import LandingPage from "@/components/LandingPage";
import { messages } from "@/lib/messages";

export const metadata = {
  title: "CNAPI — 200+ modelos de IA, los precios más bajos",
  description: "Claude, GPT, Gemini, Qwen, DeepSeek, Doubao y más en una sola API. Compatible con SDK de OpenAI/Anthropic.",
  alternates: {
    canonical: "https://cnapi.io/es",
    languages: {
      "en": "https://cnapi.io",
      "zh": "https://cnapi.io/zh",
      "ja": "https://cnapi.io/ja",
      "es": "https://cnapi.io/es",
    },
  },
};

export default function HomeEs() {
  return <LandingPage m={messages.es} />;
}
