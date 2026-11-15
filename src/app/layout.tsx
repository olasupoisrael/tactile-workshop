import type { Metadata } from "next";
import { Andika, Bungee, JetBrains_Mono } from "next/font/google";
import { MotionPrefRoot } from "@/components/motion/MotionControls";
import { PaletteStyle } from "@/components/tokens/PaletteStyle";
import "./globals.css";

const bungee = Bungee({
  variable: "--font-bungee",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const andika = Andika({
  variable: "--font-andika",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  // TODO(name): the game has no name yet. Description is CAST.md section 1.
  title: "Maths game (working title)",
  description:
    "A Nigerian maths game where the people you meet look and sound like home.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bungee.variable} ${andika.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-chalk text-ink font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:border-2 focus:border-ink focus:bg-danfo focus:text-ink focus:px-4 focus:py-2 focus:font-mono focus:text-xs font-bold focus:uppercase focus:outline-2 focus:outline-offset-2 focus:outline-adire"
        >
          Skip to main content
        </a>
        <PaletteStyle />
        <MotionPrefRoot>{children}</MotionPrefRoot>
      </body>
    </html>
  );
}
