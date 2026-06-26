import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, query, where, getDocs, doc, updateDoc, increment } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { 
  BrainCircuit, 
  BookOpen, 
  ArrowRight, 
  CheckCircle, 
  XCircle, 
  HelpCircle, 
  ChevronRight,
  ChevronLeft,
  Award,
  BookOpenCheck
} from "lucide-react";
import { DocumentMetadata, QuizCollection, QuizQuestion } from "../types";

export const QuizGenerator: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentMetadata | null>(null);
  const [quiz, setQuiz] = useState<QuizCollection | null>(null);
  const [loading, setLoading] = useState(false);

  // Active Quiz State
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [qId: string]: string }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [score, setScore] = useState(0);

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

    const loadQuiz = async () => {
      setLoading(true);
      setQuizSubmitted(false);
      setUserAnswers({});
      setCurrentIdx(0);
      try {
        const q = query(
          collection(db, "quizzes"), 
          where("userId", "==", user.uid), 
          where("docId", "==", selectedDoc.id)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          setQuiz({ id: snap.docs[0].id, ...snap.docs[0].data() } as QuizCollection);
        } else {
          setQuiz(null);
        }
      } catch (err) {
        console.error("Error loading quiz:", err);
      } finally {
        setLoading(false);
      }
    };

    loadQuiz();
  }, [selectedDoc, user]);

  const handleOptionSelect = (qId: string, value: string) => {
    if (quizSubmitted) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: value }));
  };

  const handleTextAnswerChange = (qId: string, value: string) => {
    if (quizSubmitted) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: value }));
  };

  const calculateScore = () => {
    if (!quiz) return 0;
    let correct = 0;
    quiz.questions.forEach((q) => {
      const uAns = (userAnswers[q.id] || "").trim().toLowerCase();
      const cAns = q.correctAnswer.trim().toLowerCase();
      
      if (q.type === "mcq" || q.type === "tf") {
        if (uAns === cAns) correct++;
      } else if (q.type === "fib") {
        // Simple client side fuzzy match for fill-in-blank
        if (cAns.includes(uAns) && uAns.length > 1) correct++;
      } else {
        // Short Answer gets direct auto-credit for attempting, as we display solution
        if (uAns.length > 1) correct++;
      }
    });

    return Math.round((correct / quiz.questions.length) * 100);
  };

  const submitQuiz = async () => {
    if (!quiz || !user) return;
    const finalScore = calculateScore();
    setScore(finalScore);
    setQuizSubmitted(true);

    try {
      // Save completed state to Firestore quiz
      const quizRef = doc(db, "quizzes", quiz.id);
      await updateDoc(quizRef, {
        completed: true,
        score: finalScore
      });

      // Update aggregate average score on user profile
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        avgScore: finalScore,
        streak: increment(1) // add daily steak boost
      });
      await refreshProfile();
    } catch (err) {
      console.error("Error saving quiz performance:", err);
    }
  };

  const resetQuiz = () => {
    setUserAnswers({});
    setQuizSubmitted(false);
    setCurrentIdx(0);
    setScore(0);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">AI Mock Exam Quiz</h2>
          <p className="text-slate-400 text-sm mt-1">Test your recall, receive grading, and review explanations on syllabus contents.</p>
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
            <BrainCircuit className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold">No Quizzes Active</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Quizzes are generated automatically from uploaded papers. Upload your study guide to start.
          </p>
          <div>
            <Link to="/dashboard/upload" className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm shadow-lg transition">
              Upload Study Material <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : loading ? (
        <div className="p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm text-center">
          <div className="w-8 h-8 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mb-3 mx-auto" />
          <p className="text-slate-400 text-sm">Preparing interactive test...</p>
        </div>
      ) : quiz ? (
        /* Interactive Quiz Layout */
        <div className="space-y-6">
          {!quizSubmitted ? (
            /* Active Test Stage */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-md space-y-6">
              {/* Question Index Progress indicator */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  Question {currentIdx + 1} of {quiz.questions.length}
                </span>
                <span className="text-xs text-slate-400">
                  {quiz.questions[currentIdx].type.toUpperCase()} Question
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${((currentIdx + 1) / quiz.questions.length) * 100}%` }}
                />
              </div>

              {/* Question Body */}
              <div className="space-y-6 min-h-[160px]">
                <h3 className="text-lg font-bold leading-normal">
                  {quiz.questions[currentIdx].question}
                </h3>

                {/* MCQ Question Interface */}
                {quiz.questions[currentIdx].type === "mcq" && (
                  <div className="grid md:grid-cols-2 gap-3">
                    {quiz.questions[currentIdx].options?.map((option, idx) => {
                      const isSelected = userAnswers[quiz.questions[currentIdx].id] === option;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleOptionSelect(quiz.questions[currentIdx].id, option)}
                          className={`w-full p-4 text-left text-sm font-semibold rounded-2xl border transition duration-200 ${
                            isSelected
                              ? "border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/10 text-indigo-600 dark:text-indigo-400"
                              : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                          }`}
                        >
                          <span className="inline-flex w-6 h-6 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold mr-3">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          {option}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* True/False Question Interface */}
                {quiz.questions[currentIdx].type === "tf" && (
                  <div className="grid grid-cols-2 gap-4 max-w-sm">
                    {["True", "False"].map((option) => {
                      const isSelected = userAnswers[quiz.questions[currentIdx].id] === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => handleOptionSelect(quiz.questions[currentIdx].id, option)}
                          className={`w-full p-4 text-center text-sm font-semibold rounded-2xl border transition duration-200 ${
                            isSelected
                              ? "border-indigo-600 bg-indigo-50/10 dark:bg-indigo-950/10 text-indigo-600 dark:text-indigo-400"
                              : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Fill-in-the-blank Question Interface */}
                {quiz.questions[currentIdx].type === "fib" && (
                  <div className="max-w-md">
                    <input
                      type="text"
                      value={userAnswers[quiz.questions[currentIdx].id] || ""}
                      onChange={(e) => handleTextAnswerChange(quiz.questions[currentIdx].id, e.target.value)}
                      placeholder="Type your answer here..."
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400 transition"
                    />
                  </div>
                )}

                {/* Short Answer Interface */}
                {quiz.questions[currentIdx].type === "sa" && (
                  <div className="space-y-2">
                    <textarea
                      rows={4}
                      value={userAnswers[quiz.questions[currentIdx].id] || ""}
                      onChange={(e) => handleTextAnswerChange(quiz.questions[currentIdx].id, e.target.value)}
                      placeholder="Draft your response here..."
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 dark:focus:border-indigo-400 transition"
                    />
                  </div>
                )}
              </div>

              {/* Navigation Footer */}
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-6">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx(prev => prev - 1)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-800 hover:bg-slate-100 disabled:opacity-50 rounded-xl text-xs font-semibold flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>

                {currentIdx < quiz.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx(prev => prev + 1)}
                    className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-100 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={submitQuiz}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition shadow-lg shadow-indigo-600/20"
                  >
                    Submit Quiz
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Quiz Results Stage */
            <div className="space-y-6">
              {/* Score Dashboard Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-4 shadow-xl">
                <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full w-fit mx-auto">
                  <Award className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-extrabold">Quiz Completed!</h3>
                <div>
                  <span className="text-4xl font-black text-indigo-600 dark:text-indigo-400">{score}%</span>
                  <p className="text-slate-400 text-xs mt-1">Excellent job practicing active recall!</p>
                </div>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={resetQuiz}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition"
                  >
                    Retake Test
                  </button>
                  <Link
                    to="/dashboard/analytics"
                    className="px-5 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
                  >
                    View Analytics
                  </Link>
                </div>
              </div>

              {/* Step-by-Step Solutions Breakdown */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <BookOpenCheck className="w-5 h-5 text-indigo-500" /> Exam Answers Review
                </h3>

                <div className="space-y-4">
                  {quiz.questions.map((q, idx) => {
                    const uAns = (userAnswers[q.id] || "No answer provided");
                    const isCorrect = uAns.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
                    const isShortAnswer = q.type === "sa";

                    return (
                      <div key={q.id} className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
                        <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3">
                          <span className="text-xs font-bold text-slate-400">Question {idx + 1} &bull; {q.type.toUpperCase()}</span>
                          {!isShortAnswer ? (
                            isCorrect ? (
                              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-1 rounded-md">
                                <CheckCircle className="w-3.5 h-3.5" /> Correct
                              </span>
                            ) : (
                              <span className="text-xs font-bold text-rose-500 flex items-center gap-1 bg-rose-50 dark:bg-rose-950/20 px-2 py-1 rounded-md">
                                <XCircle className="w-3.5 h-3.5" /> Incorrect
                              </span>
                            )
                          ) : (
                            <span className="text-xs font-bold text-indigo-600 flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/20 px-2 py-1 rounded-md">
                              Self-Assessment
                            </span>
                          )}
                        </div>

                        <p className="font-bold text-sm">{q.question}</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1">
                            <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Your Answer</span>
                            <p className="font-semibold text-slate-700 dark:text-slate-300">{uAns}</p>
                          </div>
                          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1">
                            <span className="font-bold text-indigo-500 uppercase tracking-wider text-[9px]">Model Solution</span>
                            <p className="font-semibold text-indigo-600 dark:text-indigo-400">{q.correctAnswer}</p>
                          </div>
                        </div>

                        <div className="p-4 bg-indigo-50/30 dark:bg-indigo-950/10 rounded-xl border border-indigo-100/30 text-xs text-slate-500 leading-relaxed">
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">Explanation:</span> {q.explanation}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Quiz Empty/Generating stage */
        <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-4 shadow-sm">
          <HelpCircle className="w-10 h-10 text-indigo-500 animate-bounce mx-auto" />
          <h3 className="text-lg font-bold">Quiz Not Found</h3>
          <p className="text-slate-400 text-sm">
            It seems the quiz is still processing for this document. Please wait a moment or check your upload pipeline.
          </p>
        </div>
      )}
    </div>
  );
};
