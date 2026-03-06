import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/server/auth";
import prisma from "@/server/db";
import { enqueueConversion } from "@/server/queue";
import { randomUUID } from "crypto";

const trimSchema = z.object({
  trimStart: z.number().min(0),
  trimEnd: z.number().min(0),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = trimSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    // Find original conversion
    const original = await prisma.conversion.findFirst({
      where: { id, userId: session.user.id, status: "completed" },
    });

    if (!original) {
      return NextResponse.json({ error: "Original conversion not found or incomplete" }, { status: 404 });
    }

    if (original.format !== "mp3") {
      return NextResponse.json({ error: "Trimming is only supported for MP3 formatting" }, { status: 400 });
    }

    // Create a new conversion job for the trimmed version
    const trimId = randomUUID();
    const { trimStart, trimEnd } = parsed.data;

    await prisma.conversion.create({
      data: {
        id: trimId,
        userId: session.user.id,
        videoUrl: original.videoUrl,
        videoTitle: `${original.videoTitle} (Trimmed)`,
        thumbnail: original.thumbnail,
        duration: Math.round(trimEnd - trimStart),
        format: original.format,
        quality: original.quality,
        status: "queued",
        trimStart,
        trimEnd,
      },
    });

    await enqueueConversion({
      id: trimId,
      userId: session.user.id,
      videoUrl: original.videoUrl,
      format: original.format as "mp3",
      quality: original.quality as "320",
      trimStart,
      trimEnd,
    });

    return NextResponse.json({ id: trimId });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
