import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guia Automático de Shorts",
  description:
    "Aprenda a criar um canal anônimo e 100% automático para vídeos curtos no YouTube e TikTok."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
