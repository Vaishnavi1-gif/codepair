import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import ReactMarkdown from "react-markdown";
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  BookOpen, 
  ArrowRight,
  User,
  GraduationCap,
  BookMarked,
  Lightbulb,
  Zap,
  Loader2
} from "lucide-react";
import { DocumentMetadata } from "../types";

interface Message {
  id: string;
  sender: "user" | "ai";
  text?: string;
  timestamp: string;
  aiResponse?: {
    explanation: string;
    example: string;
    simpleVersion: string;
    examTip: string;
  };
}

export const DoubtSolver: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentMetadata | null>(null);
  const [loadingDocs, setLoadingDocs] = useState(false);

  // Chat States
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) return;

    const loadDocuments = async () => {
      setLoadingDocs(true);
      try {
        const q = query(collection(db, "documents"), where("userId", "==", user.uid));
        const snap = await getDocs(q);
        const docsList = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as DocumentMetadata));
        setDocuments(docsList);
        if (docsList.length > 0) {
          setSelectedDoc(docsList[0]);
        }
      } catch (err) {
        console.error("Error loading documents:", err);
      } finally {
        setLoadingDocs(false);
      }
    };

    loadDocuments();
  }, [user]);

  useEffect(() => {
    // Add custom system greeting
    setMessages([
      {
        id: "greet",
        sender: "ai",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: "Hello! I am your 24/7 AI Doubt Solver. Choose any uploaded document above to give me background context, and ask me anything. I will break it down with simple analogies and insider exam tricks!"
      }
    ]);
  }, [selectedDoc]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || sending) return;

    const queryText = inputText;
    setInputText("");
    setSending(true);

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: "user",
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      // Build conversation history format for Gemini solver
      const chatHistory = messages
        .filter(m => m.id !== "greet")
        .map(m => ({
          role: m.sender === "user" ? "user" : "model",
          text: m.text || m.aiResponse?.explanation || ""
        }));

      const response = await fetch("/api/generate/doubt-solver", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: selectedDoc?.extractedText || "",
          query: queryText,
          history: chatHistory
        })
      });

      if (!response.ok) {
        throw new Error("Doubt solver failed to process question.");
      }

      const doubtData = await response.json();
      const aiMsg: Message = {
        id: Math.random().toString(),
        sender: "ai",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        aiResponse: {
          explanation: doubtData.explanation || "",
          example: doubtData.example || "",
          simpleVersion: doubtData.simpleVersion || "",
          examTip: doubtData.examTip || ""
        }
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      const errMsg: Message = {
        id: Math.random().toString(),
        sender: "ai",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: `Error: ${err.message || "Failed to contact Gemini solver. Please retry."}`
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 h-[calc(100vh-120px)] flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">AI Doubt Solver</h2>
          <p className="text-slate-400 text-sm mt-1">Chat in real-time with an expert academic tutor tuned directly on your courses.</p>
        </div>

        {documents.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Course Context:</span>
            <select
              value={selectedDoc?.id || ""}
              onChange={(e) => {
                const found = documents.find(d => d.id === e.target.value);
                if (found) setSelectedDoc(found);
              }}
              className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-700 dark:text-slate-200"
            >
              <option value="">-- Study general knowledge --</option>
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>{doc.title}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {documents.length === 0 && !loadingDocs ? (
        /* Empty State */
        <div className="p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center max-w-xl mx-auto space-y-4 shadow-sm shrink-0">
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full w-fit mx-auto">
            <MessageSquare className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold">No Doubts Solved Yet</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Upload document materials first to establish background context for specialized AI tutoring.
          </p>
          <div>
            <Link to="/dashboard/upload" className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm shadow-lg transition">
              Upload Study Material <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        /* Chat Workspace Canvas */
        <div className="flex-1 min-h-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col shadow-sm overflow-hidden">
          {/* Chat Bubble Scrollable container */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg) => {
              const isAi = msg.sender === "ai";
              return (
                <div key={msg.id} className={`flex gap-4 ${isAi ? "justify-start" : "justify-end"}`}>
                  {/* Left Avatar for AI */}
                  {isAi && (
                    <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-950/50 border border-indigo-200/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                  )}

                  {/* Bubble content */}
                  <div className={`max-w-2xl space-y-2 ${isAi ? "w-full" : ""}`}>
                    {/* Raw Text Bubble */}
                    {msg.text && (
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                        isAi 
                          ? "bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200" 
                          : "bg-indigo-600 text-white font-medium"
                      }`}>
                        {msg.text}
                      </div>
                    )}

                    {/* Highly Structured AI Doubt Answer Grid */}
                    {msg.aiResponse && (
                      <div className="space-y-4">
                        {/* 1. Academic Explanation */}
                        <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-2xl space-y-2">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5" /> Core Explanation
                          </span>
                          <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed markdown-body prose dark:prose-invert">
                            <ReactMarkdown>{msg.aiResponse.explanation}</ReactMarkdown>
                          </div>
                        </div>

                        {/* Analogies/Examples & Simple version side-by-side */}
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="p-4 bg-indigo-50/20 dark:bg-indigo-950/5 border border-indigo-100/30 dark:border-indigo-900/10 rounded-2xl space-y-1.5">
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                              <Lightbulb className="w-3.5 h-3.5" /> Simplified Analogy
                            </span>
                            <div className="text-xs text-slate-500 leading-relaxed markdown-body prose dark:prose-invert">
                              <ReactMarkdown>{msg.aiResponse.simpleVersion}</ReactMarkdown>
                            </div>
                          </div>

                          <div className="p-4 bg-emerald-50/20 dark:bg-emerald-950/5 border border-emerald-100/30 dark:border-emerald-900/10 rounded-2xl space-y-1.5">
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                              <BookMarked className="w-3.5 h-3.5" /> Case Example
                            </span>
                            <div className="text-xs text-slate-500 leading-relaxed markdown-body prose dark:prose-invert">
                              <ReactMarkdown>{msg.aiResponse.example}</ReactMarkdown>
                            </div>
                          </div>
                        </div>

                        {/* Exam Insider Tip Banner */}
                        <div className="p-4 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-xl text-xs flex items-start gap-2.5">
                          <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <span className="font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider text-[10px]">Academic Exam Tip</span>
                            <div className="text-slate-500 leading-relaxed markdown-body prose dark:prose-invert">
                              <ReactMarkdown>{msg.aiResponse.examTip}</ReactMarkdown>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Timestamp footer */}
                    <p className={`text-[10px] text-slate-400 ${isAi ? "text-left pl-1" : "text-right pr-1"}`}>{msg.timestamp}</p>
                  </div>

                  {/* Right Avatar for User */}
                  {!isAi && (
                    <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                </div>
              );
            })}

            {sending && (
              <div className="flex gap-4 justify-start">
                <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-950/50 border border-indigo-200/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl text-xs text-slate-500 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-500" /> Synthesizing structured analogies...
                </div>
              </div>
            )}
          </div>

          {/* Form Entry Area */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-3 shrink-0 bg-slate-50 dark:bg-slate-900/50">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask anything (e.g. explain process, solve doubt, give analogy)..."
              disabled={sending}
              className="flex-1 px-4 py-3.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400 text-slate-800 dark:text-slate-100 transition"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || sending}
              className="px-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl shadow-lg shadow-indigo-600/10 disabled:opacity-50 transition flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
