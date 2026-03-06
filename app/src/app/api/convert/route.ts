import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/server/auth";
import prisma from "@/server/db";
import { enqueueConversion, enqueuePlaylist } from "@/server/queue";
import { YOUTUBE_URL_REGEX } from "@yt-converter/shared";
import { randomUUID } from "crypto";

const convertSchema = z.object({
  url: z.string().regex(YOUTUBE_URL_REGEX, "Invalid YouTube URL"),
  format: z.enum(["mp3", "mp4"]),
  quality: z.enum(["128", "192", "320", "360p", "720p", "1080p"]),
  trimStart: z.number().min(0).optional(),
  trimEnd: z.number().min(0).optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = convertSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { url, format, quality, trimStart, trimEnd } = parsed.data;

    // Check if it's a playlist URL
    const isPlaylist = url.includes("playlist?list=");

    if (isPlaylist) {
      const job = await enqueuePlaylist({
        userId: session.user.id,
        playlistUrl: url,
        format,
        quality,
      });

      return NextResponse.json({
        type: "playlist",
        jobId: job.id,
        message: "Playlist processing started",
      });
    }

    // Single video conversion
    const conversionId = randomUUID();

    await prisma.conversion.create({
      data: {
        id: conversionId,
        userId: session.user.id,
        videoUrl: url,
        format,
        quality,
        status: "queued",
        trimStart,
        trimEnd,
      },
    });

    await enqueueConversion({
      id: conversionId,
      userId: session.user.id,
      videoUrl: url,
      format,
      quality,
      trimStart,
      trimEnd,
    });

    return NextResponse.json({
      type: "single",
      id: conversionId,
      status: "queued",
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversions = await prisma.conversion.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(conversions);
}
