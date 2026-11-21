import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb } from "../../../db";

export async function GET() {
  await getDb().run(sql`select 1`);
  return NextResponse.json({ ok: true });
}
