import cron from "node-cron";
import { readdir, stat, unlink } from "fs/promises";
import { join } from "path";

const STORAGE_PATH = process.env.STORAGE_PATH || "/app/storage";
const EXPIRY_HOURS = Number(process.env.FILE_EXPIRY_HOURS) || 24;

export function startFileCleanup() {
  // Run every hour
  cron.schedule("0 * * * *", async () => {
    try {
      const files = await readdir(STORAGE_PATH).catch(() => []);
      const now = Date.now();
      const maxAge = EXPIRY_HOURS * 60 * 60 * 1000;
      let deleted = 0;

      for (const file of files) {
        const filePath = join(STORAGE_PATH, file);
        const fileStat = await stat(filePath).catch(() => null);
        if (!fileStat) continue;

        if (now - fileStat.mtimeMs > maxAge) {
          await unlink(filePath).catch(() => {});
          deleted++;
        }
      }

      if (deleted > 0) {
        console.log(`🗑️ Cleaned up ${deleted} expired files`);
      }
    } catch (error) {
      console.error("Cleanup error:", error);
    }
  });

  console.log(`📁 File cleanup scheduled (every hour, ${EXPIRY_HOURS}h expiry)`);
}
