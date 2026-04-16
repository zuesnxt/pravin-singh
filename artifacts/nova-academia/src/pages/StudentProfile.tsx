import { useParams, Link } from "wouter";
import { 
  useGetStudent, 
  getGetStudentQueryKey,
  useGetStudentLearningPath, 
  useListStudentSessions, 
  useListStudentQuizzes, 
  useGetStudentAnalytics,
  useGenerateLearningPath
} from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { getSubjectColor, getLevelColor } from "./Students";
import { Brain, MessageSquare, GraduationCap, TrendingUp, AlertTriangle, RefreshCw, Clock, Plus } from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function StudentProfile() {
  const { id } = useParams();
  const studentId = Number(id);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: student, isLoading: loadingStudent } = useGetStudent(studentId, { query: { enabled: !!studentId, queryKey: getGetStudentQueryKey(studentId) } });
  const { data: learningPath } = useGetStudentLearningPath(studentId, { query: { enabled: !!studentId } });
  const { data: sessions } = useListStudentSessions(studentId, { query: { enabled: !!studentId } });
  const { data: quizzes } = useListStudentQuizzes(studentId, { query: { enabled: !!studentId } });
  const { data: analytics } = useGetStudentAnalytics(studentId, { query: { enabled: !!studentId } });

  const generatePath = useGenerateLearningPath();

  if (loadingStudent) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse">Loading profile...</div></div>;
  }

  if (!student) return <div>Student not found</div>;

  const handleGeneratePath = () => {
    generatePath.mutate({ id: studentId }, {
      onSuccess: () => {
        toast({ title: "Learning path generated" });
        queryClient.invalidateQueries({ queryKey: [`/api/students/${studentId}/learning-path`] });
      }
    });
  };

  const getRiskColor = (level: string | undefined) => {
    if (level === "Low") return "bg-green-100 text-green-800 border-green-200";
    if (level === "Moderate") return "bg-orange-100 text-orange-800 border-orange-200";
    if (level === "High") return "bg-red-100 text-red-800 border-red-200";
    return "bg-gray-100 text-gray-800";
  };

  return (
    <div className="space-y-8">
      {/* Header Card */}
      <div className="bg-card border shadow-sm rounded-xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
        
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold border-2 border-primary/20 shrink-0">
          {student.name.substring(0, 2).toUpperCase()}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 mb-2">
            <h1 className="text-3xl font-serif font-bold text-foreground truncate">{student.name}</h1>
            <div className="flex gap-2">
              <Badge variant="outline" className={getSubjectColor(student.subject)}>{student.subject}</Badge>
              <Badge variant="outline" className={getLevelColor(student.currentLevel)}>{student.currentLevel}</Badge>
              {analytics && (
                <Badge variant="outline" className={getRiskColor(analytics.riskLevel)}>
                  {analytics.riskLevel} Risk
                </Badge>
              )}
            </div>
          </div>
          
          <div className="text-sm text-muted-foreground flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="flex items-center gap-1.5"><GraduationCap size={16}/> {student.educationLevel}</span>
            <span className="flex items-center gap-1.5"><Clock size={16}/> {student.availableStudyHoursPerWeek} hrs/week</span>
            <span className="flex items-center gap-1.5"><Brain size={16}/> {student.preferredLearningStyle}</span>
          </div>
          
          <div className="mt-4 text-sm bg-muted/50 p-3 rounded-md border border-border/50">
            <span className="font-semibold text-foreground mr-2">Goal:</span>
            {student.goal}
          </div>
        </div>
        
        <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto">
          <Link href={`/students/${studentId}/tutor`}>
            <Button className="w-full justify-start"><MessageSquare className="mr-2 h-4 w-4" /> AI Tutor Session</Button>
          </Link>
          <Link href={`/students/${studentId}/quiz/new`}>
            <Button variant="outline" className="w-full justify-start"><Brain className="mr-2 h-4 w-4" /> Generate Quiz</Button>
          </Link>
        </div>
      </div>

      <Tabs defaultValue="path" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-8">
          <TabsTrigger value="path">Learning Path</TabsTrigger>
          <TabsTrigger value="sessions">Tutor Sessions</TabsTrigger>
          <TabsTrigger value="quizzes">Quizzes</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="path" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-serif font-bold">Personalized Learning Path</h2>
            <Button variant="outline" onClick={handleGeneratePath} disabled={generatePath.isPending}>
              <RefreshCw className={`mr-2 h-4 w-4 ${generatePath.isPending ? 'animate-spin' : ''}`} />
              {generatePath.isPending ? "Generating..." : "Regenerate Path"}
            </Button>
          </div>

          {!learningPath ? (
            <div className="text-center py-12 bg-card rounded-lg border border-dashed">
              <Brain className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground">No learning path generated</h3>
              <p className="text-muted-foreground mt-1 mb-4">Generate an AI-powered personalized path for this student.</p>
              <Button onClick={handleGeneratePath} disabled={generatePath.isPending}>Generate Now</Button>
            </div>
          ) : (
            <div className="relative border-l-2 border-primary/20 ml-4 md:ml-6 space-y-8 pb-4">
              {learningPath.phases.map((phase, idx) => (
                <div key={idx} className="relative pl-6 md:pl-8">
                  <div className="absolute w-4 h-4 rounded-full bg-background border-2 border-primary -left-[9px] top-1.5" />
                  <Card className="shadow-sm border-muted">
                    <CardHeader className="pb-3 border-b bg-muted/20">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Phase {phase.phaseNumber}</div>
                          <CardTitle className="text-lg font-serif">{phase.title}</CardTitle>
                        </div>
                        <Badge variant="secondary"><Clock className="mr-1 h-3 w-3" /> {phase.studyHours}h</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-4">
                      <div>
                        <div className="text-sm font-medium mb-2">Topics</div>
                        <div className="flex flex-wrap gap-2">
                          {phase.topics.map((t, i) => (
                            <Badge key={i} variant="outline" className="bg-background">{t}</Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-blue-50/50 dark:bg-blue-900/10 p-3 rounded border border-blue-100 dark:border-blue-900/30">
                          <div className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-1 uppercase">Objectives</div>
                          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-2">
                            {phase.learningObjectives.map((obj, i) => <li key={i}>{obj}</li>)}
                          </ul>
                        </div>
                        <div className="bg-orange-50/50 dark:bg-orange-900/10 p-3 rounded border border-orange-100 dark:border-orange-900/30">
                          <div className="text-xs font-semibold text-orange-800 dark:text-orange-300 mb-1 uppercase">Mastery Checkpoint</div>
                          <p className="text-sm text-muted-foreground">{phase.masteryCheckpoint}</p>
                          <div className="mt-2 text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">Practice:</span> {phase.practiceType}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-serif font-bold">Tutor Sessions</h2>
            <Link href={`/students/${studentId}/tutor`}>
              <Button><Plus className="mr-2 h-4 w-4" /> Start Session</Button>
            </Link>
          </div>

          {!sessions?.length ? (
            <div className="text-center py-12 bg-card rounded-lg border border-dashed">
              <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground">No tutor sessions yet</h3>
              <p className="text-muted-foreground mt-1 mb-4">Start an AI tutoring session to help the student learn.</p>
              <Link href={`/students/${studentId}/tutor`}>
                <Button variant="outline">Start First Session</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sessions.map(session => (
                <Link key={session.id} href={`/students/${studentId}/tutor?sessionId=${session.id}`}>
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer shadow-sm h-full flex flex-col">
                    <CardContent className="p-5 flex flex-col flex-1">
                      <div className="flex justify-between items-start mb-3">
                        <Badge variant="outline" className={getSubjectColor(session.subject)}>{session.subject}</Badge>
                        <span className="text-xs text-muted-foreground">{format(new Date(session.updatedAt), "MMM d, yyyy")}</span>
                      </div>
                      <h3 className="font-medium text-foreground mb-4 flex-1 line-clamp-2">{session.topic}</h3>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <MessageSquare className="mr-1.5 h-3.5 w-3.5" />
                        {session.messageCount} messages
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="quizzes" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-serif font-bold">Assessment Quizzes</h2>
            <Link href={`/students/${studentId}/quiz/new`}>
              <Button><Plus className="mr-2 h-4 w-4" /> Generate Quiz</Button>
            </Link>
          </div>

          {!quizzes?.length ? (
            <div className="text-center py-12 bg-card rounded-lg border border-dashed">
              <Brain className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground">No quizzes taken</h3>
              <p className="text-muted-foreground mt-1 mb-4">Assess the student's knowledge with an AI-generated quiz.</p>
              <Link href={`/students/${studentId}/quiz/new`}>
                <Button variant="outline">Create Quiz</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quizzes.map(quiz => (
                <Card key={quiz.id} className="shadow-sm">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className={getSubjectColor(quiz.subject)}>{quiz.subject}</Badge>
                        <Badge variant="secondary" className="text-xs">{quiz.difficulty}</Badge>
                        {quiz.completedAt && <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Completed</Badge>}
                      </div>
                      <h3 className="font-medium text-foreground mb-1">{quiz.topic}</h3>
                      <p className="text-xs text-muted-foreground">{quiz.questionCount} questions • Created {format(new Date(quiz.createdAt), "MMM d")}</p>
                    </div>
                    
                    <div className="flex flex-col items-end gap-3 ml-4">
                      {quiz.score !== null && quiz.score !== undefined ? (
                        <div className="text-2xl font-mono font-bold text-primary">{quiz.score}%</div>
                      ) : (
                        <div className="text-sm font-medium text-muted-foreground bg-muted px-2 py-1 rounded">Pending</div>
                      )}
                      <Link href={`/quiz/${quiz.id}`}>
                        <Button variant="outline" size="sm">View Quiz</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {!analytics ? (
            <div className="text-center py-12 bg-card rounded-lg border">
              <p className="text-muted-foreground">Not enough data to generate analytics.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="shadow-sm">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Exam Readiness</p>
                    <div className="text-4xl font-mono font-bold text-foreground">{analytics.examReadiness}%</div>
                    <div className="w-full bg-muted rounded-full h-2 mt-4">
                      <div className="bg-primary h-2 rounded-full" style={{ width: `${analytics.examReadiness}%` }}></div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="shadow-sm">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Improvement Rate</p>
                    <div className="text-4xl font-mono font-bold text-foreground flex items-center">
                      {analytics.improvementRate > 0 ? "+" : ""}{analytics.improvementRate}%
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 flex items-center">
                      <TrendingUp className="mr-1 h-3 w-3 text-green-500" /> Since last assessment
                    </p>
                  </CardContent>
                </Card>
                
                <Card className={`shadow-sm border-l-4 ${
                  analytics.riskLevel === 'High' ? 'border-l-red-500' :
                  analytics.riskLevel === 'Moderate' ? 'border-l-orange-500' : 'border-l-green-500'
                }`}>
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Risk Level</p>
                    <div className={`text-2xl font-bold ${
                      analytics.riskLevel === 'High' ? 'text-red-600' :
                      analytics.riskLevel === 'Moderate' ? 'text-orange-600' : 'text-green-600'
                    }`}>
                      {analytics.riskLevel}
                    </div>
                    {analytics.riskLevel === 'High' && (
                      <p className="text-xs text-red-500 mt-2 flex items-center">
                        <AlertTriangle className="mr-1 h-3 w-3" /> Intervention required
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-base font-serif">Score History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={analytics.scoreHistory.map((s, i) => ({ attempt: i+1, score: s }))}>
                          <XAxis dataKey="attempt" tickLine={false} axisLine={false} tick={{fontSize: 12}} />
                          <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{fontSize: 12}} />
                          <Tooltip contentStyle={{borderRadius: '8px'}} />
                          <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-6">
                  <Card className="shadow-sm">
                    <CardContent className="p-5">
                      <h3 className="font-semibold text-foreground mb-3 flex items-center"><TrendingUp className="mr-2 h-4 w-4 text-green-500"/> Strengths</h3>
                      <div className="flex flex-wrap gap-2">
                        {analytics.strengths.map((s, i) => (
                          <Badge key={i} variant="outline" className="bg-green-50 text-green-700 border-green-200">{s}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="shadow-sm">
                    <CardContent className="p-5">
                      <h3 className="font-semibold text-foreground mb-3 flex items-center"><AlertTriangle className="mr-2 h-4 w-4 text-red-500"/> Weak Areas</h3>
                      <div className="flex flex-wrap gap-2">
                        {analytics.weakAreas.map((w, i) => (
                          <Badge key={i} variant="outline" className="bg-red-50 text-red-700 border-red-200">{w}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <Card className="shadow-sm bg-primary/5 border-primary/20">
                <CardContent className="p-6">
                  <h3 className="font-serif font-bold text-lg text-primary mb-2">Recommended Study Strategy</h3>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {analytics.weeklyStudyStrategy}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}