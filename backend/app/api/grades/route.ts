import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "../../../db";
import { assessments, grades, students } from "../../../db/schema";
import { currentUser, mayLaunchGrades } from "../../../lib/session";

export async function GET(request: Request) {
  const user = await currentUser(request);
  if (!user) return NextResponse.json({ error: "Faça login para acessar os lançamentos." }, { status: 401 });
  const db = getDb();
  const rows = await db.select({ gradeId: grades.id, studentId: students.id, student: students.name, score: grades.score, absences: grades.absences, comment: grades.comment, assessment: assessments.title, subject: assessments.subject }).from(grades).innerJoin(students, eq(grades.studentId, students.id)).innerJoin(assessments, eq(grades.assessmentId, assessments.id));
  return NextResponse.json({ grades: rows });
}

export async function PUT(request: Request) {
  const user = await currentUser(request);
  if (!mayLaunchGrades(user?.role)) return NextResponse.json({ error: "Seu perfil não pode lançar notas." }, { status: 403 });
  const body = await request.json<{ grades?: Array<{ gradeId: number; score: string; absences: number; comment: string }> }>();
  if (!Array.isArray(body.grades) || body.grades.length === 0) return NextResponse.json({ error: "Nenhum lançamento enviado." }, { status: 400 });
  const db = getDb();
  await db.batch(body.grades.map((item) => db.update(grades).set({ score: item.score, absences: Math.max(0, item.absences), comment: item.comment.slice(0, 500), updatedAt: new Date().toISOString() }).where(eq(grades.id, item.gradeId))));
  return NextResponse.json({ saved: body.grades.length });
}
