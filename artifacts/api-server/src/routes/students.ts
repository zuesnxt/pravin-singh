import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, studentsTable } from "@workspace/db";
import {
  CreateStudentBody,
  UpdateStudentBody,
  GetStudentParams,
  UpdateStudentParams,
  ListStudentsResponse,
  GetStudentResponse,
  UpdateStudentResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students", async (_req, res): Promise<void> => {
  const students = await db.select().from(studentsTable).orderBy(studentsTable.createdAt);
  res.json(ListStudentsResponse.parse(students));
});

router.post("/students", async (req, res): Promise<void> => {
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [student] = await db.insert(studentsTable).values({
    name: parsed.data.name,
    age: parsed.data.age,
    educationLevel: parsed.data.educationLevel,
    subject: parsed.data.subject,
    currentLevel: parsed.data.currentLevel,
    goal: parsed.data.goal,
    examDate: parsed.data.examDate ?? null,
    weakTopics: parsed.data.weakTopics ?? [],
    previousScores: parsed.data.previousScores ?? [],
    preferredLearningStyle: parsed.data.preferredLearningStyle,
    availableStudyHoursPerWeek: parsed.data.availableStudyHoursPerWeek,
  }).returning();
  res.status(201).json(GetStudentResponse.parse(student));
});

router.get("/students/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetStudentParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json(GetStudentResponse.parse(student));
});

router.put("/students/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateStudentParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.age !== undefined) updateData.age = parsed.data.age;
  if (parsed.data.educationLevel !== undefined) updateData.educationLevel = parsed.data.educationLevel;
  if (parsed.data.subject !== undefined) updateData.subject = parsed.data.subject;
  if (parsed.data.currentLevel !== undefined) updateData.currentLevel = parsed.data.currentLevel;
  if (parsed.data.goal !== undefined) updateData.goal = parsed.data.goal;
  if (parsed.data.examDate !== undefined) updateData.examDate = parsed.data.examDate;
  if (parsed.data.weakTopics !== undefined) updateData.weakTopics = parsed.data.weakTopics;
  if (parsed.data.previousScores !== undefined) updateData.previousScores = parsed.data.previousScores;
  if (parsed.data.preferredLearningStyle !== undefined) updateData.preferredLearningStyle = parsed.data.preferredLearningStyle;
  if (parsed.data.availableStudyHoursPerWeek !== undefined) updateData.availableStudyHoursPerWeek = parsed.data.availableStudyHoursPerWeek;

  const [student] = await db.update(studentsTable).set(updateData).where(eq(studentsTable.id, params.data.id)).returning();
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json(UpdateStudentResponse.parse(student));
});

export default router;
