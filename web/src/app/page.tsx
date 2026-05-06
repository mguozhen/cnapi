import LandingPage from "@/components/LandingPage";
import { messages } from "@/lib/messages";

export const metadata = {
  title: "CNAPI — 200+ AI models, lowest prices on the net",
  description: "One API for Claude, GPT, Gemini, Qwen, DeepSeek, Doubao, and more. Drop-in compatible with OpenAI and Anthropic SDKs.",
  alternates: {
    canonical: "https://cnapi.io",
    languages: {
      "en": "https://cnapi.io",
      "zh": "https://cnapi.io/zh",
      "ja": "https://cnapi.io/ja",
      "es": "https://cnapi.io/es",
    },
  },
};

export default function Home() {
  return <LandingPage m={messages.en} />;
}
