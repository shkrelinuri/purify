import type { Metadata } from "next";
import { Amiri, Manrope } from "next/font/google";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { BottomTabs } from "@/components/bottom-tabs";
import { QuranAudioPlayerProvider } from "@/components/quran-audio-player";
import { SettingsButton } from "@/components/settings-button";
import { StorageNotice } from "@/components/storage-notice";
import { QuranSyncManager } from "@/components/quran-sync-manager";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Purity",
  description: "Purify your heart, one step a day.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/purity-logo.svg",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${amiri.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ServiceWorkerRegister />
        <QuranSyncManager />
        <QuranAudioPlayerProvider>
          <div className="app-shell">
            <header className="app-header">
              <div className="brand" aria-label="Purity">
                <svg
                  className="brand-mark"
                  width={34}
                  height={34}
                  viewBox="0 0 44 44"
                  role="img"
                  aria-label="Purity logo"
                >
                  <path
                    d="M22 3C15 12 8 19 8 27a14 14 0 0 0 28 0c0-8-7-15-14-24Z"
                    fill="currentColor"
                  />
                  <path
                    d="M28 19a8 8 0 1 1-7-12 9 9 0 1 0 7 12Z"
                    fill="#b9832a"
                  />
                </svg>
                <h1>Purity</h1>
              </div>
              <SettingsButton />
            </header>
            {children}
            <StorageNotice />
            <BottomTabs />
          </div>
        </QuranAudioPlayerProvider>
      </body>
    </html>
  );
}
