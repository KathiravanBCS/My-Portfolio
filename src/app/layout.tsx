import "./globals.css";
import localFont from "next/font/local";
import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { RouteGuard } from "@/components/layout/RouteGuard";
import { Providers } from "@/components/layout/Providers";
import { DeferredWidgets } from "@/components/layout/DeferredWidgets";
import { JsonLdSchema } from "@/components/JsonLdSchema";
import { baseURL, home } from "@/config";

const geistSans = localFont({
  src: "./fonts/geist-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-geist-sans",
});

const geistMono = localFont({
  src: "./fonts/geist-mono-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-geist-mono",
});

const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
  // Only used when the visitor picks this font in the switcher.
  preload: false,
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  display: "swap",
  variable: "--font-jetbrains",
  // Only used when the visitor picks this font in the switcher.
  preload: false,
});

export const metadata: Metadata = {
  title: home.title,
  description: home.description,
  keywords: [
    "full-stack developer",
    "React developer",
    "Next.js developer",
    "TypeScript",
    "Node.js",
    "NestJS",
    "web development",
    "AI integration",
    "software engineer",
    "portfolio",
    "Chennai",
    "Tamil Nadu",
  ],
  authors: [{ name: "Kathiravan V", url: baseURL }],
  creator: "Kathiravan V",
  publisher: "Kathiravan V",
  metadataBase: new URL(baseURL),
  alternates: {
    canonical: baseURL,
  },
  openGraph: {
    title: home.title,
    description: home.description,
    url: baseURL,
    images: [{
      url: `${baseURL}${home.image}`,
      width: 1200,
      height: 630,
      alt: "Kathiravan V - Full-Stack Developer",
    }],
    type: "website",
    locale: "en_IN",
    siteName: "Kathiravan V - Full-Stack Developer",
  },
  twitter: {
    card: "summary_large_image",
    title: home.title,
    description: home.description,
    images: [`${baseURL}${home.image}`],
    creator: "@Kathiravan27117",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <JsonLdSchema />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} ${jetbrainsMono.variable} font-sans min-h-screen flex flex-col antialiased`}
      >
        <Providers>
          <Header />
          <main className="flex-1 w-full max-w-content mx-auto px-4 sm:px-6">
            <RouteGuard>{children}</RouteGuard>
          </main>
          <Footer />
          <DeferredWidgets />
        </Providers>
      </body>
    </html>
  );
}
