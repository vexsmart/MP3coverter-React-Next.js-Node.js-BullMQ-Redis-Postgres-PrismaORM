import { Job, Queue } from "bullmq";
import { QUEUE_NAMES, MAX_PLAYLIST_ITEMS } from "@yt-converter/shared";
import type { ConversionJob } from "@yt-converter/shared";
import { getPlaylistItems } from "../services/ytdlp.js";
import { createRedisConnection } from "../lib/redis.js";
import prisma from "../lib/prisma.js";
import { randomUUID } from "crypto";

interface PlaylistJobData {
  userId: string;
  playlistUrl: string;
  format: ConversionJob["format"];
  quality: ConversionJob["quality"];
  selectedIds?: string[];
}

const conversionQueue = new Queue(QUEUE_NAMES.CONVERSION, {
  connection: createRedisConnection(),
});

export async function processPlaylist(job: Job<PlaylistJobData>) {
  const { userId, playlistUrl, format, quality, selectedIds } = job.data;
  const playlistId = randomUUID();

  // Extract playlist items
  await job.updateProgress(10);
  let items = await getPlaylistItems(playlistUrl);

  // Filter by selection if provided
  if (selectedIds?.length) {
    items = items.filter((item) => selectedIds.includes(item.id));
  }

  // Limit items
  items = items.slice(0, MAX_PLAYLIST_ITEMS);
  await job.updateProgress(30);

  // Create conversion records and enqueue each
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const conversionId = randomUUID();

    await prisma.conversion.create({
      data: {
        id: conversionId,
        userId,
        videoUrl: item.url,
        videoTitle: item.title,
        thumbnail: item.thumbnail,
        duration: item.duration,
        format,
        quality,
        status: "queued",
        playlistId,
      },
    });

    await conversionQueue.add(
      `convert-${conversionId}`,
      {
        id: conversionId,
        userId,
        videoUrl: item.url,
        format,
        quality,
      } satisfies ConversionJob
    );

    const progress = Math.round(30 + ((i + 1) / items.length) * 70);
    await job.updateProgress(progress);
  }

  return { playlistId, itemCount: items.length };
}
