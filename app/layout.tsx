import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Weather Dashboard — Shifat Hossain",
  description:
    "Search any city and see the current weather, 7-day forecast and hourly temperatures. Built with Next.js, TypeScript and Tailwind CSS. Data from Open-Meteo.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
