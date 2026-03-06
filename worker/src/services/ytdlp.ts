import { spawn } from "child_process";

interface YtdlpVideoInfo {
  title: string;
  thumbnail: string;
  duration: number;
  id: string;
}

interface YtdlpProgress {
  percent: number;
  speed: string;
  eta: string;
}

export async function getVideoInfo(url: string): Promise<YtdlpVideoInfo> {
  return new Promise((resolve, reject) => {
    const proc = spawn("yt-dlp", [
      "--dump-json",
      "--no-download",
      "--no-playlist",
      url,
    ]);

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => { stdout += data; });
    proc.stderr.on("data", (data) => { stderr += data; });

    proc.on("close", (code) => {
      if (code !== 0) return reject(new Error(`yt-dlp info failed: ${stderr}`));
      try {
        const info = JSON.parse(stdout);
        resolve({
          title: info.title,
          thumbnail: info.thumbnail,
          duration: Math.round(info.duration),
          id: info.id,
        });
      } catch {
        reject(new Error("Failed to parse video info"));
      }
    });
  });
}

export async function downloadAudio(
  url: string,
  outputPath: string,
  onProgress?: (progress: YtdlpProgress) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("yt-dlp", [
      "-x",
      "--audio-format", "wav",
      "--no-playlist",
      "--newline",
      "-o", outputPath,
      url,
    ]);

    let stderr = "";

    proc.stdout.on("data", (data) => {
      const line = data.toString();
      const match = line.match(/\[download\]\s+([\d.]+)%.*at\s+([\d.]+\w+\/s).*ETA\s+([\d:]+)/);
      if (match && onProgress) {
        onProgress({
          percent: parseFloat(match[1]),
          speed: match[2],
          eta: match[3],
        });
      }
    });

    proc.stderr.on("data", (data) => { stderr += data; });

    proc.on("close", (code) => {
      if (code !== 0) return reject(new Error(`yt-dlp download failed: ${stderr}`));
      resolve();
    });
  });
}

export async function downloadVideo(
  url: string,
  formatSpec: string,
  outputPath: string,
  onProgress?: (progress: YtdlpProgress) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("yt-dlp", [
      "-f", formatSpec,
      "--merge-output-format", "mp4",
      "--no-playlist",
      "--newline",
      "-o", outputPath,
      url,
    ]);

    let stderr = "";

    proc.stdout.on("data", (data) => {
      const line = data.toString();
      const match = line.match(/\[download\]\s+([\d.]+)%.*at\s+([\d.]+\w+\/s).*ETA\s+([\d:]+)/);
      if (match && onProgress) {
        onProgress({
          percent: parseFloat(match[1]),
          speed: match[2],
          eta: match[3],
        });
      }
    });

    proc.stderr.on("data", (data) => { stderr += data; });

    proc.on("close", (code) => {
      if (code !== 0) return reject(new Error(`yt-dlp video download failed: ${stderr}`));
      resolve();
    });
  });
}

export async function getPlaylistItems(url: string): Promise<Array<{
  id: string;
  url: string;
  title: string;
  duration: number;
  thumbnail: string;
}>> {
  return new Promise((resolve, reject) => {
    const proc = spawn("yt-dlp", [
      "--flat-playlist",
      "--dump-json",
      "--no-download",
      url,
    ]);

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => { stdout += data; });
    proc.stderr.on("data", (data) => { stderr += data; });

    proc.on("close", (code) => {
      if (code !== 0) return reject(new Error(`yt-dlp playlist failed: ${stderr}`));
      try {
        const items = stdout
          .trim()
          .split("\n")
          .filter(Boolean)
          .map((line) => {
            const item = JSON.parse(line);
            return {
              id: item.id,
              url: `https://www.youtube.com/watch?v=${item.id}`,
              title: item.title || "Unknown",
              duration: Math.round(item.duration || 0),
              thumbnail: item.thumbnails?.[0]?.url || "",
            };
          });
        resolve(items);
      } catch {
        reject(new Error("Failed to parse playlist"));
      }
    });
  });
}
