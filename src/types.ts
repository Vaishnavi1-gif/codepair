export interface UserProfile {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  streak: number;
  studyHours: number;
  avgScore: number;
}

export interface DocumentMetadata {
  id: string;
  userId: string;
  title: string;
  fileName: string;
  fileType: string;
  extractedText: string;
  createdAt: string;
}

export interface KeyConcept {
  concept: string;
  description: string;
}

export interface ImportantQuestion {
  question: string;
  marks: number;
}

export interface DocumentSummary {
  id: string;
  userId: string;
  docId: string;
  summaryText: string;
  keyConcepts: KeyConcept[];
  importantQuestions: ImportantQuestion[];
  createdAt: string;
}

export interface SmartNote {
  id: string;
  userId: string;
  docId: string;
  notesText: string;
  createdAt: string;
}

export interface FlashcardItem {
  question: string;
  answer: string;
}

export interface FlashcardCollection {
  id: string;
  userId: string;
  docId: string;
  cards: FlashcardItem[];
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  type: "mcq" | "tf" | "fib" | "sa";
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizCollection {
  id: string;
  userId: string;
  docId: string;
  questions: QuizQuestion[];
  score?: number;
  completed: boolean;
  createdAt: string;
}

export interface PlannerEvent {
  id: string;
  userId: string;
  title: string;
  date: string;
  time: string;
  completed: boolean;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: "upload" | "summary" | "quiz" | "reminder" | "achievement";
  createdAt: string;
}

export interface ProgressStats {
  id: string;
  userId: string;
  studyHours: number;
  streak: number;
  weeklyHours: number[]; // [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
  completedTopics: string[];
  avgScore: number;
  createdAt: string;
}
