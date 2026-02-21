import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { json, error } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

function getTimeSlots(timesPerDay: number): string[] {
  if (timesPerDay === 1) return ["morning"];
  if (timesPerDay === 2) return ["morning", "evening"];
  return ["morning", "midday", "evening"];
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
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

  const days = getLast7Days();

  const logs = await prisma.intakeLog.findMany({
    where: {
      supplement: { stackId },
      date: { in: days },
    },
  });

  const logSet = new Set(
    logs.filter((l) => l.taken).map((l) => `${l.supplementId}-${l.date}-${l.timeSlot}`)
  );

  const totalSlotsPerDay = stack.supplements.reduce(
    (sum, s) => sum + getTimeSlots(s.timesPerDay).length,
    0
  );

  const daily = days.map((date) => {
    let taken = 0;
    for (const s of stack.supplements) {
      for (const slot of getTimeSlots(s.timesPerDay)) {
        if (logSet.has(`${s.id}-${date}-${slot}`)) taken++;
      }
    }
    const pct = totalSlotsPerDay > 0 ? Math.round((taken / totalSlotsPerDay) * 100) : 0;
    return { date, taken, total: totalSlotsPerDay, pct };
  });

  // Streak: consecutive days from today going backwards with >= 80% completion
  let streak = 0;
  for (let i = daily.length - 1; i >= 0; i--) {
    if (daily[i].pct >= 80) streak++;
    else break;
  }

  return json({ days: daily, streak });
}
