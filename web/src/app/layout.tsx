import type { Metadata, Viewport } from "next";
import { Gabarito, Onest } from "next/font/google";
import "./globals.css";

const gabarito = Gabarito({ variable: "--font-gabarito", subsets: ["latin"] });
const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "SplitTable: agree the split before you win",
    template: "%s | SplitTable",
  },
  description:
    "Your hackathon team agrees the rule, votes in secret on who did what, and the prize pays everyone. Nobody can run off with it.",
};

export const viewport: Viewport = { themeColor: "#ffc6d0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${gabarito.variable} ${onest.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
