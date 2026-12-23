import type { Metadata } from "next";
import site from "../../package.json" with { type: "json" };

const preview = {
  title: "Populous – Daily Population Quiz",
  description: "Five questions about our world. 30 seconds each. How close can you get to 5,000 points?",
};

const artwork = {
  alt: "Populous in pixel lettering above a glowing Earth, with a snowy outpost beneath the stars.",
  type: "image/png",
  height: 630,
};

// Keep the wide card first for clients that only read the first og:image.
export const previewImages = [
  { ...artwork, url: "/share/populous.png", width: 1200 },
  { ...artwork, url: "/share/populous-square.png", width: 630 },
];

export const metadata: Metadata = {
  metadataBase: new URL(site.homepage),
  title: "Populous",
  description: "Five daily questions about our world. How close can you get to 5,000 points?",
  icons: { icon: "/art/earth.webp" },
  alternates: { canonical: "/" },
  openGraph: {
    ...preview,
    type: "website",
    siteName: "Populous",
    locale: "en_GB",
    url: "/",
    images: previewImages,
  },
  twitter: {
    ...preview,
    card: "summary_large_image",
    images: [previewImages[0]],
  },
};
