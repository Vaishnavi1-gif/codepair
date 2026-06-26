import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";

// Pages
import { LandingPage } from "./pages/LandingPage";
import { Login } from "./pages/Login";
import { SignUp } from "./pages/SignUp";
import { Dashboard } from "./pages/Dashboard";
import { UploadNotes } from "./pages/UploadNotes";
import { AINotes } from "./pages/AINotes";
import { QuizGenerator } from "./pages/QuizGenerator";
import { Flashcards } from "./pages/Flashcards";
import { DoubtSolver } from "./pages/DoubtSolver";
import { ExamAnswers } from "./pages/ExamAnswers";
import { StudyPlanner } from "./pages/StudyPlanner";
import { ProgressAnalytics } from "./pages/ProgressAnalytics";
import { Profile } from "./pages/Profile";
import { Settings } from "./pages/Settings";

// Layout
import { DashboardLayout } from "./layouts/DashboardLayout";

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mb-3" />
        <p className="text-slate-400 text-xs font-semibold">Loading Student Hub...</p>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />

            {/* Authenticated Dashboard Core */}
            <Route 
              path="/dashboard" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <Dashboard />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard/upload" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <UploadNotes />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard/ai-notes" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <AINotes />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard/quiz" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <QuizGenerator />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard/flashcards" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <Flashcards />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard/doubt-solver" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <DoubtSolver />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard/exam-answers" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <ExamAnswers />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard/planner" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <StudyPlanner />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard/analytics" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <ProgressAnalytics />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard/profile" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <Profile />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />
            <Route 
              path="/dashboard/settings" 
              element={
                <PrivateRoute>
                  <DashboardLayout>
                    <Settings />
                  </DashboardLayout>
                </PrivateRoute>
              } 
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
