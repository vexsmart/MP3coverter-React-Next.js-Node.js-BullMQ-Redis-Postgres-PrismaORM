import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import prisma from "@/server/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const searchParams = req.nextUrl.searchParams;
  const playlistId = searchParams.get("playlistId");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");

  const where: Record<string, unknown> = { userId: session.user.id };
  if (playlistId) where.playlistId = playlistId;

  const [conversions, total] = await Promise.all([
    prisma.conversion.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.conversion.count({ where }),
  ]);

  return NextResponse.json({
    conversions,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}
