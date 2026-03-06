import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/shared/components/Providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "YTConvert — YouTube to MP3/MP4 Converter",
  description: "Convert YouTube videos to MP3 audio or MP4 video. High quality, fast, and free. Supports playlists, audio trimming, and batch downloads.",
  keywords: ["youtube", "mp3", "converter", "download", "audio", "video", "youtube to mp3", "youtube downlader"],
  openGraph: {
    title: "YTConvert — High Quality YouTube Converter",
    description: "Convert YouTube videos to MP3 audio or MP4 video. Fast, free, and supports playlists.",
    type: "website",
    url: "https://ytconvert.app",
    siteName: "YTConvert",
  },
  twitter: {
    card: "summary_large_image",
    title: "YTConvert — High Quality YouTube Converter",
    description: "Convert YouTube videos to MP3 audio or MP4 video. Fast, free, and supports playlists.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <title>YTConvert — YouTube to MP3/MP4 Converter</title>
        <meta name="description" content="Convert YouTube videos to MP3 audio or MP4 video. High quality, fast, and free. Supports playlists, audio trimming, and batch downloads." />
        <meta property="og:title" content="YTConvert — High Quality YouTube Converter" />
        <meta property="og:description" content="Convert YouTube videos to MP3 audio or MP4 video. Fast, free, and supports playlists." />
      </head>
      <body className="bg-gradient-mesh min-h-dvh text-text-primary leading-[1.5]">
        <div className="max-w-prose mx-auto w-full md:max-w-none">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
