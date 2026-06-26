import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs, addDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { 
  Calendar, 
  Plus, 
  CheckCircle, 
  Circle, 
  Trash2, 
  AlertCircle, 
  Clock, 
  Loader2, 
  GraduationCap,
  Sparkles
} from "lucide-react";
import { PlannerEvent } from "../types";

export const StudyPlanner: React.FC = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<PlannerEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // New Event Form State
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const loadPlannerEvents = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, "planner"), where("userId", "==", user.uid));
        const snap = await getDocs(q);
        const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as PlannerEvent));
        // Sort by date then time
        list.sort((a, b) => {
          const dateDiff = new Date(a.date).getTime() - new Date(b.date).getTime();
          if (dateDiff !== 0) return dateDiff;
          return a.time.localeCompare(b.time);
        });
        setEvents(list);
      } catch (err) {
        console.error("Error loading planner events:", err);
      } finally {
        setLoading(false);
      }
    };

    loadPlannerEvents();
  }, [user]);

  const handleToggleComplete = async (event: PlannerEvent) => {
    try {
      const eventRef = doc(db, "planner", event.id);
      await updateDoc(eventRef, {
        completed: !event.completed
      });

      setEvents((prev) =>
        prev.map((e) => (e.id === event.id ? { ...e, completed: !e.completed } : e))
      );
    } catch (err) {
      console.error("Failed to toggle completion:", err);
    }
  };

  const handleDelete = async (eventId: string) => {
    try {
      await deleteDoc(doc(db, "planner", eventId));
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
    } catch (err) {
      console.error("Failed to delete event:", err);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !user) return;

    setSubmitting(true);
    setError(null);

    try {
      const newEvent = {
        userId: user.uid,
        title: title.trim(),
        date,
        time: time || "09:00",
        completed: false,
        createdAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, "planner"), newEvent);
      const added: PlannerEvent = { id: docRef.id, ...newEvent };

      setEvents((prev) => {
        const next = [...prev, added];
        return next.sort((a, b) => {
          const dateDiff = new Date(a.date).getTime() - new Date(b.date).getTime();
          if (dateDiff !== 0) return dateDiff;
          return a.time.localeCompare(b.time);
        });
      });

      // Reset form
      setTitle("");
      setDate("");
      setTime("");
      setShowAddModal(false);
    } catch (err: any) {
      console.error("Error adding event:", err);
      setError("Failed to schedule task. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Interactive Study Planner</h2>
          <p className="text-slate-400 text-sm mt-1">Schedule exams, review chapters, and track completion timelines.</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm flex items-center gap-1.5 shadow-lg shadow-indigo-600/15 shrink-0"
        >
          <Plus className="w-4.5 h-4.5" /> Schedule Event
        </button>
      </div>

      {/* Scheduler Form Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-3xl w-full max-w-md shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-lg flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-500" /> Schedule Study Task
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-xs font-bold text-slate-400 hover:text-slate-200">Cancel</button>
            </div>

            {error && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Task Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Bio Quiz Review, or Midterm exam..."
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Time</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/15"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Scheduling...
                  </>
                ) : (
                  <>
                    <Calendar className="w-4 h-4" /> Schedule Task
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Task List Grid */}
      {loading ? (
        <div className="p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm text-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Loading your planner...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center max-w-xl mx-auto space-y-4 shadow-sm">
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full w-fit mx-auto">
            <Calendar className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold">Your Calendar is Clear</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            No study reviews scheduled yet. Set goals and add your upcoming midterm/exam milestones above!
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm shadow-lg transition"
          >
            Add Task Event <Plus className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Planner Feed Left */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-base font-bold uppercase tracking-wider text-slate-400">Study Milestones Feed</h3>

            <div className="space-y-3.5">
              {events.map((event) => {
                const isCompleted = event.completed;
                return (
                  <div
                    key={event.id}
                    className={`p-4 bg-white dark:bg-slate-900 border rounded-2xl flex items-center justify-between shadow-sm transition duration-200 ${
                      isCompleted 
                        ? "border-emerald-500/20 bg-emerald-50/5 dark:bg-emerald-950/5 opacity-75" 
                        : "border-slate-200 dark:border-slate-800 hover:border-indigo-500/50"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <button
                        onClick={() => handleToggleComplete(event)}
                        className={`transition shrink-0 ${isCompleted ? "text-emerald-500" : "text-slate-300 hover:text-indigo-500"}`}
                      >
                        {isCompleted ? <CheckCircle className="w-6 h-6 fill-emerald-50" /> : <Circle className="w-6 h-6" />}
                      </button>
                      <div>
                        <h4 className={`text-sm font-bold ${isCompleted ? "line-through text-slate-400" : "text-slate-800 dark:text-slate-100"}`}>
                          {event.title}
                        </h4>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" /> {event.time}
                          </span>
                          <span>&bull;</span>
                          <span>{new Date(event.date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(event.id)}
                      className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 rounded-xl transition"
                      title="Delete Event"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Helper Guidelines Right */}
          <div className="space-y-6">
            <h3 className="text-base font-bold uppercase tracking-wider text-slate-400">Study Tips</h3>

            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col gap-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-xl w-fit">
                <Sparkles className="w-5 h-5 fill-indigo-100 dark:fill-indigo-950" />
              </div>
              <h4 className="font-bold text-sm">Spaced Repetition Tip</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Reviewing notes 24 hours, 3 days, and 7 days after the initial lecture maximizes neural connections and bypasses the brain's forgetting curve entirely.
              </p>
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 text-[10px] font-mono text-slate-400">
                Study hours and task checks automatically boost daily metrics.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
