import type { Metadata, Viewport } from "next";
import { LangProvider } from "@/components/lang";
import { getPreferences, getT } from "@/lib/preferences";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: "Workout 2027",
    description: t("Tracking olahraga harian 2027"),
    robots: { index: false, follow: false },
    appleWebApp: { capable: true, title: "Workout 2027", statusBarStyle: "default" },
  };
}

const LIGHT = "#f6f7f5";
const DARK = "#101210";

export async function generateViewport(): Promise<Viewport> {
  const { theme } = await getPreferences();
  return {
    viewportFit: "cover",
    themeColor: theme
      ? theme === "dark" ? DARK : LIGHT
      : [{ media: "(prefers-color-scheme: light)", color: LIGHT }, { media: "(prefers-color-scheme: dark)", color: DARK }],
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, theme } = await getPreferences();
  return (
    // Tema juga bisa diganti langsung di browser, jadi atributnya boleh berbeda dari server.
    <html lang={lang} data-theme={theme} suppressHydrationWarning>
      <body><LangProvider lang={lang}>{children}</LangProvider></body>
    </html>
  );
}
