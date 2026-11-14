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
        <PaletteStyle />
        <MotionPrefRoot>{children}</MotionPrefRoot>
      </body>
    </html>
  );
}
