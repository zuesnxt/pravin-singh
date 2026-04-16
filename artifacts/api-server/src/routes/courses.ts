import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, coursesTable, studentProgressTable } from "@workspace/db";
import {
  GetCourseParams,
  GetCourseResponse,
  ListCoursesResponse,
  GetStudentProgressParams,
  GetStudentProgressResponse,
  UpdateTopicProgressParams,
  UpdateTopicProgressBody,
  UpdateTopicProgressResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/courses", async (_req, res): Promise<void> => {
  const courses = await db.select({
    id: coursesTable.id,
    title: coursesTable.title,
    subject: coursesTable.subject,
    description: coursesTable.description,
    level: coursesTable.level,
    totalHours: coursesTable.totalHours,
    topicCount: coursesTable.topicCount,
    tags: coursesTable.tags,
    createdAt: coursesTable.createdAt,
  }).from(coursesTable).orderBy(coursesTable.createdAt);
  res.json(ListCoursesResponse.parse(courses));
});

router.get("/courses/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetCourseParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, params.data.id));
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  res.json(GetCourseResponse.parse(course));
});

router.get("/students/:id/progress", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetStudentProgressParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const progress = await db.select().from(studentProgressTable)
    .where(eq(studentProgressTable.studentId, params.data.id));

  const parsed = progress.map((p) => ({
    ...p,
    masteryScore: p.masteryScore !== null ? parseFloat(String(p.masteryScore)) : null,
  }));

  res.json(GetStudentProgressResponse.parse(parsed));
});

router.put("/students/:id/progress/:topicKey", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const rawKey = Array.isArray(req.params.topicKey) ? req.params.topicKey[0] : req.params.topicKey;
  
  const params = UpdateTopicProgressParams.safeParse({ id: parseInt(rawId, 10), topicKey: rawKey });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTopicProgressBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(studentProgressTable).where(
    and(
      eq(studentProgressTable.studentId, params.data.id),
      eq(studentProgressTable.topicKey, params.data.topicKey)
    )
  );

  let progress;
  if (existing) {
    const [updated] = await db.update(studentProgressTable)
      .set({
        status: parsed.data.status,
        masteryScore: parsed.data.masteryScore !== undefined ? String(parsed.data.masteryScore) : undefined,
      })
      .where(eq(studentProgressTable.id, existing.id))
      .returning();
    progress = updated;
  } else {
    const [created] = await db.insert(studentProgressTable).values({
      studentId: params.data.id,
      courseId: parsed.data.courseId,
      topicKey: params.data.topicKey,
      status: parsed.data.status,
      masteryScore: parsed.data.masteryScore !== undefined && parsed.data.masteryScore !== null ? String(parsed.data.masteryScore) : null,
    }).returning();
    progress = created;
  }

  res.json(UpdateTopicProgressResponse.parse({
    ...progress,
    masteryScore: progress.masteryScore !== null ? parseFloat(String(progress.masteryScore)) : null,
  }));
});

export default router;
