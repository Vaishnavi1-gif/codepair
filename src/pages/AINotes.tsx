import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import ReactMarkdown from "react-markdown";
import { 
  FileText, 
  BookOpen, 
  Sparkles, 
  Layers, 
  HelpCircle, 
  Award, 
  ArrowRight,
  ClipboardList,
  ChevronRight
} from "lucide-react";
import { DocumentMetadata, DocumentSummary, SmartNote } from "../types";

export const AINotes: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentMetadata | null>(null);
  const [summary, setSummary] = useState<DocumentSummary | null>(null);
  const [notes, setNotes] = useState<SmartNote | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"summary" | "notes" | "questions">("summary");

  useEffect(() => {
    if (!user) return;

    const loadDocuments = async () => {
      setLoading(true);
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
        setLoading(false);
      }
    };

    loadDocuments();
  }, [user]);

  useEffect(() => {
    if (!selectedDoc || !user) return;

    const loadDocAIContents = async () => {
      setLoading(true);
      try {
        const qSummary = query(
          collection(db, "summaries"), 
          where("userId", "==", user.uid), 
          where("docId", "==", selectedDoc.id)
        );
        const qNotes = query(
          collection(db, "notes"), 
          where("userId", "==", user.uid), 
          where("docId", "==", selectedDoc.id)
        );

        const [snapSummary, snapNotes] = await Promise.all([
          getDocs(qSummary),
          getDocs(qNotes)
        ]);

        if (!snapSummary.empty) {
          setSummary({ id: snapSummary.docs[0].id, ...snapSummary.docs[0].data() } as DocumentSummary);
        } else {
          setSummary(null);
        }

        if (!snapNotes.empty) {
          setNotes({ id: snapNotes.docs[0].id, ...snapNotes.docs[0].data() } as SmartNote);
        } else {
          setNotes(null);
        }
      } catch (err) {
        console.error("Error loading document AI contents:", err);
      } finally {
        setLoading(false);
      }
    };

    loadDocAIContents();
  }, [selectedDoc, user]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">AI Smart Notes</h2>
          <p className="text-slate-400 text-sm mt-1">Review AI synthesized executive summaries, headings, core concepts, and notes.</p>
        </div>

        {documents.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Document:</span>
            <select
              value={selectedDoc?.id || ""}
              onChange={(e) => {
                const found = documents.find(d => d.id === e.target.value);
                if (found) setSelectedDoc(found);
              }}
              className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-700 dark:text-slate-200"
            >
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>{doc.title}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {documents.length === 0 ? (
        /* Empty State */
        <div className="p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center max-w-xl mx-auto space-y-4 shadow-sm">
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full w-fit mx-auto">
            <BookOpen className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold">No AI Notes Generated Yet</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Please upload a syllabus chapter, textbook section, or notes first. Our AI pipeline will instantly process it into structured notes.
          </p>
          <div>
            <Link to="/dashboard/upload" className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm shadow-lg transition">
              Upload Study Material <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        /* Notes UI Grid */
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation inside the notes screen */}
          <div className="lg:col-span-1 space-y-4">
            <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Study Guide Sections</h4>
              
              <button
                onClick={() => setActiveTab("summary")}
                className={`flex items-center gap-2.5 w-full text-left p-3 rounded-xl text-sm font-semibold transition ${
                  activeTab === "summary"
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/50"
                }`}
              >
                <Sparkles className="w-4.5 h-4.5" />
                <span>Summary & Concepts</span>
              </button>

              <button
                onClick={() => setActiveTab("notes")}
                className={`flex items-center gap-2.5 w-full text-left p-3 rounded-xl text-sm font-semibold transition ${
                  activeTab === "notes"
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/50"
                }`}
              >
                <FileText className="w-4.5 h-4.5" />
                <span>Detailed Notes</span>
              </button>

              <button
                onClick={() => setActiveTab("questions")}
                className={`flex items-center gap-2.5 w-full text-left p-3 rounded-xl text-sm font-semibold transition ${
                  activeTab === "questions"
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/50"
                }`}
              >
                <Award className="w-4.5 h-4.5" />
                <span>Important Questions</span>
              </button>
            </div>

            <div className="p-5 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/10 dark:to-purple-950/10 rounded-2xl border border-indigo-100 dark:border-indigo-950/40 flex flex-col gap-3">
              <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Review Tools</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Boost your grade further by taking interactive flashcard and quiz reviews generated from this doc!</p>
              <div className="flex flex-col gap-2">
                <Link to="/dashboard/flashcards" className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50">
                  <span>Open Flashcards</span> <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>
                <Link to="/dashboard/quiz" className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50">
                  <span>Take Quiz Test</span> <ChevronRight className="w-4 h-4 text-slate-400" />
                </Link>
              </div>
            </div>
          </div>

          {/* Active Tab Content Area */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm p-6 md:p-8 min-h-[500px]">
            {loading ? (
              <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center">
                <div className="w-8 h-8 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mb-3" />
                <p className="text-slate-400 text-sm">Loading AI Study Materials...</p>
              </div>
            ) : (
              <>
                {activeTab === "summary" && summary && (
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <h3 className="text-xl font-extrabold flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                        <Sparkles className="w-5 h-5 text-indigo-500 fill-indigo-100 dark:fill-indigo-950" /> Executive Smart Summary
                      </h3>
                      <div className="markdown-body prose dark:prose-invert max-w-none text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        <ReactMarkdown>{summary.summaryText}</ReactMarkdown>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <h3 className="text-lg font-bold flex items-center gap-2">
                        <ClipboardList className="w-5 h-5 text-purple-500" /> Key Conceptual Outline
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        {summary.keyConcepts?.map((concept, i) => (
                          <div key={i} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
                            <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{concept.concept}</span>
                            <p className="text-xs text-slate-500 leading-relaxed">{concept.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "notes" && notes && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-extrabold flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <FileText className="w-5 h-5 text-indigo-500" /> Course Structured Notes
                    </h3>
                    <div className="markdown-body prose dark:prose-invert max-w-none text-sm leading-relaxed text-slate-600 dark:text-slate-300 space-y-4">
                      <ReactMarkdown>{notes.notesText}</ReactMarkdown>
                    </div>
                  </div>
                )}

                {activeTab === "questions" && summary && (
                  <div className="space-y-6">
                    <h3 className="text-xl font-extrabold flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <Award className="w-5 h-5 text-indigo-500" /> Important Potential Exam Questions
                    </h3>
                    <p className="text-xs text-slate-400">Review model exam questions. You can generate immediate verified solutions for any of these inside the <strong>Exam Answers</strong> panel.</p>

                    <div className="space-y-6">
                      {["2", "5", "10"].map((marks) => {
                        const filtered = summary.importantQuestions?.filter(q => q.marks.toString() === marks);
                        if (!filtered || filtered.length === 0) return null;

                        return (
                          <div key={marks} className="space-y-2">
                            <span className="inline-flex px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 rounded-lg text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              {marks} Mark Questions
                            </span>
                            <div className="divide-y divide-slate-100 dark:divide-slate-800 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                              {filtered.map((item, i) => (
                                <div key={i} className="p-4 text-sm flex justify-between items-center gap-4">
                                  <span className="font-semibold">{item.question}</span>
                                  <Link to="/dashboard/exam-answers" className="text-xs font-semibold text-indigo-500 hover:underline shrink-0">Get Answer &rarr;</Link>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(!summary && !notes && !loading) && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8">
                    <Sparkles className="w-10 h-10 text-slate-300 dark:text-slate-800 mb-2 animate-bounce" />
                    <p className="text-sm font-bold">Materials processing in progress...</p>
                    <p className="text-xs text-slate-400 mt-1">If you just uploaded, wait a few moments for the pipeline to finish saving records.</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
