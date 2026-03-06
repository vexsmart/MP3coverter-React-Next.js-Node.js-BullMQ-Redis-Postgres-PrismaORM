"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/shared/components/ui";
import type { JobStatus, OutputFormat, Quality } from "@yt-converter/shared";

interface ConversionRecord {
  id: string;
  videoTitle: string | null;
  videoUrl: string;
  format: OutputFormat;
  quality: Quality;
  status: JobStatus;
  createdAt: string;
  fileSize: number | null;
}

export function HistoryList() {
  const [conversions, setConversions] = useState<ConversionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/history")
      .then((res) => res.json())
      .then((data) => {
        setConversions(data.conversions || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 skeleton w-full rounded-[var(--radius-md)]" />
        ))}
      </div>
    );
  }

  if (conversions.length === 0) {
    return (
      <div className="p-12 text-center flex flex-col items-center">
        <div className="w-16 h-16 rounded-full bg-bg-card flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <path d="M16 13H8" />
            <path d="M16 17H8" />
            <path d="M10 9H8" />
          </svg>
        </div>
        <h3 className="text-xl font-medium mb-2">No conversions yet</h3>
        <p className="text-text-secondary mb-6">
          You haven&apos;t converted any videos yet.
        </p>
        <Link href="/">
          <Button>Start Converting</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border/50">
      {conversions.map((conv) => (
        <div
          key={conv.id}
          className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-bg-card-hover/50 transition-colors"
        >
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-text-primary truncate mb-1">
              {conv.videoTitle || conv.videoUrl}
            </h4>
            <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted">
              <span className="uppercase font-mono bg-bg-card px-2 py-0.5 rounded border border-border">
                {conv.format} • {conv.quality}
              </span>
              <span>
                {new Date(conv.createdAt).toLocaleDateString([], {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <StatusBadge status={conv.status} />
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {conv.status === "completed" ? (
              <a href={`/api/convert/${conv.id}/download`} download>
                <Button size="sm" variant="secondary" className="w-full sm:w-auto">
                  Download
                </Button>
              </a>
            ) : (
              <Link href={`/convert/${conv.id}`} className="w-full sm:w-auto">
                <Button size="sm" variant="ghost" className="w-full">
                  View Status
                </Button>
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: JobStatus }) {
  const styles = {
    queued: "text-text-secondary border-text-secondary/30",
    processing: "text-accent border-accent/30",
    completed: "text-success border-success/30",
    failed: "text-error border-error/30",
  };

  return (
    <span className={`px-2 py-0.5 rounded-full border text-[10px] uppercase font-bold tracking-wider ${styles[status]}`}>
      {status}
    </span>
  );
}
