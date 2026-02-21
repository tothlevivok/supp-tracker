import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { json, error } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

async function verifySupplementOwner(req: NextRequest, supplementId: number) {
  const user = getUserFromRequest(req);
  if (!user) return null;
  const supplement = await prisma.supplement.findFirst({
    where: { id: supplementId, stack: { userId: user.userId } },
  });
  return supplement ? user : null;
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  const suppId = Number(id);
  const user = await verifySupplementOwner(req, suppId);
  if (!user) return error("Unauthorized or not found.", 403);

  const { name, doseAmount, doseUnit, timesPerDay, notes } = await req.json();

  const supplement = await prisma.supplement.update({
    where: { id: suppId },
    data: {
      ...(name && { name: name.trim() }),
      ...(doseAmount != null && { doseAmount: Number(doseAmount) }),
      ...(doseUnit && { doseUnit: doseUnit.trim() }),
      ...(timesPerDay != null && { timesPerDay }),
      notes: notes?.trim() ?? undefined,
    },
  });
  return json(supplement);
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const { id } = await ctx.params;
  const suppId = Number(id);
  const user = await verifySupplementOwner(req, suppId);
  if (!user) return error("Unauthorized or not found.", 403);

  await prisma.supplement.delete({ where: { id: suppId } });
  return json({ success: true });
}
