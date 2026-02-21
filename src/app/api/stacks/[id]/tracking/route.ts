import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { json, error } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function getTimeSlots(timesPerDay: number): string[] {
  if (timesPerDay === 1) return ["morning"];
  if (timesPerDay === 2) return ["morning", "evening"];
  return ["morning", "midday", "evening"];
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const user = getUserFromRequest(req);
  if (!user) return error("Unauthorized", 401);

  const { id } = await ctx.params;
  const stackId = Number(id);

  const stack = await prisma.stack.findFirst({
    where: { id: stackId, userId: user.userId },
    include: { supplements: true },
  });
  if (!stack) return error("Stack not found.", 404);

  const url = new URL(req.url);
  const date = url.searchParams.get("date") || todayStr();

  const logs = await prisma.intakeLog.findMany({
    where: {
      date,
      supplement: { stackId },
    },
  });

  const logMap = new Map(
    logs.map((l) => [`${l.supplementId}-${l.timeSlot}`, l])
  );

  let totalSlots = 0;
  let takenCount = 0;

  const items = stack.supplements.map((s) => {
    const slots = getTimeSlots(s.timesPerDay);
    totalSlots += slots.length;

    const slotStatus = slots.map((slot) => {
      const log = logMap.get(`${s.id}-${slot}`);
      const taken = log?.taken ?? false;
      if (taken) takenCount++;
      return { slot, taken, logId: log?.id ?? null };
    });

    return {
      id: s.id,
      name: s.name,
      doseAmount: s.doseAmount,
      doseUnit: s.doseUnit,
      timesPerDay: s.timesPerDay,
      notes: s.notes,
      slots: slotStatus,
    };
  });

  const completionPct = totalSlots > 0 ? Math.round((takenCount / totalSlots) * 100) : 0;

  return json({ date, items, completionPct, takenCount, totalSlots });
}
