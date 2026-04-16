import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLocation } from "wouter";
import { useCreateStudent } from "@workspace/api-client-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const studentSchema = z.object({
  name: z.string().min(2, "Name is required"),
  age: z.coerce.number().min(10, "Age must be at least 10"),
  educationLevel: z.string().min(1, "Education level is required"),
  subject: z.string().min(1, "Primary subject is required"),
  currentLevel: z.string().min(1, "Current proficiency is required"),
  examDate: z.string().optional(),
  goal: z.string().min(5, "Academic goal is required"),
  weakTopics: z.string().min(1, "At least one weak topic is required"),
  previousScores: z.string(),
  preferredLearningStyle: z.string().min(1, "Learning style is required"),
  availableStudyHoursPerWeek: z.coerce.number().min(1, "Must dedicate at least 1 hour"),
});

export default function StudentEnroll() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createStudent = useCreateStudent();

  const form = useForm<z.infer<typeof studentSchema>>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "",
      age: 18,
      educationLevel: "",
      subject: "",
      currentLevel: "",
      examDate: "",
      goal: "",
      weakTopics: "",
      previousScores: "",
      preferredLearningStyle: "",
      availableStudyHoursPerWeek: 10,
    },
  });

  const onSubmit = (data: z.infer<typeof studentSchema>) => {
    const weakTopics = data.weakTopics.split(",").map(t => t.trim()).filter(Boolean);
    const previousScores = data.previousScores.split(",").map(s => Number(s.trim())).filter(n => !isNaN(n));

    createStudent.mutate(
      {
        data: {
          ...data,
          weakTopics,
          previousScores,
        }
      },
      {
        onSuccess: (student) => {
          toast({ title: "Student enrolled successfully" });
          setLocation(`/students/${student.id}`);
        },
        onError: (err) => {
          toast({ title: "Failed to enroll student", variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Enroll Student</h1>
        <p className="text-muted-foreground mt-1">Add a new student to your roster to begin tracking their progress.</p>
      </div>

      <div className="bg-card border shadow-sm rounded-lg p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Sarah Jenkins" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="educationLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Education Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="High School">High School</SelectItem>
                        <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                        <SelectItem value="Graduate">Graduate</SelectItem>
                        <SelectItem value="Postgraduate">Postgraduate</SelectItem>
                        <SelectItem value="Professional">Professional</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Subject</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select subject" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Machine Learning">Machine Learning</SelectItem>
                        <SelectItem value="Deep Learning">Deep Learning</SelectItem>
                        <SelectItem value="Natural Language Processing">Natural Language Processing</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="currentLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Proficiency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select proficiency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="examDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Exam Date (Optional)</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="preferredLearningStyle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Learning Style</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select style" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Visual">Visual</SelectItem>
                        <SelectItem value="Auditory">Auditory</SelectItem>
                        <SelectItem value="Reading-Writing">Reading/Writing</SelectItem>
                        <SelectItem value="Kinesthetic">Kinesthetic</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="availableStudyHoursPerWeek"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weekly Study Hours</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="goal"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Academic Goal</FormLabel>
                  <FormControl>
                    <Textarea placeholder="What does the student want to achieve?" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="weakTopics"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Weak Topics (comma-separated)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Calculus, Linear Algebra" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="previousScores"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Previous Scores (comma-separated %)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. 85, 92, 78" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-4 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setLocation("/students")}>
                Cancel
              </Button>
              <Button type="submit" disabled={createStudent.isPending}>
                {createStudent.isPending ? "Enrolling..." : "Enroll Student"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}