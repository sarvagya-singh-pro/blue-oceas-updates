import type { Metadata } from "next";
import { ClerkProvider } from '@clerk/nextjs';
import { Providers } from "@/components/providers";
import { Inter, Fraunces, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

// Optimized font loading with Next.js font optimization
const inter = Inter({ 
  subsets: ["latin"], 
  display: "swap",
  variable: "--font-inter",
});

const fraunces = Fraunces({ 
  subsets: ["latin"], 
  display: "swap",
  variable: "--font-fraunces",
});

const ibmPlexMono = IBM_Plex_Mono({ 
  weight: ["400", "500", "600"],
  subsets: ["latin"], 
  display: "swap",
  variable: "--font-ibm-plex-mono",
});

export const metadata: Metadata = {
  title: "Blue Ocean — Strategic Intelligence Platform",
  description: "AI-powered competitive intelligence for founders",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${inter.variable} ${fraunces.variable} ${ibmPlexMono.variable}`}>
        <body className={`font-sans antialiased bg-ink-50 text-ink-800 ${inter.className}`}>
          <Providers>{children}</Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
