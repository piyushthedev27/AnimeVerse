import type { Metadata } from "next";
import { Orbitron } from "next/font/google";
import "./globals.css";
import ClerkProvider from "@/components/providers/ClerkProvider";

const orbitron = Orbitron({
  variable: "--font-anime",
  subsets: ["latin"],
  display: "swap",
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
          className={`${orbitron.variable} font-anime antialiased bg-dark-300 text-white min-h-screen`}
        >
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
