import type { Metadata } from "next";
import { Inter, Syne } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Postuler | Assistant RH",
  description: "Portail de candidature transparent et sans biais.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${inter.variable} ${syne.variable}`} suppressHydrationWarning>
      <body className="antialiased font-sans bg-slate-900 text-slate-50 min-h-screen overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
