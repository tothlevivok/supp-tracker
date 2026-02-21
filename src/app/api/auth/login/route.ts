import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, signToken } from "@/lib/auth";
import { json, error } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return error("Email and password required.", 400);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return error("Invalid credentials.", 401);
    }

    const token = signToken({ userId: user.id, email: user.email });
    return json({ token, userId: user.id });
  } catch {
    return error("Login failed.", 500);
  }
}
