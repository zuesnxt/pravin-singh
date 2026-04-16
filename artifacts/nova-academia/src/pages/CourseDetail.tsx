import { useParams } from "wouter";
import { 
  useGetCourse, 
  useGetStudentProgress, 
  useUpdateTopicProgress,
  useListStudents,
  getGetStudentProgressQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Clock, Layers, BookOpen, GraduationCap } from "lucide-react";
import { getCourseSubjectColor } from "./Courses";
import { useQueryClient } from "@tanstack/react-query";

export default function CourseDetail() {
  const { id } = useParams();
  const courseId = Number(id);
  const queryClient = useQueryClient();

  // Get a default student for progress tracking (using first student for demo purposes)
  const { data: students } = useListStudents();
  const studentId = students?.[0]?.id;

  const { data: course, isLoading: loadingCourse } = useGetCourse(courseId, { query: { enabled: !!courseId } });
  const { data: progressData } = useGetStudentProgress(studentId || 0, { query: { enabled: !!studentId } });
  const updateProgress = useUpdateTopicProgress();

  if (loadingCourse) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse">Loading course...</div></div>;
  }

  if (!course) return <div>Course not found</div>;

  const courseProgress = progressData?.filter(p => p.courseId === courseId) || [];
  const completedTopics = courseProgress.filter(p => p.status === "completed").length;
  const progressPercent = course.topicCount > 0 ? Math.round((completedTopics / course.topicCount) * 100) : 0;

  const handleToggleTopic = (topicKey: string, isCompleted: boolean) => {
    if (!studentId) return;
    
    updateProgress.mutate(
      { 
        id: studentId, 
        data: { 
          courseId, 
          status: isCompleted ? "not_started" : "completed" 
        } 
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetStudentProgressQueryKey(studentId) });
        }
      }
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Hero Header */}
      <div className="bg-card border shadow-sm rounded-xl overflow-hidden">
        <div className={`h-3 w-full ${getCourseSubjectColor(course.subject)}`} />
        <div className="p-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Badge variant="outline" className="uppercase tracking-wider">{course.subject}</Badge>
            <Badge variant="secondary">{course.level}</Badge>
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4 leading-tight">{course.title}</h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-6 max-w-3xl">{course.description}</p>
          
          <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
            <div className="flex items-center text-muted-foreground"><Clock className="mr-2 h-4 w-4 text-primary" /> {course.totalHours} Hours</div>
            <div className="flex items-center text-muted-foreground"><Layers className="mr-2 h-4 w-4 text-primary" /> {course.topicCount} Topics</div>
            <div className="flex items-center text-muted-foreground"><BookOpen className="mr-2 h-4 w-4 text-primary" /> {course.modules.length} Modules</div>
          </div>
        </div>
        
        {/* Progress Bar Area */}
        <div className="bg-muted/30 p-6 border-t flex flex-col md:flex-row items-center gap-6">
          <div className="shrink-0 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <GraduationCap size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">{progressPercent}% Completed</p>
              <p className="text-xs text-muted-foreground">{completedTopics} of {course.topicCount} topics</p>
            </div>
          </div>
          <div className="flex-1 w-full">
            <Progress value={progressPercent} className="h-2.5 w-full bg-border" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <h2 className="text-xl font-serif font-bold">Course Syllabus</h2>
          <Accordion type="multiple" defaultValue={[course.modules[0]?.id]} className="space-y-4">
            {course.modules.map((module, idx) => (
              <AccordionItem key={module.id} value={module.id} className="bg-card border rounded-lg px-2 shadow-sm data-[state=open]:border-primary/30 transition-colors">
                <AccordionTrigger className="hover:no-underline py-4 px-2">
                  <div className="flex flex-col items-start text-left">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Module {idx + 1}</span>
                    <span className="font-serif text-lg">{module.title}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-2 pb-4">
                  <div className="space-y-1 mt-2">
                    {module.topics.map((topic) => {
                      const progress = courseProgress.find(p => p.topicKey === topic.key);
                      const isCompleted = progress?.status === "completed";
                      
                      return (
                        <div key={topic.key} className="flex items-center space-x-3 p-3 rounded-md hover:bg-muted/50 transition-colors group">
                          <Checkbox 
                            id={topic.key} 
                            checked={isCompleted}
                            onCheckedChange={() => handleToggleTopic(topic.key, isCompleted)}
                            disabled={!studentId || updateProgress.isPending}
                            className={isCompleted ? "data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600" : ""}
                          />
                          <label 
                            htmlFor={topic.key}
                            className={`text-sm flex-1 cursor-pointer font-medium transition-colors ${isCompleted ? 'text-muted-foreground line-through' : 'text-foreground group-hover:text-primary'}`}
                          >
                            {topic.title}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        
        <div className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-serif">Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {course.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="bg-muted font-normal">{tag}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
          
          {studentId ? (
            <Card className="shadow-sm bg-primary/5 border-primary/20">
              <CardContent className="p-5 flex items-start gap-3">
                <GraduationCap className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Tracking progress for</p>
                  <p className="text-xs text-muted-foreground">{students?.find(s => s.id === studentId)?.name}</p>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}