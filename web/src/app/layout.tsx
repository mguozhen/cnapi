import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CNAPI — Chinese AI Models at 1/7 the Price",
  description:
    "OpenAI-compatible API gateway for Qwen, DeepSeek, and Doubao. Wholesale access to China's frontier AI models — up to 86% cheaper than GPT-4o.",
  metadataBase: new URL("https://cnapi.io"),
  openGraph: {
    title: "CNAPI — Chinese AI Models at 1/7 the Price",
    description: "Drop-in replacement for OpenAI. $0.35/M tokens for Qwen 2.5 72B.",
    url: "https://cnapi.io",
    siteName: "CNAPI",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
