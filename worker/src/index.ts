import { Worker } from "bullmq";
import { QUEUE_NAMES } from "@yt-converter/shared";
import { createRedisConnection } from "./lib/redis.js";
import { processConversion } from "./processors/convertProcessor.js";
import { processPlaylist } from "./processors/playlistProcessor.js";
import { startFileCleanup } from "./utils/fileCleanup.js";
import "dotenv/config";

const connection = createRedisConnection();

const conversionWorker = new Worker(
  QUEUE_NAMES.CONVERSION,
  processConversion,
  {
    connection,
    concurrency: Number(process.env.MAX_CONCURRENT_JOBS) || 3,
    removeOnComplete: { age: 3600, count: 100 },
    removeOnFail: { age: 86400, count: 200 },
  }
);

const playlistWorker = new Worker(
  QUEUE_NAMES.PLAYLIST,
  processPlaylist,
  {
    connection,
    concurrency: 1,
    removeOnComplete: { age: 3600, count: 50 },
    removeOnFail: { age: 86400, count: 50 },
  }
);

conversionWorker.on("completed", (job) => {
  console.log(`✅ Conversion ${job.id} completed`);
});

conversionWorker.on("failed", (job, err) => {
  console.error(`❌ Conversion ${job?.id} failed:`, err.message);
});

playlistWorker.on("completed", (job) => {
  console.log(`✅ Playlist ${job.id} processed`);
});

playlistWorker.on("failed", (job, err) => {
  console.error(`❌ Playlist ${job?.id} failed:`, err.message);
});

startFileCleanup();

console.log("🚀 Worker started. Waiting for jobs...");

const shutdown = async () => {
  console.log("Shutting down workers...");
  await conversionWorker.close();
  await playlistWorker.close();
  process.exit(0);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
