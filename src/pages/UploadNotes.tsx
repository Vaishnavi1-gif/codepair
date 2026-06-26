import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, doc, setDoc, updateDoc, increment } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { extractTextFromFile } from "../utils/textExtractor";
import { 
  UploadCloud, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Loader2, 
  Sparkles,
  RefreshCw,
  FileCode
} from "lucide-react";

interface PipelineStep {
  id: string;
  label: string;
  status: "idle" | "running" | "done" | "error";
}

export const UploadNotes: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Automated Pipeline steps
  const [steps, setSteps] = useState<PipelineStep[]>([
    { id: "upload", label: "Uploading Document...", status: "idle" },
    { id: "extract", label: "Extracting Text...", status: "idle" },
    { id: "analyze", label: "Analyzing Content...", status: "idle" },
    { id: "summary", label: "Generating Summary...", status: "idle" },
    { id: "notes", label: "Creating Smart Notes...", status: "idle" },
    { id: "questions", label: "Generating Important Questions...", status: "idle" },
    { id: "flashcards", label: "Creating Flashcards...", status: "idle" },
    { id: "mcq", label: "Generating MCQs...", status: "idle" },
    { id: "dashboard", label: "Preparing Dashboard...", status: "idle" },
  ]);

  const updateStepStatus = (id: string, status: PipelineStep["status"]) => {
    setSteps((prev) => prev.map((step) => (step.id === id ? { ...step, status } : step)));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      validateAndSetFile(droppedFiles[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    const extension = selectedFile.name.split(".").pop()?.toLowerCase();
    const allowedExtensions = ["pdf", "txt", "png", "jpg", "jpeg", "webp", "docx"];

    if (!allowedExtensions.includes(extension || "")) {
      setError("Unsupported file format. Please upload PDF, TXT, or Image notes (JPEG/PNG).");
      return;
    }

    // Max 10MB limit
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File exceeds maximum 10MB limit.");
      return;
    }

    setFile(selectedFile);
  };

  const runPipeline = async () => {
    if (!file || !user) return;
    setLoading(true);
    setError(null);

    // Reset pipeline statuses
    setSteps((prev) => prev.map((step) => ({ ...step, status: "idle" })));

    let docId = "";
    let text = "";

    try {
      // 1. Uploading Document
      updateStepStatus("upload", "running");
      await new Promise((r) => setTimeout(r, 600)); // micro delay for feedback
      updateStepStatus("upload", "done");

      // 2. Extracting Text
      updateStepStatus("extract", "running");
      const extracted = await extractTextFromFile(file);
      text = extracted;
      updateStepStatus("extract", "done");

      // Store document metadata in Firestore
      const docRef = await addDoc(collection(db, "documents"), {
        userId: user.uid,
        title: file.name.replace(/\.[^/.]+$/, ""),
        fileName: file.name,
        fileType: file.name.split(".").pop()?.toLowerCase() || "txt",
        extractedText: text.substring(0, 80000), // trim text to fits firestore limits
        createdAt: new Date().toISOString()
      });
      docId = docRef.id;

      // 3. Analyzing Content & 4. Generating Summary & 6. Questions
      updateStepStatus("analyze", "running");
      updateStepStatus("summary", "running");
      updateStepStatus("questions", "running");
      
      const summaryResponse = await fetch("/api/generate/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      
      if (!summaryResponse.ok) {
        throw new Error("Failed to generate smart summary from AI.");
      }
      
      const summaryData = await summaryResponse.json();
      await addDoc(collection(db, "summaries"), {
        userId: user.uid,
        docId,
        summaryText: summaryData.summaryText,
        keyConcepts: summaryData.keyConcepts || [],
        importantQuestions: summaryData.importantQuestions || [],
        createdAt: new Date().toISOString()
      });
      
      updateStepStatus("analyze", "done");
      updateStepStatus("summary", "done");
      updateStepStatus("questions", "done");

      // 5. Creating Smart Notes
      updateStepStatus("notes", "running");
      const notesResponse = await fetch("/api/generate/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      if (!notesResponse.ok) throw new Error("Failed to generate smart notes.");
      
      const notesData = await notesResponse.json();
      await addDoc(collection(db, "notes"), {
        userId: user.uid,
        docId,
        notesText: notesData.notesText,
        createdAt: new Date().toISOString()
      });
      updateStepStatus("notes", "done");

      // 7. Creating Flashcards
      updateStepStatus("flashcards", "running");
      const flashcardResponse = await fetch("/api/generate/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      if (!flashcardResponse.ok) throw new Error("Failed to generate flashcards.");
      
      const flashcardData = await flashcardResponse.json();
      await addDoc(collection(db, "flashcards"), {
        userId: user.uid,
        docId,
        cards: flashcardData.cards || [],
        createdAt: new Date().toISOString()
      });
      updateStepStatus("flashcards", "done");

      // 8. Generating MCQs (Quiz)
      updateStepStatus("mcq", "running");
      const quizResponse = await fetch("/api/generate/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      if (!quizResponse.ok) throw new Error("Failed to generate balanced mock quizzes.");
      
      const quizData = await quizResponse.json();
      await addDoc(collection(db, "quizzes"), {
        userId: user.uid,
        docId,
        questions: quizData.questions || [],
        completed: false,
        createdAt: new Date().toISOString()
      });
      updateStepStatus("mcq", "done");

      // 9. Preparing Dashboard
      updateStepStatus("dashboard", "running");
      // Add in-app notification
      await addDoc(collection(db, "notifications"), {
        userId: user.uid,
        title: "Study Material Processed! 🎓",
        message: `Your document "${file.name}" has been processed into structured notes, flashcards, and interactive quizzes. Ready to learn!`,
        read: false,
        type: "upload",
        createdAt: new Date().toISOString()
      });

      // Update study count in User aggregate
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        studyHours: increment(0.5) // adding 30 mins credit for parsing
      });

      updateStepStatus("dashboard", "done");
      await new Promise((r) => setTimeout(r, 600));

      // Redirect user to the fresh smart notes page
      navigate("/dashboard/ai-notes");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during the AI Study pipeline execution.");
      // Mark active steps as error
      setSteps((prev) =>
        prev.map((step) =>
          step.status === "running" ? { ...step, status: "error" } : step
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">Upload Study Materials</h2>
        <p className="text-slate-400 text-sm mt-1">Our real AI pipeline converts textbook pages, guides, or images into study cards, tests, and exam notes.</p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold">Pipeline Error</h4>
            <p className="mt-0.5 leading-normal">{error}</p>
          </div>
        </div>
      )}

      {!loading ? (
        <div className="space-y-6">
          {/* Drag & Drop Canvas */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-12 text-center transition flex flex-col items-center justify-center gap-4 cursor-pointer bg-white dark:bg-slate-900 ${
              isDragging 
                ? "border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/10" 
                : "border-slate-200 dark:border-slate-800 hover:border-indigo-500/50"
            }`}
            onClick={() => document.getElementById("file-input")?.click()}
          >
            <input
              id="file-input"
              type="file"
              onChange={handleFileChange}
              className="hidden"
              accept=".pdf,.txt,.png,.jpg,.jpeg,.webp,.docx"
            />
            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full">
              <UploadCloud className="w-10 h-10" />
            </div>
            <div>
              <p className="text-base font-bold">Drag and drop your study materials</p>
              <p className="text-xs text-slate-400 mt-1">Supports PDF, DOCX, TXT, or JPEG/PNG snaps up to 10MB</p>
            </div>
            <button
              type="button"
              className="px-4 py-2 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-950 hover:bg-slate-100"
            >
              Browse Files
            </button>
          </div>

          {file && (
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{file.name}</h4>
                  <p className="text-xs text-slate-400 capitalize">{(file.size / 1024 / 1024).toFixed(2)} MB &bull; {file.name.split(".").pop()}</p>
                </div>
              </div>
              <button
                onClick={runPipeline}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition shadow-lg shadow-indigo-600/20"
              >
                Start AI Pipeline
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Animated Pipeline execution workflow */
        <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl space-y-6">
          <div className="text-center pb-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold flex items-center justify-center gap-2">
              <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" /> Executive Processing Pipeline
            </h3>
            <p className="text-xs text-slate-400 mt-1">Executing deep factual analysis on your material. Please do not close this window.</p>
          </div>

          <div className="space-y-3.5 max-w-md mx-auto">
            {steps.map((step) => {
              const isRunning = step.status === "running";
              const isDone = step.status === "done";
              const isError = step.status === "error";

              return (
                <div
                  key={step.id}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition duration-300 ${
                    isRunning
                      ? "border-indigo-600/30 bg-indigo-50/10 dark:bg-indigo-950/10 text-indigo-600 dark:text-indigo-400 font-bold"
                      : isDone
                      ? "border-emerald-500/20 bg-emerald-50/5 dark:bg-emerald-950/5 text-emerald-600 dark:text-emerald-400"
                      : isError
                      ? "border-rose-500/20 bg-rose-50/5 dark:bg-rose-950/5 text-rose-500 dark:text-rose-400"
                      : "border-slate-100 dark:border-slate-800/50 text-slate-400"
                  }`}
                >
                  <span className="text-sm">{step.label}</span>
                  <div>
                    {isRunning && <Loader2 className="w-4 h-4 animate-spin" />}
                    {isDone && <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-50" />}
                    {isError && <AlertCircle className="w-4 h-4 text-rose-500" />}
                    {step.status === "idle" && <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-800" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
