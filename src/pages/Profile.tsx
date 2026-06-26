import React from "react";
import { useAuth } from "../contexts/AuthContext";
import { 
  User, 
  Award, 
  Flame, 
  Clock, 
  BookOpen, 
  Mail, 
  ShieldAlert, 
  CheckCircle2, 
  Trophy,
  Calendar
} from "lucide-react";

interface Achievement {
  id: string;
  title: string;
  desc: string;
  unlocked: boolean;
  xp: number;
}

export const Profile: React.FC = () => {
  const { userProfile } = useAuth();

  const achievements: Achievement[] = [
    {
      id: "ach1",
      title: "First Material Uploaded 🎓",
      desc: "Upload your first study note, guide, or textbook chapter.",
      unlocked: (userProfile?.studyHours || 0) > 0,
      xp: 150
    },
    {
      id: "ach2",
      title: "Perfect Recall Scholar 🏆",
      desc: "Maintain an average mock quiz accuracy score of 80% or above.",
      unlocked: (userProfile?.avgScore || 0) >= 80,
      xp: 300
    },
    {
      id: "ach3",
      title: "Dedicated Scholar ⏱️",
      desc: "Log more than 4 cumulative active focus study hours.",
      unlocked: (userProfile?.studyHours || 0) >= 4,
      xp: 250
    },
    {
      id: "ach4",
      title: "Unstoppable Force 🔥",
      desc: "Sustain a daily learning streak of 3 days or more.",
      unlocked: (userProfile?.streak || 0) >= 3,
      xp: 400
    }
  ];

  const totalXp = achievements
    .filter(a => a.unlocked)
    .reduce((sum, a) => sum + a.xp, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Student Profile</h2>
        <p className="text-slate-400 text-sm mt-1">Review your academic credentials, aggregate learning statistics, and badges.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Profile Details Panel Left */}
        <div className="md:col-span-1 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm text-center space-y-6">
          <div className="w-24 h-24 rounded-full bg-indigo-500 text-white font-black text-3xl flex items-center justify-center mx-auto shadow-xl shadow-indigo-500/15">
            {userProfile?.name?.charAt(0) || "S"}
          </div>
          <div>
            <h3 className="font-extrabold text-lg leading-tight">{userProfile?.name || "Student"}</h3>
            <span className="text-xs text-indigo-500 font-semibold bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-full border border-indigo-100 dark:border-indigo-900/50 mt-1 inline-block">
              StudyAI Beta Scholar
            </span>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4 text-left">
            <div className="flex items-center gap-3 text-xs">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <div className="truncate">
                <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Email Address</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300 truncate block">{userProfile?.email}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <Trophy className="w-4 h-4 text-indigo-500 shrink-0" />
              <div>
                <span className="text-slate-400 uppercase tracking-widest text-[9px] block">Total Gamification XP</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{totalXp} XP Accumulated</span>
              </div>
            </div>
          </div>
        </div>

        {/* Aggregate Stats and Achievements Right */}
        <div className="md:col-span-2 space-y-6">
          {/* Stats Summary Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between h-24">
              <Flame className="w-5 h-5 text-amber-500 fill-amber-500/10" />
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Streak</span>
                <span className="text-lg font-black">{userProfile?.streak || 1} Days</span>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between h-24">
              <Clock className="w-5 h-5 text-indigo-500" />
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Duration</span>
                <span className="text-lg font-black">{userProfile?.studyHours || 3}h Active</span>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col justify-between h-24">
              <Award className="w-5 h-5 text-emerald-500" />
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Accuracy</span>
                <span className="text-lg font-black">{userProfile?.avgScore || 0}% avg</span>
              </div>
            </div>
          </div>

          {/* Gamified Achievements List */}
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <Trophy className="w-5 h-5 text-indigo-500" /> Academic Achievements ({achievements.filter(a => a.unlocked).length}/{achievements.length})
            </h3>

            <div className="space-y-3.5">
              {achievements.map((ach) => {
                const isUnlocked = ach.unlocked;
                return (
                  <div
                    key={ach.id}
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition duration-300 ${
                      isUnlocked
                        ? "border-emerald-500/20 bg-emerald-50/5 dark:bg-emerald-950/5 text-slate-800 dark:text-slate-100"
                        : "border-slate-200 dark:border-slate-800 opacity-60 bg-slate-50 dark:bg-slate-950/10 text-slate-400"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className={`p-2.5 rounded-xl ${isUnlocked ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50" : "bg-slate-200 dark:bg-slate-800 text-slate-400"}`}>
                        <Award className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm leading-tight">{ach.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 leading-normal">{ach.desc}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-[10px] font-extrabold px-2 py-1 rounded-md ${isUnlocked ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400" : "bg-slate-200 text-slate-400"}`}>
                        +{ach.xp} XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
