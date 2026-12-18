import type { Metadata } from "next";
import {
  Caveat,
  Fraunces,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { NieveFondo } from "@/components/NieveFondo";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa · Black Mesa División Polo Norte",
  description:
    "Envía tu carta navideña desde el Sector C de Black Mesa al Polo Norte y recibe una postal manuscrita firmada por Santa Claus.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${plusJakarta.variable} ${caveat.variable} ${jetbrainsMono.variable}`}
    >
      <body className="relative min-h-screen antialiased">
        <NieveFondo />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
