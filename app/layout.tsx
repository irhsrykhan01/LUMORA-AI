import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "LUMORA AI — Your AI. Your Possibilities.",
  description: "A thoughtful AI workspace for learning, creating, and building.",
  applicationName: "LUMORA AI",
  icons: { icon: "/favicon.svg" }
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f8f8fc" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}