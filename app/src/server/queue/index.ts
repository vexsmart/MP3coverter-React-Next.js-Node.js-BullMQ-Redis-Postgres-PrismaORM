import { Queue } from "bullmq";
import IORedis from "ioredis";
import type { ConversionJob } from "@yt-converter/shared";
import { QUEUE_NAMES } from "@yt-converter/shared";

const connectionOptions = {
  host: new URL(process.env.REDIS_URL || "redis://localhost:6379").hostname,
  port: parseInt(new URL(process.env.REDIS_URL || "redis://localhost:6379").port || "6379"),
  maxRetriesPerRequest: null,
};

const conversionQueue = new Queue(QUEUE_NAMES.CONVERSION, { connection: connectionOptions });
const playlistQueue = new Queue(QUEUE_NAMES.PLAYLIST, { connection: connectionOptions });

export async function enqueueConversion(job: ConversionJob) {
  return conversionQueue.add(`convert-${job.id}`, job, {
    attempts: 2,
    backoff: { type: "exponential", delay: 5000 },
  });
}

export async function enqueuePlaylist(data: {
  userId: string;
  playlistUrl: string;
  format: ConversionJob["format"];
  quality: ConversionJob["quality"];
  selectedIds?: string[];
}) {
  return playlistQueue.add("process-playlist", data, {
    attempts: 1,
  });
}

export async function getJobProgress(jobId: string) {
  const job = await conversionQueue.getJob(jobId);
  if (!job) return null;
  return {
    progress: job.progress as number,
    state: await job.getState(),
  };
}

export { conversionQueue, playlistQueue };
