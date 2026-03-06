export type AudioFormat = "mp3";
export type VideoFormat = "mp4";
export type OutputFormat = AudioFormat | VideoFormat;

export type AudioQuality = "128" | "192" | "320";
export type VideoQuality = "360p" | "720p" | "1080p";
export type Quality = AudioQuality | VideoQuality;

export type JobStatus =
  | "queued"
  | "processing"
  | "completed"
  | "failed";

export interface ConversionJob {
  id: string;
  userId: string;
  videoUrl: string;
  format: OutputFormat;
  quality: Quality;
  trimStart?: number;
  trimEnd?: number;
  playlistId?: string;
}

export interface JobProgress {
  jobId: string;
  status: JobStatus;
  progress: number;
  videoTitle?: string;
  thumbnail?: string;
  duration?: number;
  error?: string;
}

export interface PlaylistItem {
  id: string;
  url: string;
  title: string;
  duration?: number;
  thumbnail?: string;
}

export interface ConversionResult {
  id: string;
  videoTitle: string;
  thumbnail?: string;
  duration: number;
  filePath: string;
  fileSize: number;
  format: OutputFormat;
  quality: Quality;
}
