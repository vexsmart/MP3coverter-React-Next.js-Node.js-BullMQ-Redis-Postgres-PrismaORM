import { NextRequest } from "next/server";
import { auth } from "@/server/auth";
import prisma from "@/server/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;

  const conversion = await prisma.conversion.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!conversion) {
    return new Response("Not found", { status: 404 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      // Poll for progress updates
      const interval = setInterval(async () => {
        try {
          const current = await prisma.conversion.findUnique({
            where: { id },
          });

          if (!current) {
            send({ status: "not_found" });
            clearInterval(interval);
            controller.close();
            return;
          }

          send({
            status: current.status,
            progress: current.progress,
            format: current.format,
            videoTitle: current.videoTitle,
            thumbnail: current.thumbnail,
            duration: current.duration,
            error: current.error,
          });

          if (current.status === "completed" || current.status === "failed") {
            clearInterval(interval);
            controller.close();
          }
        } catch {
          clearInterval(interval);
          controller.close();
        }
      }, 1000);

      // Timeout after 10 minutes
      setTimeout(() => {
        clearInterval(interval);
        try { controller.close(); } catch {}
      }, 600_000);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
