import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, studentsTable, sessionsTable, quizzesTable, messagesTable } from "@workspace/db";
import {
  GetStudentAnalyticsParams,
  GetStudentAnalyticsResponse,
  GetAnalyticsSummaryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function computeRisk(examReadiness: number, weakTopicsCount: number, improvementRate: number): string {
  if (examReadiness >= 75 && weakTopicsCount <= 2) return "Low";
  if (examReadiness >= 50 || (improvementRate > 0 && weakTopicsCount <= 4)) return "Moderate";
  return "High";
}

router.get("/students/:id/analytics", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetStudentAnalyticsParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const quizzes = await db.select().from(quizzesTable)
    .where(eq(quizzesTable.studentId, params.data.id))
    .orderBy(quizzesTable.createdAt);

  const completedQuizzes = quizzes.filter((q) => q.score !== null);
  const scores = completedQuizzes.map((q) => parseFloat(String(q.score)));
  const previousScores = (student.previousScores as number[]) ?? [];
  const allScores = [...previousScores, ...scores];

  const avgScore = allScores.length > 0 ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;

  let improvementRate = 0;
  if (allScores.length >= 2) {
    const first = allScores.slice(0, Math.floor(allScores.length / 2));
    const last = allScores.slice(Math.floor(allScores.length / 2));
    const firstAvg = first.reduce((a, b) => a + b, 0) / first.length;
    const lastAvg = last.reduce((a, b) => a + b, 0) / last.length;
    improvementRate = firstAvg > 0 ? ((lastAvg - firstAvg) / firstAvg) * 100 : 0;
  }

  const weakTopics = (student.weakTopics as string[]) ?? [];
  const examReadiness = Math.min(100, avgScore * (1 - weakTopics.length * 0.05));
  const riskLevel = computeRisk(examReadiness, weakTopics.length, improvementRate);

  const strengths = completedQuizzes
    .filter((q) => parseFloat(String(q.score)) >= 75)
    .map((q) => q.topic)
    .filter((t, i, arr) => arr.indexOf(t) === i)
    .slice(0, 5);

  const studyHours = student.availableStudyHoursPerWeek;
  const weeklyStudyStrategy = `Focus ${Math.ceil(studyHours * 0.4)} hours on weak topics, ${Math.ceil(studyHours * 0.3)} hours on practice problems, and ${Math.floor(studyHours * 0.3)} hours on revision each week.`;

  res.json(GetStudentAnalyticsResponse.parse({
    studentId: params.data.id,
    examReadiness: Math.round(examReadiness * 10) / 10,
    improvementRate: Math.round(improvementRate * 10) / 10,
    riskLevel,
    scoreHistory: allScores,
    strengths,
    weakAreas: weakTopics,
    weeklyStudyStrategy,
  }));
});

router.get("/analytics/summary", async (_req, res): Promise<void> => {
  const students = await db.select().from(studentsTable);
  const sessions = await db.select().from(sessionsTable);
  const quizzes = await db.select().from(quizzesTable);

  const totalStudents = students.length;
  const totalSessions = sessions.length;
  const totalQuizzes = quizzes.length;

  const completedQuizzes = quizzes.filter((q) => q.score !== null);
  const platformAvgScore = completedQuizzes.length > 0
    ? completedQuizzes.reduce((sum, q) => sum + parseFloat(String(q.score)), 0) / completedQuizzes.length
    : 0;

  const riskBreakdown = { low: 0, moderate: 0, high: 0 };
  const subjectCounts: Record<string, number> = {};

  for (const student of students) {
    const weakTopics = (student.weakTopics as string[]) ?? [];
    const previousScores = (student.previousScores as number[]) ?? [];
    const avgScore = previousScores.length > 0
      ? previousScores.reduce((a, b) => a + b, 0) / previousScores.length
      : 50;
    const examReadiness = Math.min(100, avgScore * (1 - weakTopics.length * 0.05));
    const risk = computeRisk(examReadiness, weakTopics.length, 0);
    if (risk === "Low") riskBreakdown.low++;
    else if (risk === "Moderate") riskBreakdown.moderate++;
    else riskBreakdown.high++;

    subjectCounts[student.subject] = (subjectCounts[student.subject] ?? 0) + 1;
  }

  const subjectDistribution = Object.entries(subjectCounts).map(([subject, count]) => ({ subject, count }));

  const recentSessions = await db.select({
    id: sessionsTable.id,
    topic: sessionsTable.topic,
    subject: sessionsTable.subject,
    createdAt: sessionsTable.createdAt,
    studentId: sessionsTable.studentId,
  }).from(sessionsTable).orderBy(desc(sessionsTable.createdAt)).limit(3);

  const recentQuizzes = await db.select({
    id: quizzesTable.id,
    topic: quizzesTable.topic,
    score: quizzesTable.score,
    createdAt: quizzesTable.createdAt,
    studentId: quizzesTable.studentId,
  }).from(quizzesTable).orderBy(desc(quizzesTable.createdAt)).limit(3);

  const recentActivity = [
    ...recentSessions.map((s) => {
      const student = students.find((st) => st.id === s.studentId);
      return {
        type: "session" as const,
        description: `AI Tutor session on ${s.topic}`,
        studentName: student?.name ?? "Unknown",
        timestamp: typeof s.createdAt === "string" ? s.createdAt : new Date(s.createdAt).toISOString(),
      };
    }),
    ...recentQuizzes.map((q) => {
      const student = students.find((st) => st.id === q.studentId);
      return {
        type: "quiz" as const,
        description: `Quiz on ${q.topic}${q.score !== null ? ` — ${parseFloat(String(q.score)).toFixed(0)}%` : ""}`,
        studentName: student?.name ?? "Unknown",
        timestamp: typeof q.createdAt === "string" ? q.createdAt : new Date(q.createdAt).toISOString(),
      };
    }),
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 6);

  res.json(GetAnalyticsSummaryResponse.parse({
    totalStudents,
    totalSessions,
    totalQuizzes,
    platformAvgScore: Math.round(platformAvgScore * 10) / 10,
    riskBreakdown,
    subjectDistribution,
    recentActivity,
  }));
});

export default router;
