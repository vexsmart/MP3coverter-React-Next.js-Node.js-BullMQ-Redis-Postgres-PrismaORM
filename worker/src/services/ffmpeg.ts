import { spawn } from "child_process";
import type { AudioQuality } from "@yt-converter/shared";

interface FfmpegOptions {
  inputPath: string;
  outputPath: string;
  bitrate?: string;
  trimStart?: number;
  trimEnd?: number;
  onProgress?: (percent: number) => void;
  totalDuration?: number;
}

function parseFfmpegTime(time: string): number {
  const parts = time.split(":");
  if (parts.length !== 3) return 0;
  return (
    parseFloat(parts[0]) * 3600 +
    parseFloat(parts[1]) * 60 +
    parseFloat(parts[2])
  );
}

export async function encodeToMp3(options: FfmpegOptions): Promise<void> {
  const { inputPath, outputPath, bitrate = "192k", trimStart, trimEnd, onProgress, totalDuration } = options;

  return new Promise((resolve, reject) => {
    const args: string[] = ["-y"];

    if (trimStart !== undefined) args.push("-ss", String(trimStart));
    if (trimEnd !== undefined) args.push("-to", String(trimEnd));

    args.push("-i", inputPath);
    args.push("-codec:a", "libmp3lame");
    args.push("-b:a", bitrate);
    args.push("-q:a", "0");
    args.push(outputPath);

    const proc = spawn("ffmpeg", args);
    let stderr = "";

    proc.stderr.on("data", (data) => {
      stderr += data.toString();
      const timeMatch = data.toString().match(/time=(\d{2}:\d{2}:\d{2}\.\d{2})/);
      if (timeMatch && onProgress && totalDuration) {
        const currentTime = parseFfmpegTime(timeMatch[1]);
        const effectiveDuration = (trimEnd || totalDuration) - (trimStart || 0);
        const percent = Math.min(100, Math.round((currentTime / effectiveDuration) * 100));
        onProgress(percent);
      }
    });

    proc.on("close", (code) => {
      if (code !== 0) return reject(new Error(`ffmpeg encode failed: ${stderr.slice(-500)}`));
      resolve();
    });
  });
}

export async function trimAudio(options: FfmpegOptions): Promise<void> {
  const { inputPath, outputPath, trimStart, trimEnd, onProgress, totalDuration } = options;

  return new Promise((resolve, reject) => {
    const args: string[] = ["-y"];

    if (trimStart !== undefined) args.push("-ss", String(trimStart));
    if (trimEnd !== undefined) args.push("-to", String(trimEnd));

    args.push("-i", inputPath);
    args.push("-acodec", "copy");
    args.push(outputPath);

    const proc = spawn("ffmpeg", args);
    let stderr = "";

    proc.stderr.on("data", (data) => {
      stderr += data.toString();
      const timeMatch = data.toString().match(/time=(\d{2}:\d{2}:\d{2}\.\d{2})/);
      if (timeMatch && onProgress && totalDuration) {
        const currentTime = parseFfmpegTime(timeMatch[1]);
        const effectiveDuration = (trimEnd || totalDuration) - (trimStart || 0);
        const percent = Math.min(100, Math.round((currentTime / effectiveDuration) * 100));
        onProgress(percent);
      }
    });

    proc.on("close", (code) => {
      if (code !== 0) return reject(new Error(`ffmpeg trim failed: ${stderr.slice(-500)}`));
      resolve();
    });
  });
}

export function getBitrateForQuality(quality: AudioQuality): string {
  const map: Record<AudioQuality, string> = {
    "128": "128k",
    "192": "192k",
    "320": "320k",
  };
  return map[quality] || "192k";
}
