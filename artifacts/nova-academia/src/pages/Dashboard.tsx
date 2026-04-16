import { useGetAnalyticsSummary } from "@workspace/api-client-react";
import { Users, MessageSquare, BrainCircuit, TrendingUp, TrendingDown, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { format } from "date-fns";

const SUBJECT_COLORS = ["hsl(222,47%,35%)", "hsl(180,100%,30%)", "hsl(38,92%,50%)", "hsl(262,52%,55%)"];
const RISK_COLORS = {
  Low: "hsl(142,71%,45%)",
  Moderate: "hsl(38,92%,50%)",
  High: "hsl(0,72%,51%)"
};

export default function Dashboard() {
  const { data: summary, isLoading } = useGetAnalyticsSummary();

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-pulse text-muted-foreground">Loading dashboard...</div></div>;
  }

  if (!summary) return null;

  const pieData = [
    { name: "Low", value: summary.riskBreakdown.low, fill: RISK_COLORS.Low },
    { name: "Moderate", value: summary.riskBreakdown.moderate, fill: RISK_COLORS.Moderate },
    { name: "High", value: summary.riskBreakdown.high, fill: RISK_COLORS.High },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Platform Overview</h1>
        <p className="text-muted-foreground mt-1">Real-time academic performance and engagement metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-primary shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Students</p>
                <p className="text-4xl font-mono font-bold text-foreground">{summary.totalStudents}</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg text-primary">
                <Users size={24} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600 font-medium">
              <TrendingUp size={16} className="mr-1" />
              <span>+12% this month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Tutor Sessions</p>
                <p className="text-4xl font-mono font-bold text-foreground">{summary.totalSessions}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <MessageSquare size={24} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600 font-medium">
              <TrendingUp size={16} className="mr-1" />
              <span>+24% this week</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-accent shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Quizzes Taken</p>
                <p className="text-4xl font-mono font-bold text-foreground">{summary.totalQuizzes}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
                <BrainCircuit size={24} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-green-600 font-medium">
              <TrendingUp size={16} className="mr-1" />
              <span>+8% this week</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Platform Avg %</p>
                <p className="text-4xl font-mono font-bold text-foreground">{summary.platformAvgScore}%</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg text-green-600 dark:bg-green-900/30 dark:text-green-400">
                <Activity size={24} />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-red-500 font-medium">
              <TrendingDown size={16} className="mr-1" />
              <span>-2% this month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif">Subject Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.subjectDistribution}>
                  <XAxis dataKey="subject" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {summary.subjectDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={SUBJECT_COLORS[index % SUBJECT_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif">Academic Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  />
                  <Tooltip />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value, entry: any) => (
                      <span className="text-sm font-medium text-foreground ml-2">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {summary.recentActivity.map((activity, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className={`p-2 rounded-full ${
                  activity.type === 'session' ? 'bg-blue-100 text-blue-600' :
                  activity.type === 'quiz' ? 'bg-orange-100 text-orange-600' :
                  'bg-purple-100 text-purple-600'
                }`}>
                  {activity.type === 'session' ? <MessageSquare size={16} /> :
                   activity.type === 'quiz' ? <BrainCircuit size={16} /> :
                   <Activity size={16} />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    <span className="font-bold mr-1">{activity.studentName}</span>
                    {activity.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {format(new Date(activity.timestamp), "MMM d, h:mm a")}
                  </p>
                </div>
                <div className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                  activity.type === 'session' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                  activity.type === 'quiz' ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                  'bg-purple-50 text-purple-700 border border-purple-200'
                }`}>
                  {activity.type}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}