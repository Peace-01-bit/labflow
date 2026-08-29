import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LabFlow | Laboratory Operations Intelligence",
  description:
    "Laboratory operations and analytics dashboard for hospital and diagnostic laboratories.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
