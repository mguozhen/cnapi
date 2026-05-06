import LandingPage from "@/components/LandingPage";
import { messages } from "@/lib/messages";

export const metadata = {
  title: "CNAPI — 200以上のAIモデル、ネット最安値",
  description: "Claude、GPT、Gemini、Qwen、DeepSeek、Doubao など主要モデルを一つのAPIで。OpenAI/Anthropic SDK 互換。",
  alternates: {
    canonical: "https://cnapi.io/ja",
    languages: {
      "en": "https://cnapi.io",
      "zh": "https://cnapi.io/zh",
      "ja": "https://cnapi.io/ja",
      "es": "https://cnapi.io/es",
    },
  },
};

export default function HomeJa() {
  return <LandingPage m={messages.ja} />;
}
