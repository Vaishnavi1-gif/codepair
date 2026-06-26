import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { 
  LayoutDashboard, 
  UploadCloud, 
  FileText, 
  BrainCircuit, 
  Layers, 
  MessageSquare, 
  Award, 
  Calendar, 
  TrendingUp, 
  User, 
  Settings, 
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  GraduationCap
} from "lucide-react";

interface SidebarLinkProps {
  to: string;
  icon: React.ComponentType<any>;
  label: string;
  onClick?: () => void;
}

const SidebarLink: React.FC<SidebarLinkProps> = ({ to, icon: Icon, label, onClick }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      id={`nav-link-${label.toLowerCase().replace(/\s+/g, "-")}`}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
        isActive 
          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" 
          : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white"
      }`}
    >
      <Icon className={`w-5 h-5 ${isActive ? "scale-110" : ""}`} />
      <span>{label}</span>
    </Link>
  );
};

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { userProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navItems = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/dashboard/upload", icon: UploadCloud, label: "Upload Notes" },
    { to: "/dashboard/ai-notes", icon: FileText, label: "AI Notes" },
    { to: "/dashboard/quiz", icon: BrainCircuit, label: "Quiz Generator" },
    { to: "/dashboard/flashcards", icon: Layers, label: "Flashcards" },
    { to: "/dashboard/doubt-solver", icon: MessageSquare, label: "Doubt Solver" },
    { to: "/dashboard/exam-answers", icon: Award, label: "Exam Answers" },
    { to: "/dashboard/planner", icon: Calendar, label: "Study Planner" },
    { to: "/dashboard/analytics", icon: TrendingUp, label: "Progress Analytics" },
    { to: "/dashboard/profile", icon: User, label: "Profile" },
    { to: "/dashboard/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 h-screen p-4">
        <div className="flex items-center gap-3 px-4 py-3 mb-6">
          <div className="p-2 bg-indigo-100 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">
              StudyAI Hub
            </h1>
            <span className="text-xs text-slate-400 font-medium">Hackathon Edition</span>
          </div>
        </div>

        <nav className="flex-1 flex flex-col gap-1 overflow-y-auto pr-1">
          {navItems.map((item) => (
            <SidebarLink key={item.to} {...item} />
          ))}
        </nav>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 mt-4 flex flex-col gap-3">
          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-sm shadow-md">
                {userProfile?.name?.charAt(0) || "S"}
              </div>
              <div className="truncate max-w-[120px]">
                <p className="font-semibold text-sm truncate">{userProfile?.name || "Student"}</p>
                <p className="text-xs text-slate-400 truncate">{userProfile?.email}</p>
              </div>
            </div>
            <button 
              onClick={toggleTheme}
              id="theme-toggle"
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition"
              title="Toggle Theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
          </div>

          <button
            onClick={handleLogout}
            id="nav-link-logout"
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-medium transition duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between z-40">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <span className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">StudyAI</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400"
          >
            {theme === "dark" ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-indigo-600" />}
          </button>
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer Sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex justify-end">
          <aside className="w-64 bg-white dark:bg-slate-900 h-full p-4 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <span className="font-bold text-lg text-indigo-600 dark:text-indigo-400">Navigation</span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-1 flex flex-col gap-1 overflow-y-auto pr-1">
              {navItems.map((item) => (
                <SidebarLink 
                  key={item.to} 
                  {...item} 
                  onClick={() => setMobileOpen(false)} 
                />
              ))}
            </nav>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 mt-4 flex flex-col gap-3">
              <div className="flex items-center gap-3 px-2">
                <div className="w-9 h-9 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-sm">
                  {userProfile?.name?.charAt(0) || "S"}
                </div>
                <div className="truncate">
                  <p className="font-semibold text-sm truncate">{userProfile?.name || "Student"}</p>
                  <p className="text-xs text-slate-400 truncate">{userProfile?.email}</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-medium transition duration-200"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Page Content area */}
      <main className="flex-1 lg:pl-0 pt-16 lg:pt-0 overflow-x-hidden">
        <div className="max-w-7xl mx-auto p-4 md:p-8 min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
};
