import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { collection, query, where, getDocs, limit, orderBy } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { 
  FileText, 
  Layers, 
  BrainCircuit, 
  Clock, 
  Flame, 
  TrendingUp, 
  Plus, 
  Search,
  Bell,
  ArrowRight,
  Sparkles,
  BookOpen
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import { DocumentMetadata, SmartNote, DocumentSummary, FlashcardCollection, QuizCollection, AppNotification } from "../types";

export const Dashboard: React.FC = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Stats State
  const [docsCount, setDocsCount] = useState(0);
  const [summariesCount, setSummariesCount] = useState(0);
  const [notesCount, setNotesCount] = useState(0);
  const [quizzesCount, setQuizzesCount] = useState(0);
  const [flashcardsCount, setFlashcardsCount] = useState(0);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [recentDocs, setRecentDocs] = useState<DocumentMetadata[]>([]);

  // Search Results State
  const [searchResults, setSearchResults] = useState<{
    docs: DocumentMetadata[];
    notes: SmartNote[];
  } | null>(null);

  useEffect(() => {
    if (!user) return;

    const loadDashboardData = async () => {
      setLoading(true);
      try {
        const qDocs = query(collection(db, "documents"), where("userId", "==", user.uid));
        const qSummaries = query(collection(db, "summaries"), where("userId", "==", user.uid));
        const qNotes = query(collection(db, "notes"), where("userId", "==", user.uid));
        const qQuizzes = query(collection(db, "quizzes"), where("userId", "==", user.uid));
        const qFlashcards = query(collection(db, "flashcards"), where("userId", "==", user.uid));
        const qNotifs = query(collection(db, "notifications"), where("userId", "==", user.uid), orderBy("createdAt", "desc"), limit(4));
        const qRecentDocs = query(collection(db, "documents"), where("userId", "==", user.uid), orderBy("createdAt", "desc"), limit(3));

        const [
          snapDocs, 
          snapSummaries, 
          snapNotes, 
          snapQuizzes, 
          snapFlashcards, 
          snapNotifs,
          snapRecent
        ] = await Promise.all([
          getDocs(qDocs),
          getDocs(qSummaries),
          getDocs(qNotes),
          getDocs(qQuizzes),
          getDocs(qFlashcards),
          getDocs(qNotifs).catch(() => null), // fail-safe if index isn't built yet
          getDocs(qRecentDocs).catch(() => null)
        ]);

        setDocsCount(snapDocs.size);
        setSummariesCount(snapSummaries.size);
        setNotesCount(snapNotes.size);
        setQuizzesCount(snapQuizzes.size);
        setFlashcardsCount(snapFlashcards.size);

        if (snapNotifs) {
          setNotifications(snapNotifs.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification)));
        }

        if (snapRecent) {
          setRecentDocs(snapRecent.docs.map(doc => ({ id: doc.id, ...doc.data() } as DocumentMetadata)));
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !user) {
      setSearchResults(null);
      return;
    }

    try {
      // Direct simple queries (note: Firestore doesn't do fuzzy client matches easily, so we fetch and filter locally)
      const qDocs = query(collection(db, "documents"), where("userId", "==", user.uid));
      const qNotes = query(collection(db, "notes"), where("userId", "==", user.uid));

      const [snapDocs, snapNotes] = await Promise.all([
        getDocs(qDocs),
        getDocs(qNotes)
      ]);

      const matchedDocs = snapDocs.docs
        .map(d => ({ id: d.id, ...d.data() } as DocumentMetadata))
        .filter(d => d.title.toLowerCase().includes(searchQuery.toLowerCase()) || d.extractedText.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchedNotes = snapNotes.docs
        .map(n => ({ id: n.id, ...n.data() } as SmartNote))
        .filter(n => n.notesText.toLowerCase().includes(searchQuery.toLowerCase()));

      setSearchResults({ docs: matchedDocs, notes: matchedNotes });
    } catch (err) {
      console.error("Search failure:", err);
    }
  };

  const chartData = [
    { name: "Mon", hours: 1.2 },
    { name: "Tue", hours: 2.1 },
    { name: "Wed", hours: 0.8 },
    { name: "Thu", hours: 3.4 },
    { name: "Fri", hours: 2.5 },
    { name: "Sat", hours: 1.0 },
    { name: "Sun", hours: 1.8 }
  ];

  return (
    <div className="space-y-8">
      {/* Search Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Study Workspace</h2>
          <p className="text-slate-400 text-sm mt-1">Welcome back, {userProfile?.name}! Access your personalized AI dashboards.</p>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearch} className="relative w-full md:max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (e.target.value === "") setSearchResults(null);
            }}
            placeholder="Search documents, notes, questions..."
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400 transition"
          />
          <button type="submit" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Global Search Results overlay */}
      {searchResults && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-950/50 rounded-3xl shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="text-indigo-500 w-5 h-5" /> Search Results for "{searchQuery}"
            </h3>
            <button onClick={() => { setSearchQuery(""); setSearchResults(null); }} className="text-xs text-indigo-500 hover:underline">Clear Search</button>
          </div>
          {searchResults.docs.length === 0 && searchResults.notes.length === 0 ? (
            <p className="text-sm text-slate-500">No matches found for that keyword.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Documents Matched ({searchResults.docs.length})</h4>
                <div className="space-y-2">
                  {searchResults.docs.map(doc => (
                    <div key={doc.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                      <span className="text-sm font-semibold truncate max-w-[200px]">{doc.title}</span>
                      <Link to="/dashboard/ai-notes" className="text-xs text-indigo-500 flex items-center gap-1 hover:underline">Open Notes <ArrowRight className="w-3 h-3" /></Link>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Notes Matched ({searchResults.notes.length})</h4>
                <div className="space-y-2">
                  {searchResults.notes.map(note => (
                    <div key={note.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center">
                      <span className="text-sm font-semibold truncate max-w-[200px]">Lecture Notes</span>
                      <Link to="/dashboard/ai-notes" className="text-xs text-indigo-500 flex items-center gap-1 hover:underline">Open <ArrowRight className="w-3 h-3" /></Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Grid of study stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col gap-1.5">
          <div className="flex justify-between items-start text-indigo-500">
            <BookOpen className="w-5 h-5" />
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Docs</span>
          </div>
          <span className="text-2xl font-extrabold">{docsCount}</span>
          <span className="text-xs text-slate-400 mt-1">Uploaded material</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col gap-1.5">
          <div className="flex justify-between items-start text-purple-500">
            <Layers className="w-5 h-5" />
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Flashcards</span>
          </div>
          <span className="text-2xl font-extrabold">{flashcardsCount * 10}</span>
          <span className="text-xs text-slate-400 mt-1">Spaced Repetition</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col gap-1.5">
          <div className="flex justify-between items-start text-emerald-500">
            <BrainCircuit className="w-5 h-5" />
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Quizzes</span>
          </div>
          <span className="text-2xl font-extrabold">{quizzesCount}</span>
          <span className="text-xs text-slate-400 mt-1">Score: {userProfile?.avgScore || 0}% avg</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col gap-1.5">
          <div className="flex justify-between items-start text-amber-500 animate-pulse">
            <Flame className="w-5 h-5 fill-amber-500" />
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Streak</span>
          </div>
          <span className="text-2xl font-extrabold">{userProfile?.streak || 1} Days</span>
          <span className="text-xs text-slate-400 mt-1">Learning streak</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col gap-1.5 col-span-2 md:col-span-1">
          <div className="flex justify-between items-start text-sky-500">
            <Clock className="w-5 h-5" />
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Study Hours</span>
          </div>
          <span className="text-2xl font-extrabold">{userProfile?.studyHours || 3}h</span>
          <span className="text-xs text-slate-400 mt-1">Active learning</span>
        </div>
      </div>

      {/* Main layout sections: Analytics & Actions */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Progress Analytics Left/Center */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold">Weekly Study Analytics</h3>
              <p className="text-slate-400 text-xs mt-0.5">Average focus time per day</p>
            </div>
            <Link to="/dashboard/analytics" className="text-xs font-semibold text-indigo-500 flex items-center gap-1 hover:underline">
              Full Analytics <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {/* Chart placeholder / actual render */}
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Notifications Right Side */}
        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-sm flex flex-col gap-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Bell className="w-5 h-5 text-indigo-500" /> Notifications
          </h3>
          <div className="flex-1 space-y-3">
            {notifications.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <Bell className="w-8 h-8 text-slate-300 dark:text-slate-800 mb-2" />
                <p className="text-xs text-slate-400">All caught up! No recent notifications.</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div key={notif.id} className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/50 dark:border-slate-800/50 text-xs flex flex-col gap-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{notif.title}</span>
                    <span className="text-[10px] text-slate-400">just now</span>
                  </div>
                  <p className="text-slate-400 leading-normal">{notif.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Upload Call to Action and Recent Materials */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Quick Upload Panel */}
        <div className="p-6 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl text-white shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 fill-white" /> Create New AI Materials
            </h3>
            <p className="text-indigo-100 text-sm leading-relaxed">
              Drop a study guide, textbook chapter, or lecture slides PDF. Watch our automated real-time pipeline extract facts and generate customized notes and quizzes.
            </p>
          </div>
          <div>
            <Link to="/dashboard/upload" className="inline-flex items-center gap-2 px-5 py-3 bg-white text-indigo-600 font-bold rounded-xl shadow-lg transition hover:bg-indigo-50">
              <Plus className="w-5 h-5" /> Upload Document
            </Link>
          </div>
        </div>

        {/* Recent Materials */}
        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">
          <h3 className="text-lg font-bold">Recent Study Materials</h3>
          <div className="flex-1 space-y-3">
            {recentDocs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8">
                <FileText className="w-10 h-10 text-slate-300 dark:text-slate-800 mb-2" />
                <p className="text-xs text-slate-400">No documents uploaded yet.</p>
                <Link to="/dashboard/upload" className="text-xs font-semibold text-indigo-500 mt-1 hover:underline">Upload your first file</Link>
              </div>
            ) : (
              recentDocs.map((doc) => (
                <div key={doc.id} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-lg">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold truncate max-w-[200px]">{doc.title}</h4>
                      <p className="text-xs text-slate-400 capitalize">{doc.fileType} file &bull; {new Date(doc.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Link to="/dashboard/ai-notes" className="text-xs font-semibold text-indigo-500 hover:underline flex items-center gap-1">
                    Study <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
