import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-heading",
});

export const metadata: Metadata = {
  title: "GPDI Mawar Sharon Dampit | Gereja Pantekosta di Indonesia",
  description:
    "Website resmi GPDI Mawar Sharon Dampit. Informasi ibadah, acara, berita, khotbah, dan galeri kegiatan gereja.",
  keywords: [
    "GPDI",
    "Mawar Sharon",
    "Dampit",
    "Gereja",
    "Pantekosta",
    "Ibadah",
  ],
  openGraph: {
    title: "GPDI Mawar Sharon Dampit",
    description: "Website resmi GPDI Mawar Sharon Dampit",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${outfit.variable}`}>
      <body className="antialiased text-foreground min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}
