import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import type { ReactNode } from "react";
import { AosInit } from "@/components/aos-init";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins-face",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Sustainable Agriculture Foundation",
    template: "%s - Sustainable Agriculture Foundation",
  },
  description:
    "The Sustainable Agriculture Foundation (SAF), formerly the Syngenta Foundation for Sustainable Agriculture, builds on a 45-year legacy as a Swiss-based not-for-profit delivering demand-led innovations in agriculture.",
  openGraph: {
    title: "Sustainable Agriculture Foundation",
    description: "Our 45-year legacy as a Swiss-based Foundation.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('aos-ready')",
          }}
        />
        <noscript>
          <style>{"[data-aos]{opacity:1!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body className="relative font-poppins antialiased">
        {children}
        <AosInit />
      </body>
    </html>
  );
}
