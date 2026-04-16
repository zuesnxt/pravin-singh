import { useState } from "react";
import { Link } from "wouter";
import { useListStudents } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, UserCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function getSubjectColor(subject: string) {
  if (subject.includes("Machine Learning")) return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300";
  if (subject.includes("Deep Learning")) return "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300";
  if (subject.includes("Natural Language")) return "bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300";
  return "bg-gray-100 text-gray-800 border-gray-200";
}

export function getLevelColor(level: string) {
  if (level === "Beginner") return "bg-orange-50 text-orange-700 border-orange-200";
  if (level === "Intermediate") return "bg-blue-50 text-blue-700 border-blue-200";
  if (level === "Advanced") return "bg-purple-50 text-purple-700 border-purple-200";
  return "bg-gray-50 text-gray-700 border-gray-200";
}

export default function Students() {
  const { data: students, isLoading } = useListStudents();
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse">Loading students...</div></div>;
  }

  const filteredStudents = (students || []).filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchesSubject = subjectFilter === "all" || s.subject === subjectFilter;
    const matchesLevel = levelFilter === "all" || s.currentLevel === levelFilter;
    return matchesSearch && matchesSubject && matchesLevel;
  });

  const subjects = Array.from(new Set((students || []).map(s => s.subject)));
  const levels = Array.from(new Set((students || []).map(s => s.currentLevel)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Student Roster</h1>
          <p className="text-muted-foreground mt-1">
            {students?.length || 0} enrolled students across {subjects.length} subjects
          </p>
        </div>
        <Link href="/students/new">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="mr-2 h-4 w-4" /> Enroll Student
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {subjects.map(sub => (
          <Badge key={sub} variant="outline" className={getSubjectColor(sub)}>
            {sub}
          </Badge>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6 bg-card p-4 rounded-lg border shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search students by name..." 
            className="pl-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select value={subjectFilter} onValueChange={setSubjectFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Subjects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {subjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-48">
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Levels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {levels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b uppercase tracking-wider text-xs">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Level</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredStudents.map(student => (
                <tr key={student.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold uppercase border">
                        {student.name.substring(0, 2)}
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">{student.name}</div>
                        <div className="text-xs text-muted-foreground">{student.educationLevel} • Age {student.age}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className={getSubjectColor(student.subject)}>{student.subject}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className={getLevelColor(student.currentLevel)}>{student.currentLevel}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs text-muted-foreground">
                      {student.weakTopics.length} weak areas<br/>
                      {student.availableStudyHoursPerWeek} hrs/wk
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/students/${student.id}`}>
                      <Button variant="outline" size="sm">
                        View Profile
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    No students found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}