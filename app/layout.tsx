import type { Metadata } from "next";
import "./globals.css";
import QueryProvider from "@/providers/QueryProvider";
import ServerOfflineBanner from "@/components/common/ServerOfflineBanner";

export const metadata: Metadata = {
  title: "Shopora | Online store",
  description:
    "Browse products, manage your cart, and track your orders with Shopora.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-radius="soft" data-buttons="arrow">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {/* Shopora product shell: nav-split, footer-dark, close-type, brand-band, arrow buttons, dots mark. */}
        <ServerOfflineBanner />
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
