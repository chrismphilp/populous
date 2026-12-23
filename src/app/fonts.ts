import localFont from "next/font/local";

// Only preload the two typefaces used on the landing screen.
export const jersey = localFont({
  src: "../../node_modules/@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2",
  weight: "400",
  variable: "--jersey",
});

export const plexMono = localFont({
  src: "../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2",
  weight: "500",
  variable: "--plex-mono",
  adjustFontFallback: false,
});
