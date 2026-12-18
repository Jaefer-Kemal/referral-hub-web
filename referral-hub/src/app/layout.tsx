import type { Metadata } from "next";
import { Schibsted_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { Toaster } from "@/components/ui/sonner";
import { DemoReadOnlyGuard } from "@/components/providers/DemoReadOnlyGuard";

// Same typeface as the portfolio. The variable sits on <html>, so Tailwind's font-sans can read it.
const sans = Schibsted_Grotesk({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hospital Referral Hub",
  description:
    "Patient referrals between hospitals, with every step on record. A university capstone project by Jaefer Kemal and team.",
};

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${geistMono.variable}`}>
      <body className="font-sans antialiased">
        {DEMO_MODE && (
          <div role="note" className="bg-amber-100 text-amber-950 text-sm text-center px-4 py-2 border-b border-amber-300">
            Read-only demo with fictional patients. You can look at everything; changes are turned off.
          </div>
        )}
        <StoreProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </StoreProvider>
        <Toaster />
        {DEMO_MODE && <DemoReadOnlyGuard />}
      </body>
    </html>
  );
}
