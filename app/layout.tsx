import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Galada,
  Instrument_Serif,
  Noto_Serif_Bengali,
} from "next/font/google";
import "./globals.css";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const sans = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
});

const bn = Noto_Serif_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bn",
});

const bnScript = Galada({
  subsets: ["bengali", "latin"],
  weight: "400",
  variable: "--font-bn-script",
});

export const metadata: Metadata = {
  title: "GDGC MSIT — Google Developer Group on Campus",
  description:
    "A student community at Meghnad Saha Institute of Technology, Kolkata where curiosity turns into shipped projects, hackathon wins and lifelong friends.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

interface RootLayoutProps {
  children: ReactNode;
}

const THEME_INIT_SCRIPT =
  "document.documentElement.classList.add('js');try{var t=localStorage.getItem('gdgc-theme');document.documentElement.dataset.theme=(t==='dark'||t==='light')?t:'light';}catch(e){document.documentElement.dataset.theme='light';}";

export default function RootLayout({ children }: RootLayoutProps)
 {
    return (
        <html
            lang="en"
            data-theme="light"
            suppressHydrationWarning
            className={`${serif.variable} ${sans.variable} ${bn.variable} ${bnScript.variable}`}
        >
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: THEME_INIT_SCRIPT,
                    }}
                />
            </head>
            <body>{children}</body>
        </html>
    );
 }
