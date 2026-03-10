import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Mike's Daily Digest",
  description: "A curated daily news digest with balanced perspectives",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased" style={{ backgroundColor: '#FAFAF7' }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
