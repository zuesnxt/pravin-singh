import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  ExplainConceptBody,
  ExplainConceptResponse,
  ConceptQuizBody,
  ConceptQuizResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/concepts/explain", async (req, res): Promise<void> => {
  const parsed = ExplainConceptBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const systemPrompt = `You are an expert AI/ML educator. Provide a comprehensive, clear explanation of concepts.
Return ONLY valid JSON with this structure:
{
  "definition": "Clear, precise definition",
  "intuition": "Intuitive explanation without jargon",
  "analogy": "A relatable real-world analogy",
  "workedExample": "A concrete worked example with step-by-step solution",
  "formulas": "Key mathematical formulas or notation (use plain text)",
  "misconceptions": ["Common misconception 1", "Common misconception 2"],
  "relatedConcepts": ["Related concept 1", "Related concept 2", "Related concept 3"]
}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Explain the concept: "${parsed.data.concept}" in the context of ${parsed.data.subject}` },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const explanation = JSON.parse(content);

  res.json(ExplainConceptResponse.parse(explanation));
});

router.post("/concepts/quiz", async (req, res): Promise<void> => {
  const parsed = ConceptQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const systemPrompt = `You are an expert quiz generator. Generate 4-5 multiple choice questions to test understanding of a concept.
Return ONLY valid JSON:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
      "correctAnswer": "A. Option 1",
      "explanation": "Why this answer is correct"
    }
  ]
}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Generate a micro-quiz for the concept: "${parsed.data.concept}"` },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content ?? "{}";
  const quizData = JSON.parse(content);

  res.json(ConceptQuizResponse.parse(quizData));
});

export default router;
