"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProgressBar, Button } from "@/shared/components/ui";
import { AudioTrimmer } from "@/features/trimmer/components/AudioTrimmer";
import { useRouter } from "next/navigation";

interface ProgressData {
  status: "queued" | "processing" | "completed" | "failed" | "not_found";
  progress: number;
  format?: string;
  videoTitle?: string;
  thumbnail?: string;
  duration?: number;
  error?: string;
}

export function ConversionStatus({ id }: { id: string }) {
  const router = useRouter();
  const [trimLoading, setTrimLoading] = useState(false);
  const [data, setData] = useState<ProgressData>({
    status: "queued",
    progress: 0,
  });

  useEffect(() => {
    // Connect to Server-Sent Events endpoint
    const evtSource = new EventSource(`/api/convert/${id}/progress`);

    evtSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        setData(parsed);

        // Close connection if terminal state reached
        if (["completed", "failed", "not_found"].includes(parsed.status)) {
          evtSource.close();
        }
      } catch (err) {
        console.error("Failed to parse SSE event", err);
      }
    };

    evtSource.onerror = () => {
      evtSource.close();
      setData((prev) => ({ ...prev, status: "failed", error: "Connection lost" }));
    };

    return () => {
      evtSource.close();
    };
  }, [id]);

  const handleTrim = async (start: number, end: number) => {
    setTrimLoading(true);
    try {
      const res = await fetch(`/api/convert/${id}/trim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trimStart: start, trimEnd: end }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      router.push(`/convert/${data.id}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to start trimming");
      setTrimLoading(false);
    }
  };

  if (data.status === "not_found") {
    return (
      <div className="glass-strong rounded-[var(--radius-xl)] p-8 max-w-lg w-full text-center">
        <h2 className="text-2xl font-bold mb-4 text-error">Conversion Not Found</h2>
        <p className="text-text-secondary mb-6">This conversion may have expired or was deleted.</p>
        <Link href="/">
          <Button variant="secondary">Go Back Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="glass-strong rounded-[var(--radius-xl)] p-6 md:p-8 max-w-lg w-full shadow-2xl animate-fade-in relative overflow-hidden">
      {/* Dynamic glow effect based on status */}
      <div 
        className={`absolute inset-0 opacity-10 blur-3xl -z-10 transition-colors duration-1000 ${
          data.status === "processing" ? "bg-accent" : 
          data.status === "completed" ? "bg-success" : 
          data.status === "failed" ? "bg-error" : "bg-text-muted"
        }`} 
      />

      <div className="text-center mb-8">
        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          {data.status === "queued" && "Waiting in Queue..."}
          {data.status === "processing" && "Processing Video..."}
          {data.status === "completed" && "Download Ready!"}
          {data.status === "failed" && "Conversion Failed"}
        </h2>
        {data.videoTitle ? (
          <p className="text-text-secondary truncate px-4" title={data.videoTitle}>
            {data.videoTitle}
          </p>
        ) : (
          <div className="h-5 w-48 skeleton mx-auto mt-1" />
        )}
      </div>

      {data.thumbnail && (
        <div className="aspect-video w-full rounded-[var(--radius-md)] overflow-hidden mb-8 relative border border-border/50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={data.thumbnail} 
            alt="Video thumbnail" 
            className={`w-full h-full object-cover transition-all duration-700 ${
              data.status === "processing" ? "scale-105" : ""
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>
      )}

      {data.status !== "failed" && data.status !== "completed" && (
        <div className="space-y-4 mb-4">
          <ProgressBar 
            value={data.progress} 
            label={data.status === "queued" ? "Waiting..." : "Converting..."} 
            size="lg"
            animated={data.status === "processing"}
          />
        </div>
      )}

      {data.status === "failed" && (
        <div className="bg-error/10 border border-error/20 rounded-[var(--radius-md)] p-4 mb-6">
          <p className="text-error text-sm font-medium">{data.error || "An unknown error occurred"}</p>
        </div>
      )}

      <div className="mt-8 flex flex-col sm:flex-row gap-3">
        {data.status === "completed" ? (
          <>
            <a href={`/api/convert/${id}/download`} download className="flex-1">
              <Button variant="primary" size="lg" className="w-full text-base">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Download File
              </Button>
            </a>
            <Link href="/" className="flex-1">
              <Button variant="secondary" size="lg" className="w-full text-base">
                Convert Another
              </Button>
            </Link>
          </>
        ) : data.status === "failed" ? (
          <Link href="/" className="w-full">
            <Button variant="primary" size="lg" className="w-full">Try Again</Button>
          </Link>
        ) : (
          <Link href="/history" className="w-full">
            <Button variant="secondary" size="lg" className="w-full text-base">
              Run in Background
            </Button>
          </Link>
        )}
      </div>

      {data.status === "completed" && data.format === "mp3" && (
        <AudioTrimmer
          url={`/api/convert/${id}/download`}
          duration={data.duration || 0}
          onTrim={handleTrim}
          loading={trimLoading}
        />
      )}
    </div>
  );
}
