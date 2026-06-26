import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, query, where, getDocs, doc, updateDoc, increment } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../contexts/AuthContext";
import { 
  Layers, 
  BookOpen, 
  ArrowRight, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  BookMarked
} from "lucide-react";
import { DocumentMetadata, FlashcardCollection, FlashcardItem } from "../types";

export const Flashcards: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentMetadata | null>(null);
  const [flashcardDeck, setFlashcardDeck] = useState<FlashcardCollection | null>(null);
  const [loading, setLoading] = useState(false);

  // Deck Player State
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<boolean[]>([]);
  const [deckCompleted, setDeckCompleted] = useState(false);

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

    const loadFlashcardDeck = async () => {
      setLoading(true);
      setIsFlipped(false);
      setCurrentIdx(0);
      setDeckCompleted(false);
      try {
        const q = query(
          collection(db, "flashcards"), 
          where("userId", "==", user.uid), 
          where("docId", "==", selectedDoc.id)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const deck = { id: snap.docs[0].id, ...snap.docs[0].data() } as FlashcardCollection;
          setFlashcardDeck(deck);
          setMasteredCards(new Array(deck.cards.length).fill(false));
        } else {
          setFlashcardDeck(null);
        }
      } catch (err) {
        console.error("Error loading flashcards:", err);
      } finally {
        setLoading(false);
      }
    };

    loadFlashcardDeck();
  }, [selectedDoc, user]);

  const handleCardClick = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    if (!flashcardDeck) return;
    setIsFlipped(false);
    if (currentIdx < flashcardDeck.cards.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      setDeckCompleted(true);
      updateLearningMetrics();
    }
  };

  const handlePrevious = () => {
    setIsFlipped(false);
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
    }
  };

  const toggleMastered = (idx: number) => {
    setMasteredCards((prev) => {
      const next = [...prev];
      next[idx] = !next[idx];
      return next;
    });
  };

  const updateLearningMetrics = async () => {
    if (!user) return;
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        studyHours: increment(0.2) // add 12 minutes study credit
      });
      await refreshProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const resetDeck = () => {
    setCurrentIdx(0);
    setIsFlipped(false);
    setDeckCompleted(false);
    if (flashcardDeck) {
      setMasteredCards(new Array(flashcardDeck.cards.length).fill(false));
    }
  };

  const masteredCount = masteredCards.filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">AI Active Flashcards</h2>
          <p className="text-slate-400 text-sm mt-1">Accelerate memorization using interactive spaced repetition card decks.</p>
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
            <Layers className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold">No Flashcards Prepared</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Upload your lecture or course material to let our AI pipeline generate key concept cards.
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
          <p className="text-slate-400 text-sm">Preparing active cards...</p>
        </div>
      ) : flashcardDeck ? (
        /* Card Deck Arena */
        <div className="space-y-6">
          {!deckCompleted ? (
            /* Active Player */
            <div className="space-y-8">
              {/* Progress Panel */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Card {currentIdx + 1} of {flashcardDeck.cards.length}
                </span>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  Mastery: {masteredCount}/{flashcardDeck.cards.length} cards
                </span>
              </div>

              {/* Spaced card Container with 3D feel */}
              <div className="relative w-full h-80 max-w-2xl mx-auto select-none" style={{ perspective: "1000px" }}>
                <div
                  onClick={handleCardClick}
                  className={`w-full h-full rounded-3xl shadow-xl border cursor-pointer transition-all duration-500 relative bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 flex flex-col justify-center items-center text-center p-8 ${
                    isFlipped ? "rotate-y-180" : ""
                  }`}
                  style={{
                    transformStyle: "preserve-3d",
                    transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                  }}
                >
                  {/* Front Side */}
                  <div
                    className="absolute inset-0 p-8 flex flex-col justify-between items-center bg-white dark:bg-slate-900 rounded-3xl"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <div className="text-slate-300 dark:text-slate-800 self-start">
                      <Layers className="w-6 h-6" />
                    </div>
                    <p className="text-lg md:text-xl font-bold leading-normal px-4 text-slate-800 dark:text-slate-200">
                      {flashcardDeck.cards[currentIdx].question}
                    </p>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800">
                      Click to Flip
                    </span>
                  </div>

                  {/* Back Side */}
                  <div
                    className="absolute inset-0 p-8 flex flex-col justify-between items-center bg-indigo-50/50 dark:bg-slate-900 rounded-3xl border-2 border-indigo-500/20"
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    <div className="text-indigo-500/30 self-start">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <p className="text-base md:text-lg font-semibold leading-relaxed px-4 text-indigo-950 dark:text-indigo-300">
                      {flashcardDeck.cards[currentIdx].answer}
                    </p>
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest bg-indigo-100/50 dark:bg-indigo-950/50 px-3 py-1.5 rounded-full border border-indigo-200/50 dark:border-indigo-900/50">
                      Flip Back
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="max-w-md mx-auto flex items-center justify-between gap-4">
                <button
                  onClick={() => toggleMastered(currentIdx)}
                  className={`px-4 py-2 border rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                    masteredCards[currentIdx]
                      ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                      : "border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100"
                  }`}
                >
                  <CheckCircle className={`w-4 h-4 ${masteredCards[currentIdx] ? "fill-emerald-50" : ""}`} />
                  <span>{masteredCards[currentIdx] ? "Mastered" : "Mark Mastered"}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevious}
                    disabled={currentIdx === 0}
                    className="p-3 border border-slate-300 dark:border-slate-800 hover:bg-slate-100 disabled:opacity-50 rounded-xl text-slate-500"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleNext}
                    className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-1.5 font-semibold text-xs px-5"
                  >
                    <span>{currentIdx === flashcardDeck.cards.length - 1 ? "Finish" : "Next"}</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Complete Feedback Stage */
            <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-6 shadow-xl max-w-xl mx-auto">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-full w-fit mx-auto">
                <BookMarked className="w-12 h-12" />
              </div>
              <h3 className="text-2xl font-extrabold">Flashcards Reviewed!</h3>
              <p className="text-sm text-slate-400 leading-relaxed max-w-sm mx-auto">
                Awesome effort! You reviewed {flashcardDeck.cards.length} cards and fully mastered <strong>{masteredCount}</strong> of them.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={resetDeck}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Restart Deck
                </button>
                <Link
                  to="/dashboard/analytics"
                  className="px-5 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
                >
                  Review Analytics
                </Link>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Flashcard Empty/Generating state */
        <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-4 shadow-sm">
          <HelpCircle className="w-10 h-10 text-indigo-500 animate-bounce mx-auto" />
          <h3 className="text-lg font-bold">Deck Not Found</h3>
          <p className="text-slate-400 text-sm">
            Flashcard deck generation is complete after the file uploads. Please verify your document is fully parsed.
          </p>
        </div>
      )}
    </div>
  );
};
