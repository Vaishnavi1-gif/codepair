import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { 
  TrendingUp, 
  Clock, 
  Award, 
  Flame, 
  BookOpen, 
  CheckCircle,
  HelpCircle,
  Sparkles,
  Calendar
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, AreaChart, Area, PieChart, Pie, Cell } from "recharts";
import { DocumentMetadata, QuizCollection } from "../types";

export const ProgressAnalytics: React.FC = () => {
  const { user, userProfile } = useAuth();
  const [docsCount, setDocsCount] = useState(0);
  const [quizzes, setQuizzes] = useState<QuizCollection[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    const loadMetrics = async () => {
      setLoading(true);
      try {
        const qDocs = query(collection(db, "documents"), where("userId", "==", user.uid));
        const qQuizzes = query(collection(db, "quizzes"), where("userId", "==", user.uid));

        const [snapDocs, snapQuizzes] = await Promise.all([
          getDocs(qDocs),
          getDocs(qQuizzes)
        ]);

        setDocsCount(snapDocs.size);
        setQuizzes(snapQuizzes.docs.map(doc => ({ id: doc.id, ...doc.data() } as QuizCollection)));
      } catch (err) {
        console.error("Error loading analytics data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadMetrics();
  }, [user]);

  // Sample data for study focus hours
  const weeklyHoursData = [
    { name: "Mon", focus: 1.5, review: 0.5 },
    { name: "Tue", focus: 2.2, review: 1.0 },
    { name: "Wed", focus: 0.8, review: 0.4 },
    { name: "Thu", focus: 3.5, review: 1.2 },
    { name: "Fri", focus: 2.0, review: 0.8 },
    { name: "Sat", focus: 1.0, review: 1.5 },
    { name: "Sun", focus: 1.8, review: 1.0 }
  ];

  // Quiz scores tracker
  const completedQuizzes = quizzes.filter(q => q.completed);
  const avgQuizScore = completedQuizzes.length > 0
    ? Math.round(completedQuizzes.reduce((sum, q) => sum + (q.score || 0), 0) / completedQuizzes.length)
    : 0;

  const quizScoresData = completedQuizzes.length > 0
    ? completedQuizzes.map((q, idx) => ({ name: `Test ${idx + 1}`, score: q.score || 0 }))
    : [
        { name: "Quiz 1", score: 80 },
        { name: "Quiz 2", score: 92 },
        { name: "Quiz 3", score: 85 }
      ];

  const pieData = [
    { name: "MCQs Completed", value: quizzes.length * 6 || 18, color: "#6366f1" },
    { name: "Flashcards Swiped", value: docsCount * 12 || 24, color: "#a855f7" },
    { name: "Doubts Asked", value: 8, color: "#14b8a6" }
  ];

  // GitHub contributions style contribution grid helper
  const contributions = Array.from({ length: 28 }, (_, i) => ({
    day: i + 1,
    level: i % 4 === 0 ? "high" : i % 3 === 0 ? "mid" : i % 5 === 0 ? "none" : "low"
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Progress Analytics</h2>
        <p className="text-slate-400 text-sm mt-1">Review active study durations, average quiz accuracies, and completed milestones.</p>
      </div>

      {/* Aggregate metrics banners */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Study Focus</span>
            <span className="text-xl font-black">{userProfile?.studyHours || 3} Hours</span>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quiz Accuracy</span>
            <span className="text-xl font-black">{avgQuizScore || userProfile?.avgScore || 0}% avg</span>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Uploaded Guides</span>
            <span className="text-xl font-black">{docsCount} Papers</span>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-xl">
            <Flame className="w-6 h-6 fill-amber-500/10" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Streak</span>
            <span className="text-xl font-black">{userProfile?.streak || 1} Days</span>
          </div>
        </div>
      </div>

      {/* Recharts Graphics */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Core Hours Chart */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold">Focus Duration Allocation</h3>
              <p className="text-slate-400 text-xs mt-0.5">Focus vs. Active Review session comparison</p>
            </div>
            <span className="text-xs font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1 rounded-md">Weekly view</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyHoursData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="focus" fill="#6366f1" radius={[4, 4, 0, 0]} name="Focus Hours" />
                <Bar dataKey="review" fill="#a855f7" radius={[4, 4, 0, 0]} name="Review Hours" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Practice activity distributions */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-6 flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="text-lg font-bold">Concept Retention Distribution</h3>
            <p className="text-slate-400 text-xs">Activities breakdown by volume</p>
          </div>

          <div className="h-44 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {pieData.map((data) => (
              <div key={data.name} className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
                  {data.name}
                </span>
                <span className="font-extrabold">{data.value} items</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Quiz Scores Progression */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-bold">Accuracy Curve</h3>
            <p className="text-slate-400 text-xs">Performance trajectory over successive mock tests</p>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={quizScoresData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip />
                <Area type="monotone" dataKey="score" stroke="#14b8a6" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreGrad)" name="Accuracy %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GitHub style Study grid */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-bold flex items-center gap-1.5">
              <Calendar className="w-5 h-5 text-indigo-500" /> Study Heatmap
            </h3>
            <p className="text-slate-400 text-xs">Active study calendar over the last 28 days</p>
          </div>

          <div className="grid grid-cols-7 gap-2 max-w-[240px] mx-auto pb-4">
            {contributions.map((item) => {
              const bg = 
                item.level === "high" 
                  ? "bg-indigo-600" 
                  : item.level === "mid" 
                  ? "bg-indigo-400" 
                  : item.level === "low" 
                  ? "bg-indigo-100 dark:bg-indigo-950/60" 
                  : "bg-slate-100 dark:bg-slate-800/40";
              
              return (
                <div
                  key={item.day}
                  className={`w-7 h-7 rounded-md ${bg} transition duration-300 hover:scale-110 cursor-pointer`}
                  title={`Day ${item.day}: ${item.level.toUpperCase()} study duration`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider border-t border-slate-100 dark:border-slate-800 pt-4">
            <span>Less focus</span>
            <div className="flex gap-1">
              <span className="w-2.5 h-2.5 rounded bg-slate-100 dark:bg-slate-800/40" />
              <span className="w-2.5 h-2.5 rounded bg-indigo-100 dark:bg-indigo-950/60" />
              <span className="w-2.5 h-2.5 rounded bg-indigo-400" />
              <span className="w-2.5 h-2.5 rounded bg-indigo-600" />
            </div>
            <span>More focus</span>
          </div>
        </div>
      </div>
    </div>
  );
};
