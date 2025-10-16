import type { Metadata } from "next";
import { M_PLUS_1p, Noto_Sans_JP, Kosugi_Maru } from "next/font/google";
import "./globals.css";
import ClerkProvider from "@/components/providers/ClerkProvider";
import { AppProvider } from "@/contexts/AppContext";
import { ErrorBoundary } from "@/components/ui";

const mPlus1p = M_PLUS_1p({
  variable: "--font-anime-main",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "700", "800", "900"]
});

const notoSansJP = Noto_Sans_JP({
  variable: "--font-anime-jp",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800", "900"]
});

const kosugiMaru = Kosugi_Maru({
  variable: "--font-anime-cute",
  subsets: ["latin"],
  display: "swap",
  weight: ["400"]
});

export const metadata: Metadata = {
  title: "AnimeVerse - Discover Your Next Favorite Anime",
  description: "Personalized anime recommendations and watchlist management for anime enthusiasts",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body
          className={`${mPlus1p.variable} ${notoSansJP.variable} ${kosugiMaru.variable}`}
          style={{
            fontFamily: 'var(--font-anime-main), var(--font-anime-jp), var(--font-anime-cute), sans-serif',
            backgroundColor: '#0a0a0f',
            color: 'white',
            minHeight: '100vh',
            margin: 0,
            padding: 0
          }}
        >
          <ErrorBoundary>
            <AppProvider>
              {children}
            </AppProvider>
          </ErrorBoundary>
        </body>
      </html>
    </ClerkProvider>
  );
}
