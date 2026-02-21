import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { json, error } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const user = getUserFromRequest(req);
  if (!user) return error("Unauthorized", 401);

  const { id } = await ctx.params;
  const stack = await prisma.stack.findFirst({
    where: { id: Number(id), userId: user.userId },
    include: { supplements: { orderBy: { createdAt: "asc" } } },
  });
  if (!stack) return error("Stack not found.", 404);
  return json(stack);
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const user = getUserFromRequest(req);
  if (!user) return error("Unauthorized", 401);

  const { id } = await ctx.params;
  const { name } = await req.json();
  if (!name?.trim()) return error("Name required.", 400);

  const stack = await prisma.stack.updateMany({
    where: { id: Number(id), userId: user.userId },
    data: { name: name.trim() },
  });
  if (stack.count === 0) return error("Stack not found.", 404);
  return json({ success: true });
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const user = getUserFromRequest(req);
  if (!user) return error("Unauthorized", 401);

  const { id } = await ctx.params;
  const stack = await prisma.stack.deleteMany({
    where: { id: Number(id), userId: user.userId },
  });
  if (stack.count === 0) return error("Stack not found.", 404);
  return json({ success: true });
}
