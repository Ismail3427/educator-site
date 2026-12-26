import type { Metadata, Viewport } from "next";
import { Fraunces, Geist_Mono, Instrument_Sans } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import SiteHeader from "../components/site-header";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Educator — AI study companion for students",
    template: "%s · Educator",
  },
  description:
    "A free AI tutor for students. Get step-by-step homework help, turn tough topics into study guides, flashcards, and practice quizzes, and walk into test day ready.",
  applicationName: "Educator",
};

export const viewport: Viewport = {
  themeColor: "#faf7f0",
  width: "device-width",
  initialScale: 1,
};

const clerkProxyUrl =
  process.env.NEXT_PUBLIC_CLERK_PROXY_URL ||
  (process.env.VERCEL_ENV === "production"
    ? "https://educatorhackathon.vercel.app/__clerk/"
    : undefined);

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider proxyUrl={clerkProxyUrl}>
      <html
        lang="en"
        className={`${instrumentSans.variable} ${fraunces.variable} ${geistMono.variable} bg-background`}
      >
        <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
          <div className="flex min-h-dvh flex-col">
            <SiteHeader />
            {children}
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}
