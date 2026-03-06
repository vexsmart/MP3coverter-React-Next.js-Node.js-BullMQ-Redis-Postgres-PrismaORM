import { Job } from "bullmq";
import { join } from "path";
import { stat } from "fs/promises";
import type { ConversionJob, AudioQuality } from "@yt-converter/shared";
import { VIDEO_QUALITIES } from "@yt-converter/shared";
import { getVideoInfo, downloadAudio, downloadVideo } from "../services/ytdlp.js";
import { encodeToMp3, getBitrateForQuality } from "../services/ffmpeg.js";
import prisma from "../lib/prisma.js";

const STORAGE_PATH = process.env.STORAGE_PATH || "/app/storage";

export async function processConversion(job: Job<ConversionJob>) {
  const { id, userId, videoUrl, format, quality, trimStart, trimEnd } = job.data;

  try {
    await updateStatus(id, "processing", 0);

    // Step 1: Get video info (0-10%)
    await job.updateProgress(5);
    const info = await getVideoInfo(videoUrl);
    await prisma.conversion.update({
      where: { id },
      data: {
        videoTitle: info.title,
        thumbnail: info.thumbnail,
        duration: info.duration,
      },
    });
    await job.updateProgress(10);

    if (format === "mp3") {
      // Step 2: Download audio as WAV (10-60%)
      const rawPath = join(STORAGE_PATH, `${id}.wav`);
      await downloadAudio(videoUrl, rawPath, (prog) => {
        const percent = Math.round(10 + prog.percent * 0.5);
        job.updateProgress(percent);
      });
      await job.updateProgress(60);

      // Step 3: Encode to MP3 (60-95%)
      const outputPath = join(STORAGE_PATH, `${id}.mp3`);
      await encodeToMp3({
        inputPath: rawPath,
        outputPath,
        bitrate: getBitrateForQuality(quality as AudioQuality),
        trimStart,
        trimEnd,
        totalDuration: info.duration,
        onProgress: (percent) => {
          const progressValue = Math.round(60 + percent * 0.35);
          job.updateProgress(progressValue);
        },
      });

      // Clean up WAV
      const { unlink } = await import("fs/promises");
      await unlink(rawPath).catch(() => {});

      // Get file size
      const fileStats = await stat(outputPath);

      await prisma.conversion.update({
        where: { id },
        data: {
          status: "completed",
          progress: 100,
          filePath: outputPath,
          fileSize: fileStats.size,
          completedAt: new Date(),
        },
      });
    } else {
      // MP4: Download video directly (10-95%)
      const outputPath = join(STORAGE_PATH, `${id}.mp4`);
      const formatSpec = VIDEO_QUALITIES[quality]?.format || "best";

      await downloadVideo(videoUrl, formatSpec, outputPath, (prog) => {
        const percent = Math.round(10 + prog.percent * 0.85);
        job.updateProgress(percent);
      });

      const fileStats = await stat(outputPath);

      await prisma.conversion.update({
        where: { id },
        data: {
          status: "completed",
          progress: 100,
          filePath: outputPath,
          fileSize: fileStats.size,
          completedAt: new Date(),
        },
      });
    }

    await job.updateProgress(100);
    return { success: true, conversionId: id };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    await prisma.conversion.update({
      where: { id },
      data: {
        status: "failed",
        error: message.slice(0, 500),
      },
    });
    throw error;
  }
}

async function updateStatus(id: string, status: string, progress: number) {
  await prisma.conversion.update({
    where: { id },
    data: { status, progress },
  });
}
