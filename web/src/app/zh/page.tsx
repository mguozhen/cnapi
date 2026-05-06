import LandingPage from "@/components/LandingPage";
import { messages } from "@/lib/messages";

export const metadata = {
  title: "CNAPI — 200+ AI 模型，全网最低价",
  description: "Claude、GPT、Gemini、Qwen、DeepSeek、豆包等所有主流模型一个 API 全搞定。完美兼容 OpenAI/Anthropic SDK。",
  alternates: {
    canonical: "https://cnapi.io/zh",
    languages: {
      "en": "https://cnapi.io",
      "zh": "https://cnapi.io/zh",
      "ja": "https://cnapi.io/ja",
      "es": "https://cnapi.io/es",
    },
  },
};

export default function HomeZh() {
  return <LandingPage m={messages.zh} />;
}
