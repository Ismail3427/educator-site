import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SiteHeader from "../components/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Educator — Your personal learning space",
  description: "Ask questions, explore new ideas, and make your next study session count with Educator.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full bg-background antialiased`}
    >
      <body className="min-h-full bg-gradient-to-b from-[#f8fbfc] via-background to-[#edf3f4] font-sans text-foreground">
        <div className="relative isolate flex min-h-screen flex-col px-[clamp(22px,6.8vw,104px)]">
          <SiteHeader />
          {children}
        </div>
      </body>
    </html>
  );
}
