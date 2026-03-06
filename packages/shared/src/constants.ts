export const QUEUE_NAMES = {
  CONVERSION: "conversion",
  PLAYLIST: "playlist",
} as const;

export const AUDIO_QUALITIES: Record<string, { label: string; bitrate: string }> = {
  "128": { label: "128 kbps (Standard)", bitrate: "128k" },
  "192": { label: "192 kbps (High)", bitrate: "192k" },
  "320": { label: "320 kbps (Maximum)", bitrate: "320k" },
};

export const VIDEO_QUALITIES: Record<string, { label: string; format: string }> = {
  "360p": { label: "360p (Low)", format: "bestvideo[height<=360]+bestaudio/best[height<=360]" },
  "720p": { label: "720p (HD)", format: "bestvideo[height<=720]+bestaudio/best[height<=720]" },
  "1080p": { label: "1080p (Full HD)", format: "bestvideo[height<=1080]+bestaudio/best[height<=1080]" },
};

export const SUPPORTED_FORMATS = {
  audio: ["mp3"] as const,
  video: ["mp4"] as const,
};

export const MAX_FILE_SIZE_MB = 500;
export const FILE_EXPIRY_HOURS = 24;
export const MAX_PLAYLIST_ITEMS = 50;
export const MAX_CONCURRENT_JOBS = 3;

export const YOUTUBE_URL_REGEX =
  /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|playlist\?list=|shorts\/)|youtu\.be\/).+$/;
