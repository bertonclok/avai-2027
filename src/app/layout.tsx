import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Avaí 2027 — Central da Temporada",
  description:
    "Painel diário completo do Avaí Futebol Clube na temporada 2027: prováveis titulares, simulador de escalação FIFA, stats completas, mercado, partidas e sentimento da torcida.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B5ED7",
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
      <body className="f12-stage min-h-screen text-[#EDF2F7] antialiased">
        {children}
      </body>
    </html>
  );
}
