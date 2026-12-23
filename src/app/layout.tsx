import "@fontsource-variable/space-grotesk";
import { initialThemeScript } from "@/quiz/theme";
import { jersey, plexMono } from "./fonts";
import "./globals.css";

export { metadata } from "./metadata";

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
