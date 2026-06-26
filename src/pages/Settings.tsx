import React, { useState } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import { 
  Settings as SettingsIcon, 
  Moon, 
  Sun, 
  Lock, 
  Mail, 
  Check, 
  ShieldCheck,
  AlertCircle
} from "lucide-react";

export const Settings: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, resetPassword } = useAuth();
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    setError(null);
    setResetSent(false);

    try {
      await resetPassword(user.email);
      setResetSent(true);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to trigger secure reset protocol.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">System Settings</h2>
        <p className="text-slate-400 text-sm mt-1">Configure your local visual environment, theme configurations, and password protocols.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-8">
        {/* Visual Settings */}
        <div className="space-y-4">
          <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-2">Visual Interface Settings</h3>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm">Theme Mode</h4>
              <p className="text-xs text-slate-400">Toggle between Light Canvas or Dark Space configurations.</p>
            </div>
            <button
              onClick={toggleTheme}
              className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 transition text-slate-600 dark:text-slate-300"
            >
              {theme === "dark" ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-indigo-500" />}
            </button>
          </div>
        </div>

        {/* Security / Auth Protocols */}
        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-2">Identity & Security Credentials</h3>
          
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="font-bold text-sm">Update Password</h4>
                <p className="text-xs text-slate-400 mt-0.5 max-w-sm">We will securely transmit an automated reset verification protocol to your authenticated mail address: <strong>{user?.email}</strong>.</p>
              </div>
              <button
                type="button"
                onClick={handlePasswordReset}
                className="px-4 py-2 border border-slate-300 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-950 transition font-semibold text-xs shrink-0 flex items-center gap-1.5"
              >
                <Lock className="w-4 h-4 text-slate-400" /> Reset Password
              </button>
            </div>

            {resetSent && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0 text-emerald-500" />
                <span>Reset verification dispatched! Please review your email inbox.</span>
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* System parameters */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 text-[10px] text-slate-400 leading-relaxed flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-500 shrink-0" />
          <span>The StudyAI local platform manages user data sessions using encrypted tokens stored on standard cookie profiles. Your study records are protected under secure firestore definitions.</span>
        </div>
      </div>
    </div>
  );
};
