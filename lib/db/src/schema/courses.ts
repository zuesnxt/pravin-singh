import { pgTable, serial, text, integer, jsonb, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";

export interface CourseModuleTopic {
  key: string;
  title: string;
}

export interface CourseModule {
  id: string;
  title: string;
  topics: CourseModuleTopic[];
}

export const coursesTable = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  description: text("description").notNull(),
  level: text("level").notNull(),
  totalHours: integer("total_hours").notNull(),
  topicCount: integer("topic_count").notNull(),
  tags: jsonb("tags").notNull().$type<string[]>().default([]),
  modules: jsonb("modules").notNull().$type<CourseModule[]>().default([]),
  createdAt: timestamp("created_at", { mode: "string", withTimezone: true }).notNull().defaultNow(),
});

export const studentProgressTable = pgTable("student_progress", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  courseId: integer("course_id").notNull().references(() => coursesTable.id),
  topicKey: text("topic_key").notNull(),
  status: text("status", { enum: ["not_started", "in_progress", "completed"] }).notNull().default("not_started"),
  masteryScore: numeric("mastery_score"),
  updatedAt: timestamp("updated_at", { mode: "string", withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date().toISOString()),
});

export const insertCourseSchema = createInsertSchema(coursesTable).omit({ id: true, createdAt: true });
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof coursesTable.$inferSelect;

export const insertStudentProgressSchema = createInsertSchema(studentProgressTable).omit({ id: true });
export type InsertStudentProgress = z.infer<typeof insertStudentProgressSchema>;
export type StudentProgress = typeof studentProgressTable.$inferSelect;
