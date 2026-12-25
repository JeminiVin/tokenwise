import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokenWise | LLM Cost Optimizer",
  description: "Optimize your LLM API costs with intelligent model recommendations."
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}