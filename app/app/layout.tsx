import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lead Lab Demo",
  description: "Portal de captura de leads",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
