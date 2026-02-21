import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, signToken } from "@/lib/auth";
import { json, error } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password || password.length < 6) {
      return error("Email and password (min 6 chars) required.", 400);
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return error("Email already registered.", 409);

    const user = await prisma.user.create({
      data: { email, passwordHash: hashPassword(password) },
    });

    const token = signToken({ userId: user.id, email: user.email });
    return json({ token, userId: user.id });
  } catch {
    return error("Registration failed.", 500);
  }
}
