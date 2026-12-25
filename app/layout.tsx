import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AidMatch — Donations that reach the right needs",
  description: "A community welfare donation matching platform.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
