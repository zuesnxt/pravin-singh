import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, studentsTable, learningPathsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  GetStudentLearningPathParams,
  GetStudentLearningPathResponse,
  GenerateLearningPathParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students/:id/learning-path", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetStudentLearningPathParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [path] = await db.select().from(learningPathsTable)
    .where(eq(learningPathsTable.studentId, params.data.id))
    .orderBy(desc(learningPathsTable.generatedAt))
    .limit(1);

  if (!path) {
    res.status(404).json({ error: "No learning path found for this student" });
    return;
  }

  res.json(GetStudentLearningPathResponse.parse(path));
});

router.post("/students/:id/learning-path", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GenerateLearningPathParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const systemPrompt = `You are an Advanced Educational Intelligence System specializing in personalized learning paths using Bloom's Taxonomy. Generate a structured learning path in JSON format.

Return ONLY valid JSON with this structure:
{
  "phases": [
    {
      "phaseNumber": 1,
      "title": "Foundation Building",
      "topics": ["Topic 1", "Topic 2"],
      "learningObjectives": ["Objective 1", "Objective 2"],
      "studyHours": 10,
      "practiceType": "Problem sets and exercises",
      "masteryCheckpoint": "Complete 5 practice problems with 80% accuracy",
      "bloomsLevel": "Remember & Understand"
    }
  ],
  "revisionStrategy": "Spaced repetition with weekly reviews..."
}

Generate 4-6 phases. Start with weak topics first. Map to Bloom's Taxonomy levels progressively.`;

  const userPrompt = `Generate a personalized learning path for:
- Name: ${student.name}
- Subject: ${student.subject}
- Level: ${student.currentLevel}
- Goal: ${student.goal}
- Weak Topics: ${(student.weakTopics as string[]).join(", ")}
- Study Hours/Week: ${student.availableStudyHoursPerWeek}
- Learning Style: ${student.preferredLearningStyle}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content);

  const [path] = await db.insert(learningPathsTable).values({
    studentId: params.data.id,
    phases: parsed.phases ?? [],
    revisionStrategy: parsed.revisionStrategy ?? "",
  }).returning();

  res.status(201).json(GetStudentLearningPathResponse.parse(path));
});

export default router;
