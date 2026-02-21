import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";
import { json, error } from "@/lib/api";

export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return error("Unauthorized", 401);

  try {
    const { supplementId, date, timeSlot, taken } = await req.json();

    if (!supplementId || !date) {
      return error("supplementId and date are required.", 400);
    }

    const supplement = await prisma.supplement.findFirst({
      where: { id: supplementId, stack: { userId: user.userId } },
    });
    if (!supplement) return error("Supplement not found.", 404);

    const log = await prisma.intakeLog.upsert({
      where: {
        supplementId_date_timeSlot: {
          supplementId,
          date,
          timeSlot: timeSlot || "morning",
        },
      },
      update: { taken: taken ?? true },
      create: {
        supplementId,
        date,
        timeSlot: timeSlot || "morning",
        taken: taken ?? true,
      },
    });
    return json(log);
  } catch {
    return error("Failed to log intake.", 500);
  }
}
