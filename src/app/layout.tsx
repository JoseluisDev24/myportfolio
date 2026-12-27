import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { Schibsted_Grotesk } from "next/font/google";
import SceneLoader from "@/components/scene/SceneLoader";
import { siteName, siteUrl } from "@/lib/seo";

const text = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});

// El título, la descripción y la imagen los define cada página con `createMetadata`.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteName,
  authors: [{ name: "José Rosano", url: siteUrl }],
  creator: "José Rosano",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const headersList = await headers();
  const lang = headersList.get("x-locale") === "es" ? "es" : "en";

  return (
    <html
      lang={lang}
      className={text.variable}
    >
      <body className="relative min-h-dvh bg-ground text-ink antialiased overflow-x-hidden">
        <SceneLoader />

        <div id="content" className="relative z-10 w-full">
          {children}
        </div>
      </body>
    </html>
  );
}
