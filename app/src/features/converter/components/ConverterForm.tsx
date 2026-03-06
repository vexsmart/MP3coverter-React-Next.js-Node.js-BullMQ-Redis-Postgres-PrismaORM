"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Button, Select } from "@/shared/components/ui";
import { YOUTUBE_URL_REGEX, AUDIO_QUALITIES, VIDEO_QUALITIES, type OutputFormat, type Quality } from "@yt-converter/shared";

export function ConverterForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [format, setFormat] = useState<OutputFormat>("mp3");
  const [quality, setQuality] = useState<Quality>("320");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!url.match(YOUTUBE_URL_REGEX)) {
      setError("Please enter a valid YouTube URL");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, format, quality }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to start conversion");
      }

      if (data.type === "playlist") {
        router.push(`/history?playlist=${data.jobId}`);
      } else {
        router.push(`/convert/${data.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  };

  const audioOptions = Object.entries(AUDIO_QUALITIES).map(([val, { label }]) => ({
    value: val,
    label,
  }));

  const videoOptions = Object.entries(VIDEO_QUALITIES).map(([val, { label }]) => ({
    value: val,
    label,
  }));

  return (
    <div className="glass-strong rounded-[var(--radius-xl)] p-6 md:p-8 max-w-2xl mx-auto w-full animate-fade-in shadow-2xl shadow-black/50">
      <div className="text-center mb-8">
        <h1 className="text-[clamp(1.875rem,5vw,2.25rem)] font-bold mb-3 tracking-tight bg-gradient-to-br from-white to-text-muted bg-clip-text text-transparent drop-shadow-sm">
          YouTube to MP3 / MP4
        </h1>
        <p className="text-[clamp(1rem,3vw,1.125rem)] text-text-secondary">
          Paste a video or playlist URL to start converting
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          id="youtube-url"
          name="url"
          label="YouTube URL"
          placeholder="https://www.youtube.com/watch?v=..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          error={error}
          disabled={loading}
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
            </svg>
          }
          className="h-14 text-base"
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            id="format-select"
            name="format"
            label="Format"
            value={format}
            onChange={(e) => {
              const newFormat = e.target.value as OutputFormat;
              setFormat(newFormat);
              setQuality(newFormat === "mp3" ? "320" : "1080p");
            }}
            options={[
              { value: "mp3", label: "Audio (MP3)" },
              { value: "mp4", label: "Video (MP4)" },
            ]}
            disabled={loading}
          />
          <Select
            id="quality-select"
            name="quality"
            label="Quality"
            value={quality}
            onChange={(e) => setQuality(e.target.value as Quality)}
            options={format === "mp3" ? audioOptions : videoOptions}
            disabled={loading}
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full h-14 text-lg mt-4"
          loading={loading}
        >
          {loading ? "Starting Conversion..." : "Convert Now"}
        </Button>

        <div className="flex items-center justify-center gap-6 mt-6 pt-6 border-t border-border/50 text-xs font-medium text-text-muted">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            SSL Secure Connection
          </div>
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            100% Free & Safe
          </div>
        </div>
      </form>
    </div>
  );
}
