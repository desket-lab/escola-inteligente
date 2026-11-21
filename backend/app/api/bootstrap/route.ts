import { NextResponse } from "next/server";
import { getDb } from "../../../db";
import { assessments, classes, grades, students } from "../../../db/schema";
import { currentUser } from "../../../lib/session";

export async function POST(request: Request) {
  const user = await currentUser(request);
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Apenas administradores podem preparar os dados iniciais." }, { status: 403 });
  const db = getDb();
  const existing = await db.query.classes.findFirst();
  if (existing) return NextResponse.json({ ready: true, classId: existing.id });
  const classRow = (await db.insert(classes).values({ name: "7º B", year: 2026, shift: "Manhã" }).returning())[0];
  const roster = await db.insert(students).values([{ name: "João Lucas Santos", classId: classRow.id, registration: "20260218" }, { name: "Beatriz Oliveira", classId: classRow.id, registration: "20260219" }]).returning();
  const assessment = (await db.insert(assessments).values({ classId: classRow.id, subject: "Matemática", title: "Prova bimestral", weight: 3, term: 4, appliedAt: "2026-11-18" }).returning())[0];
  await db.insert(grades).values(roster.map((student, index) => ({ assessmentId: assessment.id, studentId: student.id, score: index ? "8,0" : "5,5", absences: index ? 0 : 2, comment: "", updatedAt: new Date().toISOString() })));
  return NextResponse.json({ ready: true, classId: classRow.id }, { status: 201 });
}
