import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AVAÍ stats",
  description:
    "Painel diário completo do Avaí Futebol Clube na temporada 2027: elenco, Squad Hub, estatísticas, transferências, Nivaldinho Simulator e pulso da torcida.",
  manifest: "/manifest.json",
  icons: {
    icon: "/crests/avai.png",
    apple: "/crests/avai.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#090B0E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="rn-stage min-h-screen text-[#F4F6F9] antialiased selection:bg-[#0B5ED7] selection:text-white">
        {children}
      </body>
    </html>
  );
}
