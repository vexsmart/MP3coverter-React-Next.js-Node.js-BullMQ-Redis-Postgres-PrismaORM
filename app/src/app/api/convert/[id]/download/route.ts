import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import prisma from "@/server/db";
import { createReadStream, statSync } from "fs";
import { Readable } from "stream";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const conversion = await prisma.conversion.findFirst({
    where: { id, userId: session.user.id, status: "completed" },
  });

  if (!conversion?.filePath) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  try {
    const stats = statSync(conversion.filePath);
    const fileStream = createReadStream(conversion.filePath);
    const webStream = Readable.toWeb(fileStream) as ReadableStream;

    const ext = conversion.format === "mp3" ? "mp3" : "mp4";
    const mimeType = conversion.format === "mp3" ? "audio/mpeg" : "video/mp4";
    const safeName = (conversion.videoTitle || "download")
      .replace(/[^a-zA-Z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "_");

    return new NextResponse(webStream, {
      headers: {
        "Content-Type": mimeType,
        "Content-Length": String(stats.size),
        "Content-Disposition": `attachment; filename="${safeName}.${ext}"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "File not available" },
      { status: 410 }
    );
  }
}
