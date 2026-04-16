import { useState } from "react";
import { useExplainConcept, useConceptQuiz } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Search, Lightbulb, Calculator, AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

export default function Concepts() {
  const [query, setQuery] = useState("");
  const explainConcept = useExplainConcept();
  const conceptQuiz = useConceptQuiz();
  
  const [quizActive, setQuizActive] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setQuizActive(false);
    setQuizSubmitted(false);
    setQuizAnswers({});
    
    explainConcept.mutate({ data: { concept: query, subject: "Machine Learning" } }); // Subject is required by API, hardcoding or we could add a selector. The prompt didn't specify a selector for Concepts, just search input.
  };

  const handleTestKnowledge = () => {
    setQuizActive(true);
    conceptQuiz.mutate({ data: { concept: query } });
  };

  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
  };

  const explanation = explainConcept.data;
  const quizData = conceptQuiz.data;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-4 mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
          <Brain className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl font-serif font-bold text-foreground">Concept Explorer</h1>
        <p className="text-lg text-muted-foreground">Deep dive into any AI, Machine Learning, or mathematical concept to generate intuitive explanations and analogies.</p>
        
        <form onSubmit={handleSearch} className="relative mt-8 group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <Input 
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Explore any AI/ML concept (e.g. Transformers, Backpropagation, Gradient Descent)..." 
            className="pl-11 pr-32 h-14 text-lg rounded-full border-2 shadow-sm focus-visible:ring-0 focus-visible:border-primary"
          />
          <div className="absolute inset-y-0 right-1.5 flex items-center">
            <Button type="submit" disabled={explainConcept.isPending || !query.trim()} className="rounded-full px-6 h-11 bg-sidebar text-sidebar-foreground hover:bg-sidebar/90">
              {explainConcept.isPending ? "Exploring..." : "Explore"}
            </Button>
          </div>
        </form>
      </div>

      {explanation && !quizActive && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="border-t-4 border-t-primary shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl font-serif">Definition: {query}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg leading-relaxed text-foreground">{explanation.definition}</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-sm bg-blue-50/50 border-blue-100 dark:bg-blue-900/10 dark:border-blue-900/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center text-blue-800 dark:text-blue-300">
                  <Lightbulb className="mr-2 h-4 w-4" /> Intuition & Analogy
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-foreground/80 leading-relaxed"><span className="font-semibold text-blue-900 dark:text-blue-200">Intuition:</span> {explanation.intuition}</p>
                <div className="h-px w-full bg-blue-200 dark:bg-blue-800/50"></div>
                <p className="text-sm text-foreground/80 leading-relaxed italic border-l-2 border-blue-300 pl-3">"{explanation.analogy}"</p>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center text-foreground">
                  <Calculator className="mr-2 h-4 w-4 text-primary" /> Worked Example
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">{explanation.workedExample}</p>
                {explanation.formulas && (
                  <div className="mt-4 p-3 bg-muted rounded font-mono text-sm text-center border overflow-x-auto">
                    {explanation.formulas}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center text-foreground">
                  <AlertTriangle className="mr-2 h-4 w-4 text-red-500" /> Common Misconceptions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {explanation.misconceptions.map((m, i) => (
                    <li key={i} className="flex items-start text-sm">
                      <span className="text-red-500 mr-2 font-bold">•</span>
                      <span className="text-muted-foreground">{m}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-dashed">
              <CardHeader className="pb-2">
                <CardTitle className="text-base text-muted-foreground">Related Concepts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {explanation.relatedConcepts.map((rc, i) => (
                    <Badge 
                      key={i} 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                      onClick={() => { setQuery(rc); explainConcept.mutate({ data: { concept: rc, subject: "Machine Learning" } }); }}
                    >
                      {rc}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-center pt-6">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground text-base px-8 h-14 rounded-full shadow-lg" onClick={handleTestKnowledge}>
              Test Your Knowledge <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      )}

      {quizActive && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-serif font-bold flex items-center">
              <BrainCircuit className="mr-2 h-6 w-6 text-accent" /> Concept Check: {query}
            </h2>
            <Button variant="ghost" onClick={() => setQuizActive(false)}>Back to Explanation</Button>
          </div>

          {conceptQuiz.isPending ? (
            <div className="text-center py-12"><div className="animate-pulse text-muted-foreground">Generating micro-quiz...</div></div>
          ) : quizData ? (
            <div className="space-y-6">
              {quizData.questions.map((q, idx) => (
                <Card key={idx} className={`shadow-sm transition-colors ${quizSubmitted ? (quizAnswers[idx] === q.correctAnswer ? 'border-green-200 bg-green-50/10' : 'border-red-200 bg-red-50/10') : ''}`}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-medium">{idx + 1}. {q.question}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup 
                      value={quizAnswers[idx] || ""} 
                      onValueChange={(val) => setQuizAnswers(prev => ({...prev, [idx]: val}))}
                      className="space-y-2"
                      disabled={quizSubmitted}
                    >
                      {q.options.map((opt, i) => (
                        <div key={i} className="flex items-center space-x-3 bg-muted/30 p-3 rounded-md border border-transparent hover:border-border transition-colors">
                          <RadioGroupItem value={opt} id={`cq${idx}-opt${i}`} />
                          <Label htmlFor={`cq${idx}-opt${i}`} className="flex-1 cursor-pointer font-normal">{opt}</Label>
                        </div>
                      ))}
                    </RadioGroup>

                    {quizSubmitted && (
                      <div className="mt-4 pt-4 border-t space-y-2">
                        <div className="flex items-start gap-2">
                          {quizAnswers[idx] === q.correctAnswer ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                          ) : (
                            <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
                          )}
                          <div>
                            <p className={`text-sm font-medium ${quizAnswers[idx] === q.correctAnswer ? 'text-green-700' : 'text-red-700'}`}>
                              {quizAnswers[idx] === q.correctAnswer ? "Correct!" : `Incorrect. The correct answer is: ${q.correctAnswer}`}
                            </p>
                            <p className="text-sm text-muted-foreground mt-1">{q.explanation}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}

              {!quizSubmitted && (
                <div className="flex justify-end">
                  <Button size="lg" onClick={handleQuizSubmit} disabled={Object.keys(quizAnswers).length < quizData.questions.length}>
                    Submit Answers
                  </Button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}