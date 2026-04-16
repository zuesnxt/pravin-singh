import { Switch, Route } from "wouter";
import { Layout } from "@/components/layout/Layout";
import Dashboard from "@/pages/Dashboard";
import Students from "@/pages/Students";
import StudentEnroll from "@/pages/StudentEnroll";
import StudentProfile from "@/pages/StudentProfile";
import TutorChat from "@/pages/TutorChat";
import GenerateQuiz from "@/pages/GenerateQuiz";
import QuizDetail from "@/pages/QuizDetail";
import Courses from "@/pages/Courses";
import CourseDetail from "@/pages/CourseDetail";
import Concepts from "@/pages/Concepts";

function AppRoutes() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        
        <Route path="/students" component={Students} />
        <Route path="/students/new" component={StudentEnroll} />
        <Route path="/students/:id" component={StudentProfile} />
        <Route path="/students/:id/tutor" component={TutorChat} />
        <Route path="/students/:id/quiz/new" component={GenerateQuiz} />
        
        <Route path="/quiz/:id" component={QuizDetail} />
        
        <Route path="/courses" component={Courses} />
        <Route path="/courses/:id" component={CourseDetail} />
        
        <Route path="/concepts" component={Concepts} />
        
        <Route>
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-2xl font-serif font-bold mb-2">Page Under Construction</h2>
              <p className="text-muted-foreground">This section of Nova Academia is currently being built.</p>
            </div>
          </div>
        </Route>
      </Switch>
    </Layout>
  );
}

export default AppRoutes;