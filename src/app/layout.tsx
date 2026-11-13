import type { Metadata } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { WorkshopTokenStyle } from "@/components/tokens/WorkshopTokenStyle";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tactile Workshop — Everyday Science & Applied Mathematics",
  description:
    "Interactive mechanical and mathematical deconstructor modules bridging local workshop and market processes with secondary school STEM curricula.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-cast-iron font-sans">
        <WorkshopTokenStyle />
        {children}
      </body>
    </html>
  );
}
