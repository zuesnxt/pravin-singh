import { useState } from "react";
import { Link } from "wouter";
import { useListCourses } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, BookOpen, Layers } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function getCourseSubjectColor(subject: string) {
  if (subject.includes("Machine Learning")) return "bg-blue-600";
  if (subject.includes("Deep Learning")) return "bg-purple-600";
  if (subject.includes("Natural Language")) return "bg-teal-600";
  return "bg-slate-600";
}

export default function Courses() {
  const { data: courses, isLoading } = useListCourses();
  const [activeTab, setActiveTab] = useState("all");

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse">Loading courses...</div></div>;
  }

  const subjects = Array.from(new Set((courses || []).map(c => c.subject)));
  const filteredCourses = activeTab === "all" ? courses : courses?.filter(c => c.subject === activeTab);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Course Catalog</h1>
        <p className="text-muted-foreground mt-1">Structured academic curriculums and learning modules.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6 h-auto flex-wrap">
          <TabsTrigger value="all" className="px-4 py-2">All Subjects</TabsTrigger>
          {subjects.map(subject => (
            <TabsTrigger key={subject} value={subject} className="px-4 py-2">{subject}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredCourses?.map(course => (
          <Link key={course.id} href={`/courses/${course.id}`}>
            <Card className="h-full hover:shadow-md transition-shadow cursor-pointer border overflow-hidden flex flex-col group">
              <div className={`h-2 w-full ${getCourseSubjectColor(course.subject)}`} />
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="text-xs uppercase tracking-wider">{course.subject}</Badge>
                  <Badge variant="secondary" className="text-xs">{course.level}</Badge>
                </div>
                <CardTitle className="font-serif text-xl group-hover:text-primary transition-colors line-clamp-2">{course.title}</CardTitle>
                <CardDescription className="line-clamp-3 mt-2 text-sm">{course.description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto pt-4 flex flex-col gap-4">
                <div className="flex flex-wrap gap-1">
                  {course.tags.slice(0, 3).map(tag => (
                    <Badge key={tag} variant="secondary" className="bg-muted text-muted-foreground text-[10px]">
                      {tag}
                    </Badge>
                  ))}
                  {course.tags.length > 3 && <Badge variant="secondary" className="bg-muted text-[10px]">+{course.tags.length - 3}</Badge>}
                </div>
                <div className="flex items-center justify-between text-xs font-medium text-muted-foreground border-t pt-4">
                  <span className="flex items-center"><Clock className="mr-1 h-3.5 w-3.5" /> {course.totalHours} hrs</span>
                  <span className="flex items-center"><Layers className="mr-1 h-3.5 w-3.5" /> {course.topicCount} topics</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}