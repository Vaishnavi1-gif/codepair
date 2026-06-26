import React from "react";
import { Link } from "react-router-dom";
import { 
  GraduationCap, 
  ArrowRight, 
  Sparkles, 
  Brain, 
  Layers, 
  Award, 
  Calendar, 
  Clock, 
  TrendingUp, 
  ChevronRight,
  CheckCircle,
  MessageSquare,
  HelpCircle
} from "lucide-react";

export const LandingPage: React.FC = () => {
  const features = [
    {
      icon: Sparkles,
      title: "Smart AI Summary",
      desc: "Convert dense textbooks or lecture slides into hyper-concise executive summaries in seconds."
    },
    {
      icon: Brain,
      title: "Structured Smart Notes",
      desc: "Automatically map out headings, formulas, bullet points, definitions, and text processes."
    },
    {
      icon: Layers,
      title: "Interactive Flashcards",
      desc: "Memorize faster with AI-generated spaced repetition flashcards featuring active flips."
    },
    {
      icon: HelpCircle,
      title: "Auto-Generated Quizzes",
      desc: "Test your knowledge with balanced MCQs, True/False statements, and Short Answers."
    },
    {
      icon: MessageSquare,
      title: "24/7 AI Doubt Solver",
      desc: "Stuck on a tricky concept? Chat with a virtual tutor that provides simple analogies and exam tips."
    },
    {
      icon: Award,
      title: "Exam Answer Generator",
      desc: "Get model answers designed for 2, 5, or 10-mark questions with proper headings and bullet points."
    }
  ];

  const steps = [
    {
      num: "01",
      title: "Upload Materials",
      desc: "Drop your study PDFs, lecture notes, textbook chapters, or even image snaps."
    },
    {
      num: "02",
      title: "Real-time AI Analysis",
      desc: "Watch the processing pipeline extract text, outline key structures, and synthesize questions."
    },
    {
      num: "03",
      title: "Master Your Exams",
      desc: "Review custom notes, take generated interactive mock quizzes, and track your metrics."
    }
  ];

  const benefits = [
    "Saves up to 15 hours of study guide creation per week",
    "Generates realistic mock exam questions before the real test",
    "Uses spaced repetition science to boost memory retention by 4x",
    "Provides immediate doubt clearance with no wait times"
  ];

  const faqs = [
    {
      q: "What file types does the platform support?",
      a: "You can upload PDFs, TXT files, and image-based notes (JPEG, PNG, WebP). If you upload images, our AI visually reads and processes them directly."
    },
    {
      q: "How accurate is the quiz and notes generator?",
      a: "Our system uses Google Gemini 2.5 Flash, tuned to focus strictly on academic data inside your documents. It ignores irrelevant details and generates highly accurate, course-aligned materials."
    },
    {
      q: "Can I track my study hours and quiz history?",
      a: "Yes! Every quiz result, document uploaded, and study streak is tracked in the Progress Analytics page to help you see your growth."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/75 dark:bg-slate-900/75 border-b border-slate-200 dark:border-slate-800 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 rounded-xl text-white">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">StudyAI Hub</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium hover:text-indigo-600 dark:hover:text-indigo-400 transition">Log In</Link>
            <Link to="/signup" className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30">Sign Up</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-6 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            Empowering student success with Gemini AI
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6 max-w-4xl mx-auto leading-tight">
            The Ultimate AI-Powered <span className="text-indigo-600 dark:text-indigo-400 bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">Study Copilot</span> for Exams
          </h1>
          <p className="text-lg sm:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
            Upload your lectures, textbook chapters, or snaps of study material. Instantly generate summary papers, notes, interactive card decks, mock questions, and clear your doubts instantly.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 group">
              Get Started for Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </Link>
            <Link to="/login" className="w-full sm:w-auto px-8 py-4 border border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium rounded-xl transition flex items-center justify-center gap-2">
              Explore Dashboard
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        {/* Decorative ambient blobs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      </section>

      {/* Features */}
      <section className="py-20 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Everything You Need to Ace Exams</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-4 max-w-xl mx-auto">Packed with powerful AI pipelines designed to elevate student memory and understanding.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, i) => (
              <div key={i} className="p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 hover:border-indigo-500 dark:hover:border-indigo-400/50 transition duration-300 shadow-sm flex flex-col items-start gap-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
                  <feat.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold">{feat.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How It Works</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-4 max-w-xl mx-auto">Our automated real-time study pipeline handles the heavy lifting in seconds.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {steps.map((step, i) => (
              <div key={i} className="relative p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col gap-4">
                <span className="text-5xl font-black text-indigo-100 dark:text-slate-800 absolute right-4 top-4 select-none">{step.num}</span>
                <h3 className="text-xl font-bold mt-2">{step.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl mb-6">Why Students Choose StudyAI Hub</h2>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed mb-8">
                Traditional exam preparation is repetitive and time-consuming. StudyAI Hub helps you master the concepts, practice with simulated tests, and save valuable hours.
              </p>
              <ul className="space-y-4">
                {benefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-12 lg:mt-0 relative flex justify-center">
              <div className="w-full max-w-md p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-xl flex flex-col gap-6">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-xl">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold">Weekly Performance Dashboard</h4>
                    <p className="text-xs text-slate-400">Streak: 6 days active</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Concept Memorization</span>
                      <span className="text-indigo-600 dark:text-indigo-400">92%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="w-[92%] h-full bg-indigo-600" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>Mock Quiz Accuracy</span>
                      <span className="text-teal-500">86%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="w-[86%] h-full bg-teal-500" />
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">🚀 Tip:</span> Flashcards reviews are scheduled automatically for active retention.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">What Students Say</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-4">Empowering students to boost grades and save exam-prep hours.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">
              <p className="text-slate-600 dark:text-slate-300 italic text-sm leading-relaxed">
                &ldquo;I generated 12 smart notes files and 8 custom quizzes from my Bio textbook PDF. StudyAI Hub helped me skip manual outline making. I scored a solid A in my final!&rdquo;
              </p>
              <div>
                <p className="font-bold text-sm">Vaishnavi S.</p>
                <p className="text-xs text-slate-400">Medical Student</p>
              </div>
            </div>
            <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">
              <p className="text-slate-600 dark:text-slate-300 italic text-sm leading-relaxed">
                &ldquo;The doubt solver is incredibly smart. It doesn't just explain answers, it gives an 'exam tip' and simplified analogies that are perfect for revision.&rdquo;
              </p>
              <div>
                <p className="font-bold text-sm">Rohan Mehta</p>
                <p className="text-xs text-slate-400">Computer Science Major</p>
              </div>
            </div>
            <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">
              <p className="text-slate-600 dark:text-slate-300 italic text-sm leading-relaxed">
                &ldquo;We dropped snaps of handwritten whiteboards during team study. The AI transcribed them perfectly and output summaries. Absolute game changer!&rdquo;
              </p>
              <div>
                <p className="font-bold text-sm">Elena Petrova</p>
                <p className="text-xs text-slate-400">Engineering Student</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {faqs.map((faq, i) => (
              <div key={i} className="p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
                <h4 className="font-bold text-base md:text-lg text-indigo-600 dark:text-indigo-400 mb-2">{faq.q}</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl text-center">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">Have Questions or Need Help?</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-xl mx-auto mb-8">
              We would love to hear your feedback or ideas for new features. Drop us a message below and we will get back to you!
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert("Feedback sent! Thank you."); }} className="space-y-4 text-left">
              <div>
                <label className="text-xs font-semibold uppercase text-slate-400 mb-1 block">Your Email</label>
                <input required type="email" placeholder="you@domain.com" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-400 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-slate-400 mb-1 block">Message</label>
                <textarea required rows={4} placeholder="Type your message..." className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-400 text-sm" />
              </div>
              <button type="submit" className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/10 transition">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-indigo-400" />
            <span className="font-bold text-lg text-white">StudyAI Hub</span>
          </div>
          <p className="text-xs text-slate-500">&copy; 2026 StudyAI Hub. Proudly built for the National AI Student Hackathon.</p>
          <div className="flex gap-4 text-xs font-medium">
            <Link to="/login" className="hover:text-white transition">Dashboard</Link>
            <span className="text-slate-800">|</span>
            <Link to="/signup" className="hover:text-white transition">Create Account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
