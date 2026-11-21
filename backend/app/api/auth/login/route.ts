import { and, eq, gt } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "../../../../db";
import { sessions, users } from "../../../../db/schema";
import { sha256, verifyPassword } from "../../../../lib/passwords";

export async function POST(request: Request) {
  const body = await request.json<{ email?: string; password?: string }>();
  const email = body.email?.trim().toLowerCase();
  if (!email || !body.password) return NextResponse.json({ error: "Informe e-mail e senha." }, { status: 400 });
  const db = getDb();
  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
    return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
  }
  const token = crypto.randomUUID() + crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString();
  await db.insert(sessions).values({ userId: user.id, tokenHash: await sha256(token), expiresAt });
  const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  response.cookies.set("escola_session", token, { httpOnly: true, sameSite: "lax", secure: new URL(request.url).protocol === "https:", path: "/", expires: new Date(expiresAt) });
  return response;
}

export async function GET(request: Request) {
  const token = request.headers.get("cookie")?.match(/(?:^|;\s*)escola_session=([^;]+)/)?.[1];
  if (!token) return NextResponse.json({ user: null });
  const db = getDb();
  const session = await db.query.sessions.findFirst({ where: and(eq(sessions.tokenHash, await sha256(token)), gt(sessions.expiresAt, new Date().toISOString())) });
  if (!session) return NextResponse.json({ user: null });
  const user = await db.query.users.findFirst({ where: eq(users.id, session.userId), columns: { id: true, name: true, email: true, role: true } });
  return NextResponse.json({ user: user ?? null });
}
