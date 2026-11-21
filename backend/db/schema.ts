import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["admin", "coordination", "teacher", "guardian", "student"] }).notNull(),
  name: text("name").notNull(),
  createdAt: text("created_at").notNull(),
}, (table) => [uniqueIndex("users_email_unique").on(table.email)]);

export const sessions = sqliteTable("sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id),
  tokenHash: text("token_hash").notNull(),
  expiresAt: text("expires_at").notNull(),
}, (table) => [uniqueIndex("sessions_token_unique").on(table.tokenHash)]);

export const classes = sqliteTable("classes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  year: integer("year").notNull(),
  shift: text("shift").notNull(),
});

export const students = sqliteTable("students", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => users.id),
  classId: integer("class_id").references(() => classes.id),
  registration: text("registration").notNull(),
  name: text("name").notNull(),
}, (table) => [uniqueIndex("students_registration_unique").on(table.registration)]);

export const assessments = sqliteTable("assessments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  classId: integer("class_id").notNull().references(() => classes.id),
  subject: text("subject").notNull(),
  title: text("title").notNull(),
  weight: integer("weight").notNull().default(1),
  term: integer("term").notNull(),
  appliedAt: text("applied_at").notNull(),
});

export const grades = sqliteTable("grades", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  assessmentId: integer("assessment_id").notNull().references(() => assessments.id),
  studentId: integer("student_id").notNull().references(() => students.id),
  score: text("score").notNull(),
  absences: integer("absences").notNull().default(0),
  comment: text("comment").notNull().default(""),
  updatedAt: text("updated_at").notNull(),
}, (table) => [uniqueIndex("grades_assessment_student_unique").on(table.assessmentId, table.studentId)]);
