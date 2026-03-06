"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import WaveSurfer from "wavesurfer.js";
import RegionsPlugin from "wavesurfer.js/dist/plugins/regions.esm.js";
import { Button } from "@/shared/components/ui";
import { Play, Pause, Scissors } from "lucide-react";

interface AudioTrimmerProps {
  url: string;
  duration: number;
  onTrim: (start: number, end: number) => void;
  loading?: boolean;
}

export function AudioTrimmer({ url, duration, onTrim, loading }: AudioTrimmerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer>(null);
  const regionsRef = useRef<RegionsPlugin>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [region, setRegion] = useState({ start: 0, end: duration });

  useEffect(() => {
    if (!containerRef.current) return;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "rgba(112, 192, 190, 0.4)", // Muted accent
      progressColor: "rgba(112, 192, 190, 0.9)", // Strong accent
      cursorColor: "rgba(255, 255, 255, 0.8)",
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      height: 100,
      normalize: true,
      url,
    });

    const regions = ws.registerPlugin(RegionsPlugin.create());

    ws.on("ready", () => {
      setIsReady(true);
      const end = ws.getDuration();
      setRegion({ start: 0, end });
      
      regions.addRegion({
        start: 0,
        end: end,
        color: "rgba(112, 192, 190, 0.2)",
        drag: true,
        resize: true,
      });
    });

    ws.on("play", () => setIsPlaying(true));
    ws.on("pause", () => setIsPlaying(false));

    regions.on("region-updated", (reg) => {
      setRegion({ start: reg.start, end: reg.end });
    });

    regions.on("region-out", () => {
      ws.pause();
    });

    wavesurferRef.current = ws;
    regionsRef.current = regions;

    return () => {
      ws.destroy();
    };
  }, [url]);

  const togglePlay = useCallback(() => {
    if (wavesurferRef.current) {
      if (wavesurferRef.current.isPlaying()) {
        wavesurferRef.current.pause();
      } else {
        // Play only within the selected region
        wavesurferRef.current.play();
        const activeRegion = regionsRef.current?.getRegions()[0];
        if (activeRegion && wavesurferRef.current.getCurrentTime() >= activeRegion.end) {
          wavesurferRef.current.setTime(activeRegion.start);
        }
      }
    }
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="glass-strong rounded-[var(--radius-xl)] p-6 mt-6 animate-fade-in shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Scissors className="w-5 h-5 text-accent" /> Trim Audio
        </h3>
        {isReady && (
          <div className="text-sm font-mono text-text-secondary bg-bg-card px-3 py-1 rounded">
            {formatTime(region.start)} - {formatTime(region.end)}
          </div>
        )}
      </div>

      <div 
        ref={containerRef} 
        className={`w-full bg-bg-card rounded-[var(--radius-md)] border border-border/50 mb-6 overflow-hidden transition-opacity duration-300 ${!isReady ? 'opacity-50' : 'opacity-100'}`}
      />

      <div className="flex items-center justify-between">
        <Button 
          variant="secondary" 
          onClick={togglePlay} 
          disabled={!isReady}
          className="w-12 h-12 p-0 rounded-full"
          aria-label={isPlaying ? "Pause audio" : "Play audio"}
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
        </Button>

        <Button 
          variant="primary" 
          loading={loading}
          disabled={!isReady || (region.start === 0 && region.end === duration)}
          onClick={() => onTrim(Math.round(region.start * 100) / 100, Math.round(region.end * 100) / 100)}
        >
          Save Trimmed Audio
        </Button>
      </div>
    </div>
  );
}
