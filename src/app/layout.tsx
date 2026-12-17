import type { Metadata } from "next";
import { Geist, Merriweather } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const merriweather = Merriweather({
  variable: "--font-merriweather",
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ProfeLit 4.º — Tutor de Literatura",
  description:
    "Tutor socrático de Literatura para 4.º año de liceo en Uruguay.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${merriweather.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-stone-100 text-stone-900 font-sans">
        {children}
      </body>
    </html>
  );
}
