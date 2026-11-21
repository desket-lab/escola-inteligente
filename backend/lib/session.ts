import { and, eq, gt } from "drizzle-orm";
import { getDb } from "../db";
import { sessions, users } from "../db/schema";
import { sha256 } from "./passwords";

export async function currentUser(request: Request) {
  const token = request.headers.get("cookie")?.match(/(?:^|;\s*)escola_session=([^;]+)/)?.[1];
  if (!token) return null;
  const db = getDb();
  const session = await db.query.sessions.findFirst({ where: and(eq(sessions.tokenHash, await sha256(token)), gt(sessions.expiresAt, new Date().toISOString())) });
  if (!session) return null;
  return db.query.users.findFirst({ where: eq(users.id, session.userId), columns: { id: true, name: true, email: true, role: true } });
}

export function mayLaunchGrades(role: string | undefined) {
  return role === "admin" || role === "coordination" || role === "teacher";
}
