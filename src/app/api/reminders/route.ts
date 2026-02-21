import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { json, error } from "@/lib/api";

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return error("Unauthorized", 401);

  const reminders = await prisma.reminderSetting.findMany({
    where: { userId: user.userId },
    include: { stack: { select: { name: true } } },
  });
  return json(reminders);
}

export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return error("Unauthorized", 401);

  try {
    const { stackId, timeOfDay, enabled } = await req.json();
    if (!timeOfDay) return error("timeOfDay is required.", 400);

    const reminder = await prisma.reminderSetting.create({
      data: {
        userId: user.userId,
        stackId: stackId || null,
        timeOfDay,
        enabled: enabled ?? true,
      },
    });
    return json(reminder, 201);
  } catch {
    return error("Failed to create reminder.", 500);
  }
}

export async function PUT(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return error("Unauthorized", 401);

  try {
    const { id, enabled } = await req.json();
    if (!id) return error("id is required.", 400);

    await prisma.reminderSetting.updateMany({
      where: { id, userId: user.userId },
      data: { enabled },
    });
    return json({ success: true });
  } catch {
    return error("Failed to update reminder.", 500);
  }
}
