import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PhotoShapes } from "@/components/PhotoShapes";
import { ThemeInit } from "@/components/ThemeInit";
import { getSite } from "@/lib/content";

export function generateMetadata(): Metadata {
  const site = getSite();
  return {
    title: { default: `${site.brand.nameKo.value} (${site.brand.nameReading.value}) · ${site.brand.tagline.value}`, template: `%s · ${site.brand.nameKo.value}` },
    description: `${site.brand.nameKo.value} — ${site.brand.tagline.value}. ${site.status.banner.value}.`,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head><ThemeInit /></head>
      <body>
        <PhotoShapes />
        <a className="skip-link" href="#main">본문 바로가기</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
