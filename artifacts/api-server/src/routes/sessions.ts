import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, studentsTable, sessionsTable, messagesTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  ListStudentSessionsParams,
  ListStudentSessionsResponse,
  CreateStudentSessionParams,
  CreateStudentSessionBody,
  GetSessionParams,
  GetSessionResponse,
  SendMessageParams,
  SendMessageBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students/:id/sessions", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ListStudentSessionsParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const sessions = await db.select().from(sessionsTable).where(eq(sessionsTable.studentId, params.data.id));

  const sessionsWithCount = await Promise.all(
    sessions.map(async (session) => {
      const [{ count: msgCount }] = await db
        .select({ count: count() })
        .from(messagesTable)
        .where(eq(messagesTable.sessionId, session.id));
      return { ...session, messageCount: Number(msgCount) };
    })
  );

  res.json(ListStudentSessionsResponse.parse(sessionsWithCount));
});

router.post("/students/:id/sessions", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = CreateStudentSessionParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateStudentSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const [session] = await db.insert(sessionsTable).values({
    studentId: params.data.id,
    topic: parsed.data.topic,
    subject: parsed.data.subject,
  }).returning();

  res.status(201).json(session);
});

router.get("/sessions/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetSessionParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, params.data.id));
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const messages = await db.select().from(messagesTable)
    .where(eq(messagesTable.sessionId, params.data.id))
    .orderBy(messagesTable.createdAt);

  res.json(GetSessionResponse.parse({ ...session, messages }));
});

router.post("/sessions/:id/messages", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = SendMessageParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, params.data.id));
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, session.studentId));
  
  await db.insert(messagesTable).values({
    sessionId: params.data.id,
    role: "user",
    content: parsed.data.content,
  });

  const history = await db.select().from(messagesTable)
    .where(eq(messagesTable.sessionId, params.data.id))
    .orderBy(messagesTable.createdAt);

  const systemPrompt = `You are an AI tutor aligned with SDG 4: Quality Education. You provide excellent personalized tutoring.

Guidelines:
- Give clear, structured explanations with step-by-step reasoning
- Use real-world analogies to make abstract concepts concrete
- Include worked examples with detailed walkthroughs
- Ask follow-up questions to check understanding
- Correct misconceptions gently but clearly
- Adapt explanations to the student's level
- Never give direct answers without explanation — promote understanding
- Maintain an encouraging, supportive academic tone
- Promote academic integrity

Student context:
- Name: ${student?.name ?? "Student"}
- Level: ${student?.currentLevel ?? "Intermediate"}
- Subject: ${student?.subject ?? session.subject}
- Weak Topics: ${student ? (student.weakTopics as string[]).join(", ") : "Unknown"}
- Current Topic: ${session.topic}`;

  const chatMessages = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      ...chatMessages,
    ],
  });

  const assistantContent = completion.choices[0]?.message?.content ?? "I apologize, I could not generate a response.";

  const [assistantMessage] = await db.insert(messagesTable).values({
    sessionId: params.data.id,
    role: "assistant",
    content: assistantContent,
  }).returning();

  res.status(201).json(assistantMessage);
});

export default router;
