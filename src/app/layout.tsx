import type { Metadata } from "next";
import { Anton, Archivo_Black, Bodoni_Moda, Geist, Geist_Mono } from "next/font/google";
import { PointerFx } from "@/components/site/pointer-fx";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** High-contrast display serif — normal + italic for editorial headlines. */
const displaySerif = Bodoni_Moda({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

/** Ultra-condensed Impact-style display — About cover (matches reference). */
const displayCondensed = Anton({
  variable: "--font-display-condensed",
  subsets: ["latin"],
  weight: "400",
});

/** Heavy grotesk for the Projects opener (loud, poster-style type). */
const displayHeavy = Archivo_Black({
  variable: "--font-display-heavy",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "Shagun Pareek",
    template: "%s",
  },
  description:
    "Portfolio of Shagun Pareek — full-stack developer building thoughtful digital products.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${displaySerif.variable} ${displayCondensed.variable} ${displayHeavy.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <PointerFx />
      </body>
    </html>
  );
}
