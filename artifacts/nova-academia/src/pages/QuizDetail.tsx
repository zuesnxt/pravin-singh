import { useState } from "react";
import { useParams } from "wouter";
import { useGetQuiz, useSubmitQuiz, getGetQuizQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle, BrainCircuit, AlertTriangle, ArrowRight } from "lucide-react";
import { getSubjectColor } from "./Students";

export default function QuizDetail() {
  const { id } = useParams();
  const quizId = Number(id);
  const queryClient = useQueryClient();
  const submitQuiz = useSubmitQuiz();
  
  const { data: quiz, isLoading } = useGetQuiz(quizId, {
    query: { enabled: !!quizId, queryKey: getGetQuizQueryKey(quizId) }
  });

  const [answers, setAnswers] = useState<Record<number, string>>({});

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse">Loading quiz...</div></div>;
  }

  if (!quiz) return <div>Quiz not found</div>;

  const isCompleted = quiz.score !== null && quiz.score !== undefined;

  const handleSubmit = () => {
    const formattedAnswers = Object.entries(answers).map(([qId, ans]) => ({
      questionId: Number(qId),
      answer: ans
    }));

    submitQuiz.mutate(
      { id: quizId, data: { answers: formattedAnswers } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetQuizQueryKey(quizId) });
        }
      }
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-card border shadow-sm rounded-xl p-6 border-t-4 border-t-accent">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className={getSubjectColor(quiz.subject)}>{quiz.subject}</Badge>
              <Badge variant="secondary">{quiz.difficulty}</Badge>
            </div>
            <h1 className="text-3xl font-serif font-bold text-foreground">{quiz.topic}</h1>
            <p className="text-muted-foreground mt-1">{quiz.questionCount} questions total</p>
          </div>
          
          {isCompleted && (
            <div className="flex flex-col items-end">
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Final Score</span>
              <div className={`text-4xl font-mono font-bold ${quiz.score! >= 70 ? 'text-green-600' : quiz.score! >= 50 ? 'text-orange-500' : 'text-red-600'}`}>
                {quiz.score}%
              </div>
            </div>
          )}
        </div>
      </div>

      {isCompleted && submitQuiz.data && (
        <Card className="border-primary/20 bg-primary/5 shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif flex items-center text-primary">
              <BrainCircuit className="mr-2 h-5 w-5" /> AI Feedback Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm leading-relaxed">{submitQuiz.data.feedback || "Assessment complete. Review your answers below."}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-bold text-red-600 uppercase tracking-wider mb-3 flex items-center"><AlertTriangle className="mr-1.5 h-4 w-4" /> Knowledge Gaps</h4>
                <div className="flex flex-wrap gap-2">
                  {(submitQuiz.data.knowledgeGaps || []).map((gap: string, i: number) => (
                    <Badge key={i} variant="outline" className="bg-red-50 text-red-700 border-red-200">{gap}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-bold text-green-600 uppercase tracking-wider mb-3 flex items-center"><CheckCircle2 className="mr-1.5 h-4 w-4" /> Suggestions</h4>
                <div className="flex flex-wrap gap-2">
                  {(submitQuiz.data.suggestions || []).map((sugg: string, i: number) => (
                    <Badge key={i} variant="outline" className="bg-green-50 text-green-700 border-green-200">{sugg}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
        {quiz.questions.map((q, idx) => (
          <Card key={q.id} className={`shadow-sm ${isCompleted ? (q.isCorrect === "true" ? 'border-green-200 bg-green-50/10' : 'border-red-200 bg-red-50/10') : ''}`}>
            <CardHeader className="pb-3 flex flex-row items-start justify-between">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Question {idx + 1} <span className="text-muted-foreground/40 px-2">•</span> {q.section}</div>
                <CardTitle className="text-lg font-medium leading-snug">{q.question}</CardTitle>
              </div>
              <Badge variant="outline" className="shrink-0">{q.marks} pts</Badge>
            </CardHeader>
            <CardContent>
              {!isCompleted ? (
                q.options && q.options.length > 0 ? (
                  <RadioGroup 
                    value={answers[q.id] || ""} 
                    onValueChange={(val) => setAnswers(prev => ({...prev, [q.id]: val}))}
                    className="space-y-3 mt-2"
                  >
                    {q.options.map((opt, i) => (
                      <div key={i} className="flex items-center space-x-3 bg-muted/30 p-3 rounded-md border border-transparent hover:border-border transition-colors">
                        <RadioGroupItem value={opt} id={`q${q.id}-opt${i}`} />
                        <Label htmlFor={`q${q.id}-opt${i}`} className="flex-1 cursor-pointer font-normal">{opt}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                ) : (
                  <Textarea 
                    placeholder="Type your answer here..." 
                    className="min-h-[100px] mt-2"
                    value={answers[q.id] || ""}
                    onChange={e => setAnswers(prev => ({...prev, [q.id]: e.target.value}))}
                  />
                )
              ) : (
                <div className="space-y-4 mt-2">
                  <div className="p-3 bg-muted/30 rounded-md border text-sm">
                    <span className="font-semibold text-muted-foreground block mb-1">Your Answer:</span>
                    <span className={q.isCorrect === "true" ? "text-green-700 font-medium" : "text-red-700"}>
                      {q.userAnswer || answers[q.id] || "No answer provided"}
                    </span>
                  </div>
                  
                  {q.isCorrect === "false" && q.correctAnswer && (
                    <div className="p-3 bg-green-50/50 rounded-md border border-green-100 text-sm">
                      <span className="font-semibold text-green-800 block mb-1 flex items-center"><CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Correct Answer:</span>
                      <span className="text-green-700">{q.correctAnswer}</span>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {!isCompleted && (
        <div className="flex justify-end pt-4">
          <Button onClick={handleSubmit} disabled={submitQuiz.isPending} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
            {submitQuiz.isPending ? "Submitting..." : "Submit Assessment"} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}