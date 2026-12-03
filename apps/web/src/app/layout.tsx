import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SentinelX | CYBERNEXUS",
  description: "CYBERNEXUS SentinelX security operations workspace. Demo interface with sample data only.",
  icons: { icon: "/cybernexus-favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
