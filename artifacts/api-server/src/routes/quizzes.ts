import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, studentsTable, quizzesTable, quizQuestionsTable } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  ListStudentQuizzesParams,
  ListStudentQuizzesResponse,
  GenerateQuizParams,
  GenerateQuizBody,
  GetQuizParams,
  GetQuizResponse,
  SubmitQuizParams,
  SubmitQuizBody,
  SubmitQuizResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students/:id/quizzes", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ListStudentQuizzesParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const quizzes = await db.select().from(quizzesTable)
    .where(eq(quizzesTable.studentId, params.data.id))
    .orderBy(quizzesTable.createdAt);

  const parsedQuizzes = quizzes.map((q) => ({
    ...q,
    score: q.score !== null ? parseFloat(String(q.score)) : null,
  }));

  res.json(ListStudentQuizzesResponse.parse(parsedQuizzes));
});

router.post("/students/:id/quizzes", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GenerateQuizParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = GenerateQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const systemPrompt = `You are an expert quiz generator for AI/ML education. Generate a comprehensive quiz in JSON format.

The quiz must have 5 sections with this weight distribution:
- Conceptual (20%): Testing understanding of core concepts
- Applied (30%): Applying concepts to problems
- Analytical (25%): Analyzing and comparing approaches
- Real-world (15%): Real-world application scenarios  
- Challenge (10%): Advanced/edge case problems

Marks per question: 1-5 based on complexity.

Return ONLY valid JSON:
{
  "questions": [
    {
      "questionNumber": 1,
      "section": "Conceptual",
      "question": "Question text here",
      "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
      "marks": 2,
      "correctAnswer": "A. Option 1"
    }
  ]
}

For open-ended questions, set options to null. For multiple choice, always include 4 options.`;

  const userPrompt = `Generate a ${parsed.data.difficulty} quiz on "${parsed.data.topic}" in ${parsed.data.subject}.
Number of questions: ${parsed.data.questionCount}
Student level: ${student.currentLevel}
Weak topics to focus on: ${(student.weakTopics as string[]).join(", ")}`;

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
  const aiResponse = JSON.parse(content);
  const questions = aiResponse.questions ?? [];

  const [quiz] = await db.insert(quizzesTable).values({
    studentId: params.data.id,
    topic: parsed.data.topic,
    subject: parsed.data.subject,
    difficulty: parsed.data.difficulty,
    questionCount: questions.length,
  }).returning();

  if (questions.length > 0) {
    await db.insert(quizQuestionsTable).values(
      questions.map((q: { questionNumber: number; section: string; question: string; options: string[] | null; marks: number; correctAnswer: string }) => ({
        quizId: quiz.id,
        questionNumber: q.questionNumber,
        section: q.section,
        question: q.question,
        options: q.options ?? null,
        marks: q.marks,
        correctAnswer: q.correctAnswer ?? null,
        userAnswer: null,
        isCorrect: null,
      }))
    );
  }

  const quizQuestions = await db.select().from(quizQuestionsTable).where(eq(quizQuestionsTable.quizId, quiz.id));

  res.status(201).json(GetQuizResponse.parse({
    ...quiz,
    score: null,
    questions: quizQuestions,
  }));
});

router.get("/quizzes/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetQuizParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, params.data.id));
  if (!quiz) {
    res.status(404).json({ error: "Quiz not found" });
    return;
  }

  const questions = await db.select().from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.quizId, params.data.id))
    .orderBy(quizQuestionsTable.questionNumber);

  res.json(GetQuizResponse.parse({
    ...quiz,
    score: quiz.score !== null ? parseFloat(String(quiz.score)) : null,
    questions,
  }));
});

router.post("/quizzes/:id/submit", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = SubmitQuizParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SubmitQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, params.data.id));
  if (!quiz) {
    res.status(404).json({ error: "Quiz not found" });
    return;
  }

  const questions = await db.select().from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.quizId, params.data.id))
    .orderBy(quizQuestionsTable.questionNumber);

  let earnedMarks = 0;
  let totalMarks = 0;

  for (const question of questions) {
    totalMarks += question.marks;
    const answer = parsed.data.answers.find((a: { questionId: number; answer: string }) => a.questionId === question.id);
    const userAnswer = answer?.answer ?? null;
    const isCorrect = question.correctAnswer
      ? userAnswer?.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase()
      : null;

    if (isCorrect === true) earnedMarks += question.marks;

    await db.update(quizQuestionsTable)
      .set({
        userAnswer,
        isCorrect: isCorrect === null ? null : isCorrect ? "true" : "false",
      })
      .where(eq(quizQuestionsTable.id, question.id));
  }

  const score = totalMarks > 0 ? (earnedMarks / totalMarks) * 100 : 0;
  const completedAt = new Date().toISOString();

  await db.update(quizzesTable)
    .set({ score: String(score), completedAt })
    .where(eq(quizzesTable.id, params.data.id));

  const wrongAnswers = questions.filter((q) => {
    const answer = parsed.data.answers.find((a: { questionId: number; answer: string }) => a.questionId === q.id);
    return q.correctAnswer && answer?.answer?.trim().toLowerCase() !== q.correctAnswer.trim().toLowerCase();
  });

  let feedback = "";
  let knowledgeGaps: string[] = [];
  let suggestions: string[] = [];

  if (wrongAnswers.length > 0) {
    const feedbackPrompt = `A student completed a quiz on "${quiz.topic}" in ${quiz.subject} and scored ${score.toFixed(1)}%.
Incorrect questions: ${wrongAnswers.map((q) => q.question).join("; ")}
Provide constructive feedback in JSON: { "feedback": "...", "knowledgeGaps": ["gap1", "gap2"], "suggestions": ["suggestion1", "suggestion2"] }`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: "You are an educational feedback specialist. Return JSON only." },
        { role: "user", content: feedbackPrompt },
      ],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(content);
    feedback = parsed.feedback ?? "";
    knowledgeGaps = parsed.knowledgeGaps ?? [];
    suggestions = parsed.suggestions ?? [];
  } else {
    feedback = `Excellent work! You scored ${score.toFixed(1)}% on this quiz, demonstrating strong mastery of ${quiz.topic}.`;
    suggestions = ["Continue to the next topic", "Practice with harder difficulty quizzes"];
  }

  const updatedQuestions = await db.select().from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.quizId, params.data.id))
    .orderBy(quizQuestionsTable.questionNumber);

  const [updatedQuiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, params.data.id));

  res.json(SubmitQuizResponse.parse({
    score,
    quiz: {
      ...updatedQuiz,
      score,
      questions: updatedQuestions,
    },
    feedback,
    knowledgeGaps,
    suggestions,
  }));
});

export default router;
