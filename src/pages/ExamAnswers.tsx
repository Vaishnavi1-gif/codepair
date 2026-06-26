import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import ReactMarkdown from "react-markdown";
import { 
  Award, 
  BookOpen, 
  ArrowRight, 
  Copy, 
  Check, 
  Sparkles, 
  Loader2, 
  PlusCircle, 
  Bookmark,
  FileText
} from "lucide-react";
import { DocumentMetadata } from "../types";

export const ExamAnswers: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentMetadata | null>(null);
  const [loadingDocs, setLoadingDocs] = useState(false);

  // Form states
  const [question, setQuestion] = useState("");
  const [marks, setMarks] = useState<number>(5);
  const [generating, setGenerating] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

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

  const handleGenerateAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || generating) return;

    setGenerating(true);
    setAnswer(null);
    setCopied(false);

    try {
      const response = await fetch("/api/generate/exam-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: selectedDoc?.extractedText || "",
          question,
          marks
        })
      });

      if (!response.ok) {
        throw new Error("Failed to generate exam answer.");
      }

      const data = await response.json();
      setAnswer(data.answerText || "");
    } catch (err: any) {
      console.error(err);
      setAnswer(`### Error\nFailed to generate answer. ${err.message || "Please check connection and retry."}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!answer) return;
    navigator.clipboard.writeText(answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">AI Exam Answer Generator</h2>
        <p className="text-slate-400 text-sm mt-1">Get exemplary, full-marks answers designed exactly for the syllabus marks weightage.</p>
      </div>

      {documents.length === 0 && !loadingDocs ? (
        /* Empty State */
        <div className="p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center max-w-xl mx-auto space-y-4 shadow-sm">
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full w-fit mx-auto">
            <Award className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold">No Materials Uploaded</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Please upload study guide papers or course documents to establish AI examiner reference materials first.
          </p>
          <div>
            <Link to="/dashboard/upload" className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm shadow-lg transition">
              Upload Study Material <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        /* Workspace Grid */
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Question Picker Form Left Side */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleGenerateAnswer} className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-5">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Bookmark className="w-4.5 h-4.5 text-indigo-500" /> Answer Criteria
              </h3>

              {/* Document picker context selection */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Course Material</label>
                <select
                  value={selectedDoc?.id || ""}
                  onChange={(e) => {
                    const found = documents.find(d => d.id === e.target.value);
                    if (found) setSelectedDoc(found);
                  }}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-700 dark:text-slate-200"
                >
                  {documents.map((doc) => (
                    <option key={doc.id} value={doc.id}>{doc.title}</option>
                  ))}
                </select>
              </div>

              {/* Enter Question field */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block">Exam Question</label>
                <textarea
                  rows={4}
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Enter the question (e.g. Describe the stages of Mitosis, or explain Newton's second law)..."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400 transition"
                />
              </div>

              {/* Marks weighting picker */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 block">Syllabus Weightage</label>
                <div className="grid grid-cols-3 gap-2">
                  {[2, 5, 10].map((val) => {
                    const isSelected = marks === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setMarks(val)}
                        className={`py-2 text-center rounded-xl font-bold text-xs border transition duration-200 ${
                          isSelected
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15"
                            : "border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-950"
                        }`}
                      >
                        {val} Marks
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={generating || !question.trim()}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-1.5"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Structuring model solution...
                  </>
                ) : (
                  <>
                    <Award className="w-4.5 h-4.5" /> Generate Model Answer
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Model Answer Screen Right Side */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm p-6 md:p-8 flex flex-col justify-between min-h-[400px]">
            {generating ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mb-3" />
                <h4 className="font-bold text-base">Grading Evaluation Pipeline</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">Synthesizing detailed subheadings, definitions, clear points, and a comprehensive summary for {marks} marks.</p>
              </div>
            ) : answer ? (
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-amber-500 fill-amber-50" /> Exemplary Model Solution
                    </span>
                    <button
                      onClick={handleCopy}
                      className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-bold hover:bg-slate-50 dark:hover:bg-slate-950 flex items-center gap-1.5"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy Answer
                        </>
                      )}
                    </button>
                  </div>

                  <div className="markdown-body prose dark:prose-invert max-w-none text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    <ReactMarkdown>{answer}</ReactMarkdown>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-2xl text-[11px] text-slate-400 mt-6 leading-relaxed flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-500 shrink-0" />
                  <span>Use this structured outline to understand examiner guidelines on paragraph weightage, schemas, and bullet lengths.</span>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400">
                <Award className="w-12 h-12 text-slate-200 dark:text-slate-800 mb-3" />
                <h4 className="font-bold text-slate-500">Answer Canvas Empty</h4>
                <p className="text-xs max-w-xs mt-1 leading-relaxed">Enter your syllabus question and select marks weightage on the left to review model structural patterns.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
