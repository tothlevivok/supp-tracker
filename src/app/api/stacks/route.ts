import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { json, error } from "@/lib/api";

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return error("Unauthorized", 401);

  const stacks = await prisma.stack.findMany({
    where: { userId: user.userId },
    include: {
      supplements: true,
      _count: { select: { supplements: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return json(stacks);
}

export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return error("Unauthorized", 401);

  try {
    const { name } = await req.json();
    if (!name?.trim()) return error("Stack name is required.", 400);

    const stack = await prisma.stack.create({
      data: { name: name.trim(), userId: user.userId },
    });
    return json(stack, 201);
  } catch {
    return error("Failed to create stack.", 500);
  }
}
