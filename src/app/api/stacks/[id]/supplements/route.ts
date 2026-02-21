import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { json, error } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

async function verifyStackOwner(req: NextRequest, stackId: number) {
  const user = getUserFromRequest(req);
  if (!user) return null;
  const stack = await prisma.stack.findFirst({
    where: { id: stackId, userId: user.userId },
  });
  return stack ? user : null;
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  const stackId = Number(id);
  const user = await verifyStackOwner(req, stackId);
  if (!user) return error("Unauthorized or stack not found.", 403);

  try {
    const { name, doseAmount, doseUnit, timesPerDay, notes } = await req.json();

    if (!name?.trim() || doseAmount == null || !doseUnit?.trim()) {
      return error("Name, doseAmount, and doseUnit are required.", 400);
    }

    const supplement = await prisma.supplement.create({
      data: {
        stackId,
        name: name.trim(),
        doseAmount: Number(doseAmount),
        doseUnit: doseUnit.trim(),
        timesPerDay: timesPerDay || 1,
        notes: notes?.trim() || null,
      },
    });
    return json(supplement, 201);
  } catch {
    return error("Failed to create supplement.", 500);
  }
}
