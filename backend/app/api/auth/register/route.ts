import { count } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "../../../../db";
import { users } from "../../../../db/schema";
import { hashPassword } from "../../../../lib/passwords";
import { currentUser } from "../../../../lib/session";

const roles = new Set(["admin", "coordination", "teacher", "guardian", "student"]);

export async function POST(request: Request) {
  const body = await request.json<{ name?: string; email?: string; password?: string; role?: string }>();
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  if (!name || !email || !body.password || body.password.length < 8 || !body.role || !roles.has(body.role)) {
    return NextResponse.json({ error: "Dados de cadastro inválidos." }, { status: 400 });
  }
  const db = getDb();
  const totalUsers = (await db.select({ total: count() }).from(users))[0]?.total ?? 0;
  const actor = await currentUser(request);
  if (totalUsers > 0 && actor?.role !== "admin") {
    return NextResponse.json({ error: "Somente administradores podem criar contas." }, { status: 403 });
  }
  if (totalUsers === 0 && body.role !== "admin") {
    return NextResponse.json({ error: "A primeira conta deve ser de administrador." }, { status: 400 });
  }
  try {
    const result = await db.insert(users).values({ name, email, passwordHash: await hashPassword(body.password), role: body.role as "admin" | "coordination" | "teacher" | "guardian" | "student", createdAt: new Date().toISOString() }).returning({ id: users.id, name: users.name, email: users.email, role: users.role });
    return NextResponse.json({ user: result[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Este e-mail já está cadastrado." }, { status: 409 });
  }
}
