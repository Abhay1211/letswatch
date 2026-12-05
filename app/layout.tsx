import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { RegionProvider } from "@/components/RegionProvider";
import ShaderBackground from "@/components/ShaderBackground";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LetsWatch",
  description: "Find streaming sites for movies, shows, anime and more.",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("theme")||localStorage.getItem("letswatch-theme");if(t==="purple")t="purple-dark";var v={"purple-dark":1,"midnight":1,"crimson":1,"synthwave":1,"terminal":1};document.documentElement.dataset.theme=v[t]?t:"purple-dark";}catch(e){document.documentElement.dataset.theme="purple-dark";}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <RegionProvider>
            <ShaderBackground />
            <div className="page-shell">{children}</div>
          </RegionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
