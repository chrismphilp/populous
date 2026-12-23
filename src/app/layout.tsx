import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import { initialThemeScript } from "@/quiz/theme";
import { jersey, plexMono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Populous",
  description: "Five daily questions about our world. How close can you get to 5,000 points?",
  icons: { icon: "/art/earth.webp" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // The saved theme and extensions such as Cerby can set attributes before hydration.
  return (
    <html lang="en" className={`${jersey.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        <script id="populous-theme">{initialThemeScript}</script>
      </head>
      <body>{children}</body>
    </html>
  );
}
