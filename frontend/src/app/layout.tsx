import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Analytics Platform",
  description: "Predict student performance with confidence intervals.",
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
