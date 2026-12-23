import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import { jersey, plexMono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Populous",
  description: "Five daily questions about our world. How close can you get to 5,000 points?",
  icons: { icon: "/art/earth.webp" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Extensions such as Cerby can register attributes on <html> before React hydrates.
  return (
    <html lang="en" className={`${jersey.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
