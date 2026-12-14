import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/site-chrome";
import { Toaster } from "@/components/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Display face for headlines: chunky, grocer-stall energy (street-food
// vernacular) without the cream/serif/terracotta default look.
const displayFont = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "PizzaHub — Pizza Ordering & Delivery Platform",
  description:
    "Order hot, fresh pizza from local pizzerias. Browse approved sellers, order in seconds, delivered to your door.",
};

// Applies the persisted theme (or the system preference) before React
// hydrates, so a dark-mode user doesn't see a white flash. ThemeToggle
// in components/theme-toggle.tsx flips the same class + storage key.
const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("aidcircle:theme");
    var dark = stored
      ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${displayFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Runs before hydration so a dark-mode user never sees a white
            flash. ThemeToggle in components/theme-toggle.tsx flips the
            same class + storage key. */}
        <Script id="theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
         <Toaster><SiteChrome>{children}</SiteChrome></Toaster>
        </body>
    </html>
  );
}
