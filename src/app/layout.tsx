import type { Metadata } from "next";
import "@fontsource/jersey-10/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource-variable/space-grotesk";
import "./globals.css";

export const metadata: Metadata = {
  title: "Populous · The daily population quiz",
  description: "Five questions about the people on our planet. How close can you get to 5,000 points?",
  icons: { icon: "/art/earth.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
