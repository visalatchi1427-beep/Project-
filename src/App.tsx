import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  BookOpen,
  HelpCircle,
  CheckCircle2,
  RotateCcw,
  FileText,
  Calendar,
  ListTodo,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  BookMarked,
  ArrowRight,
  GraduationCap,
  Eye,
  Lightbulb,
  FileSpreadsheet,
  AlertCircle
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { StudyGuide, MCQQuestion, Flashcard, KeyConcept, Definition, Formula, ShortAnswerQuestion, RevisionDay } from "./types";

// Pre-loaded high-yield sample materials for immediate testing
const SAMPLE_MATERIALS = [
  {
    title: "Biology: Photosynthesis",
    focus: "General Comprehensive Study",
    difficulty: "Advanced (High School / College)",
    content: `Photosynthesis is a multi-step process that takes place in photoautotrophs. It consists of light-dependent reactions and light-independent reactions (the Calvin Cycle).
The overall chemical equation is: 6CO2 + 6H2O + light energy -> C6H12O6 + 6O2.
Light-dependent reactions occur in the thylakoid membranes of chloroplasts, utilizing chlorophyll to absorb light. This process produces ATP and NADPH, releasing oxygen as a byproduct through photolysis of water.
The Calvin Cycle occurs in the stroma of chloroplasts, where carbon dioxide is fixed by the enzyme RuBisCO, ultimately producing G3P (which forms glucose) using the ATP and NADPH generated in the light reactions.
Key factors affecting the rate of photosynthesis include light intensity, carbon dioxide concentration, and temperature.`
  },
  {
    title: "Physics: Newton's Laws",
    focus: "Practical Formulas & Application",
    difficulty: "Standard (High School / School)",
    content: `Newton's Laws of Motion describe the relationship between a body and the forces acting upon it, and its motion in response to those forces.
First Law (Law of Inertia): An object at rest remains at rest, and an object in motion remains in motion at a constant velocity in a straight line, unless acted upon by a net external force.
Second Law: The acceleration of an object is directly proportional to the net force acting on it, and inversely proportional to its mass. The formula is F = m * a, where F is force in Newtons, m is mass in kilograms, and a is acceleration in meters per second squared.
Third Law (Action and Reaction): When one body exerts a force on a second body, the second body simultaneously exerts a force equal in magnitude and opposite in direction on the first body.
Momentum (p) is defined as the product of mass and velocity: p = m * v. Under a closed system, momentum is conserved.`
  },
  {
    title: "Philosophy: Socratic Method",
    focus: "Key Concepts & Philosophy",
    difficulty: "Advanced (High School / College)",
    content: `The Socratic Method, named after the classical Greek philosopher Socrates, is a form of cooperative argumentative dialogue. It is used to stimulate critical thinking and to draw out ideas and underlying presuppositions.
Socrates believed that wisdom begins with admitting one's own ignorance (Socratic Irony).
The method involves a series of targeted questions to help individuals identify contradictions in their beliefs. This is also called Elenchus, which is the central technique of Socratic inquiry.
Through this process of question and answer, interlocutors are guided to move from specific, unexamined assumptions to more general, logically coherent definitions (Inductive Reasoning).
A key goal of Socratic dialogue is to arrive at Aporia, a state of puzzle or cognitive impasse that prompts deeper reflection and true philosophical inquiry.`
  }
];

export default function App() {
  const [materialInput, setMaterialInput] = useState("");
  const [focusArea, setFocusArea] = useState("General Comprehensive Study");
  const [difficulty, setDifficulty] = useState("Advanced (High School / College)");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [studyGuide, setStudyGuide] = useState<StudyGuide | null>(null);

  // UI state for the interactive sections
  const [activeTab, setActiveTab] = useState<
    "summary" | "concepts" | "definitions" | "formulas" | "flashcards" | "quiz" | "shortAnswer" | "tips" | "plan" | "raw"
  >("summary");
  
  // MCQ Interactive state
  const [quizAnswers, setQuizAnswers] = useState<{ [key: number]: number }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  // Flashcards state
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Short Answer state
  const [shortAnswersInput, setShortAnswersInput] = useState<{ [key: number]: string }>({});
  const [revealedShortAnswers, setRevealedShortAnswers] = useState<{ [key: number]: boolean }>({});

  // 7-Day Revision Plan completion checklist state (cached in state)
  const [completedPlanTasks, setCompletedPlanTasks] = useState<{ [key: string]: boolean }>({});

  // Copy-to-clipboard state
  const [copiedRaw, setCopiedRaw] = useState(false);

  // Loading indicator random messages to improve user experience
  const [loadingStep, setLoadingStep] = useState(0);
  const loadingMessages = [
    "Reading and ingesting your study material...",
    "Extracting key concepts and critical vocabulary...",
    "Synthesizing formulas and core pedagogical axioms...",
    "Drafting active recall flashcards and custom quiz questions...",
    "Assembling a progressive 7-day revision program...",
    "Finalizing your interactive study companion dashboard..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 3500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Load a sample material
  const handleLoadSample = (sample: typeof SAMPLE_MATERIALS[0]) => {
    setMaterialInput(sample.content);
    setFocusArea(sample.focus);
    setDifficulty(sample.difficulty);
    setError(null);
  };

  // Call the backend API to generate the study guide
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialInput.trim()) {
      setError("Please paste some study notes or textbook material to proceed.");
      return;
    }

    setLoading(true);
    setError(null);
    setStudyGuide(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setCurrentFlashcardIndex(0);
    setIsFlipped(false);
    setShortAnswersInput({});
    setRevealedShortAnswers({});
    setCompletedPlanTasks({});

    try {
      const response = await fetch("/api/generate-guide", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          material: materialInput,
          focusArea,
          difficulty,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to generate study guide from server.");
      }

      const data: StudyGuide = await response.json();
      setStudyGuide(data);
      setActiveTab("summary");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred. Please verify your internet connection or try again.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to compile study guide into raw markdown format requested by user
  const generateRawMarkdown = (): string => {
    if (!studyGuide) return "";
    
    let md = `# Summary\n${studyGuide.summary}\n\n`;

    md += `# Key Concepts\n`;
    studyGuide.keyConcepts.forEach((concept) => {
      md += `## ${concept.title}\n${concept.explanation}\n\n`;
    });

    md += `# Important Definitions\n`;
    studyGuide.definitions.forEach((def) => {
      md += `* **${def.term}**: ${def.definition}\n  *Example*: ${def.example}\n\n`;
    });

    md += `# Formula Sheet\n`;
    if (studyGuide.formulas.length > 0) {
      studyGuide.formulas.forEach((form) => {
        md += `* **${form.name}**: \`${form.expression}\`\n  *Explanation*: ${form.explanation}\n\n`;
      });
    } else {
      md += `*No mathematical formulas are directly applicable to this topic.*\n\n`;
    }

    md += `# Flashcards\n`;
    studyGuide.flashcards.forEach((card, idx) => {
      md += `* **Flashcard ${idx + 1}**\n  *Front/Question*: ${card.front}\n  *Back/Answer*: ${card.back}\n\n`;
    });

    md += `# MCQ Quiz\n`;
    studyGuide.mcq.forEach((q, idx) => {
      md += `### ${idx + 1}. ${q.question}\n`;
      q.options.forEach((opt, oIdx) => {
        md += `  ${String.fromCharCode(65 + oIdx)}) ${opt}\n`;
      });
      md += `  *Correct Answer*: Option ${String.fromCharCode(65 + q.answerIndex)}\n`;
      md += `  *Explanation*: ${q.explanation}\n\n`;
    });

    md += `# Short Answer Questions\n`;
    studyGuide.shortAnswers.forEach((q, idx) => {
      md += `### Q${idx + 1}: ${q.question}\n`;
      md += `*Sample Model Answer*: ${q.sampleAnswer}\n\n`;
    });

    md += `# Exam Tips\n`;
    studyGuide.examTips.forEach((tip) => {
      md += `* ${tip}\n`;
    });
    md += `\n`;

    md += `# 7-Day Revision Plan\n`;
    studyGuide.revisionPlan.forEach((plan) => {
      md += `## ${plan.day}: ${plan.topic}\n`;
      plan.tasks.forEach((task) => {
        md += `* [ ] ${task}\n`;
      });
      md += `\n`;
    });

    return md;
  };

  const handleCopyRaw = async () => {
    const text = generateRawMarkdown();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRaw(true);
      setTimeout(() => setCopiedRaw(false), 2000);
    } catch (err) {
      console.error("Could not copy text: ", err);
    }
  };

  // MCQ handler
  const handleSelectOption = (qIdx: number, oIdx: number) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
  };

  const handleSubmitQuiz = () => {
    if (!studyGuide) return;
    let computedScore = 0;
    studyGuide.mcq.forEach((q, idx) => {
      if (quizAnswers[idx] === q.answerIndex) {
        computedScore += 1;
      }
    });
    setScore(computedScore);
    setQuizSubmitted(true);
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setScore(0);
  };

  // Revision Plan toggling
  const handleToggleTask = (day: string, taskIdx: number) => {
    const key = `${day}-${taskIdx}`;
    setCompletedPlanTasks((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 font-sans selection:bg-indigo-100 selection:text-indigo-950">
      {/* Visual Accent */}
      <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Header */}
        <header className="mb-8 text-center sm:text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2.5 mb-1.5">
              <span className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
                <GraduationCap className="h-6 w-6" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900">
                Study Guide Generator
              </h1>
            </div>
            <p className="text-sm text-slate-500 max-w-xl">
              Turn sparse textbook material, copy-pasted lectures, or miscellaneous review notes into a fully structured, 9-part interactive learning kit.
            </p>
          </div>
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium border border-slate-200">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" /> Powered by Gemini 3.5 Flash
            </span>
          </div>
        </header>

        {/* Dynamic Workspace */}
        <main className="space-y-8">
          
          {/* Input & Configurations Section */}
          <section id="input-section" className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-display font-semibold text-slate-900 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-indigo-600" /> Step 1: Provide Study Material
                </h2>
                <p className="text-xs text-slate-500">Paste your raw curriculum content, concepts, or raw text below.</p>
              </div>
              
              {/* Sample Quick Load */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-400 mr-1">Load sample:</span>
                {SAMPLE_MATERIALS.map((sample, i) => (
                  <button
                    key={i}
                    onClick={() => handleLoadSample(sample)}
                    type="button"
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-slate-300 rounded text-xs transition duration-150"
                  >
                    {sample.title.split(": ")[1]}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleGenerate} className="p-5 sm:p-6 space-y-6">
              <div>
                <label htmlFor="material-input" className="sr-only">Raw Study Notes</label>
                <textarea
                  id="material-input"
                  className="w-full min-h-[180px] p-4 text-sm bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-lg font-sans placeholder-slate-400 transition-all resize-y"
                  placeholder="Paste textbook definitions, lecture notes, lecture transcripts, math formulas, or copy-paste slide text here..."
                  value={materialInput}
                  onChange={(e) => setMaterialInput(e.target.value)}
                />
                <div className="mt-1.5 flex justify-between text-xs text-slate-400">
                  <span>Character count: {materialInput.length.toLocaleString()}</span>
                  <span>Minimum ~50 characters recommended</span>
                </div>
              </div>

              {/* Configurations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-slate-100">
                <div>
                  <label htmlFor="focus-area" className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Target Focus Area
                  </label>
                  <select
                    id="focus-area"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    value={focusArea}
                    onChange={(e) => setFocusArea(e.target.value)}
                  >
                    <option value="General Comprehensive Study">General Comprehensive Study</option>
                    <option value="Key Concepts & Core Definitions">Key Concepts & Core Definitions Focus</option>
                    <option value="Exam & Quiz Preparation">Exam & Quiz Practice Focus</option>
                    <option value="Practical Formulas & Core Principles">Formula Sheet & Principles Focus</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="difficulty" className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Target Difficulty Level
                  </label>
                  <select
                    id="difficulty"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option value="Standard (High School / School)">Standard (School / Introductory Level)</option>
                    <option value="Advanced (High School / College)">Advanced (High School / Undergraduate Level)</option>
                    <option value="Professional (Graduate / Competitive Exams)">Professional (Postgraduate / Competitive Exams)</option>
                  </select>
                </div>
              </div>

              {/* Error Box */}
              {error && (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-lg text-rose-800 text-sm flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-rose-950">Generation Error:</span> {error}
                  </div>
                </div>
              )}

              {/* Generate Button */}
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium text-sm rounded-lg shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Creating Your Guide...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Synthesize Complete Guide
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* In-flight Loading Screen */}
            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-slate-900/5 border-t border-slate-100 p-8 text-center space-y-4"
                >
                  <div className="inline-flex justify-center items-center">
                    <span className="flex h-3 w-3 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-600"></span>
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-slate-800">Gemini is processing</h3>
                    <p className="text-xs text-slate-500 italic max-w-md mx-auto">
                      "{loadingMessages[loadingStep]}"
                    </p>
                  </div>
                  <div className="w-48 bg-slate-200 h-1 rounded-full mx-auto overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full rounded-full animate-pulse transition-all duration-1000"
                      style={{ width: `${((loadingStep + 1) / loadingMessages.length) * 100}%` }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Interactive Study Dashboard (Rendered once studyGuide state has values) */}
          {studyGuide && (
            <section id="guide-dashboard" className="space-y-6">
              
              {/* Header block for loaded Study Companion */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900 text-white rounded-xl p-5 shadow-md">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-400/20 text-xs rounded-full font-medium">
                      {difficulty}
                    </span>
                    <span className="px-2.5 py-0.5 bg-slate-800 text-slate-300 text-xs rounded-full font-medium">
                      {focusArea}
                    </span>
                  </div>
                  <h2 className="text-xl font-display font-bold text-slate-100">
                    Your Interactive Study Companion Kit
                  </h2>
                  <p className="text-xs text-slate-400">
                    Custom tailored on {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} from your provided source notes.
                  </p>
                </div>
                
                {/* Export Options */}
                <div className="flex items-center gap-2 w-full md:w-auto">
                  <button
                    onClick={handleCopyRaw}
                    className="flex-1 md:flex-none px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    {copiedRaw ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy Raw Markdown Guide
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      const element = document.createElement("a");
                      const file = new Blob([generateRawMarkdown()], { type: 'text/markdown' });
                      element.href = URL.createObjectURL(file);
                      element.download = `Study_Guide_${studyGuide.keyConcepts[0]?.title.replace(/\s+/g, "_") || "Companion"}.md`;
                      document.body.appendChild(element);
                      element.click();
                      document.body.removeChild(element);
                    }}
                    className="flex-1 md:flex-none px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 font-medium text-xs rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" /> Export .MD File
                  </button>
                </div>
              </div>

              {/* 9 Section Tabs Layout */}
              <div className="flex flex-col lg:flex-row gap-6">
                
                {/* Left side Sidebar Navigation (desktop-only rail, switches to slider on mobile) */}
                <div className="lg:w-64 shrink-0">
                  <nav className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible border-b lg:border-b-0 lg:border-r border-slate-200 lg:pr-4 pb-2 lg:pb-0 gap-1 scrollbar-none">
                    
                    <button
                      onClick={() => setActiveTab("summary")}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal justify-start w-full ${
                        activeTab === "summary"
                          ? "bg-indigo-600 text-white shadow-sm font-semibold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <BookOpen className="h-4 w-4 shrink-0" />
                      <span>1. Summary</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("concepts")}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal justify-start w-full ${
                        activeTab === "concepts"
                          ? "bg-indigo-600 text-white shadow-sm font-semibold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Lightbulb className="h-4 w-4 shrink-0" />
                      <span>2. Key Concepts</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("definitions")}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal justify-start w-full ${
                        activeTab === "definitions"
                          ? "bg-indigo-600 text-white shadow-sm font-semibold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <BookMarked className="h-4 w-4 shrink-0" />
                      <span>3. Definitions</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("formulas")}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal justify-start w-full ${
                        activeTab === "formulas"
                          ? "bg-indigo-600 text-white shadow-sm font-semibold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <FileSpreadsheet className="h-4 w-4 shrink-0" />
                      <span>4. Formula Sheet</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("flashcards")}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal justify-start w-full ${
                        activeTab === "flashcards"
                          ? "bg-indigo-600 text-white shadow-sm font-semibold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <RotateCcw className="h-4 w-4 shrink-0" />
                      <span>5. Flashcards</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("quiz")}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal justify-start w-full ${
                        activeTab === "quiz"
                          ? "bg-indigo-600 text-white shadow-sm font-semibold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <HelpCircle className="h-4 w-4 shrink-0" />
                      <span>6. MCQ Quiz</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("shortAnswer")}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal justify-start w-full ${
                        activeTab === "shortAnswer"
                          ? "bg-indigo-600 text-white shadow-sm font-semibold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>7. Short Answers</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("tips")}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal justify-start w-full ${
                        activeTab === "tips"
                          ? "bg-indigo-600 text-white shadow-sm font-semibold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Sparkles className="h-4 w-4 shrink-0" />
                      <span>8. Exam Tips</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("plan")}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal justify-start w-full ${
                        activeTab === "plan"
                          ? "bg-indigo-600 text-white shadow-sm font-semibold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Calendar className="h-4 w-4 shrink-0" />
                      <span>9. Revision Plan</span>
                    </button>

                    <div className="h-px bg-slate-200 my-2 hidden lg:block" />

                    <button
                      onClick={() => setActiveTab("raw")}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal justify-start w-full ${
                        activeTab === "raw"
                          ? "bg-indigo-600 text-white shadow-sm font-semibold"
                          : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      }`}
                    >
                      <FileText className="h-4 w-4 shrink-0" />
                      <span>Raw Markdown</span>
                    </button>

                  </nav>
                </div>

                {/* Main Content Pane (Renders active tab layout) */}
                <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8 min-h-[450px]">
                  <AnimatePresence mode="wait">
                    
                    {/* Tab 1: Summary */}
                    {activeTab === "summary" && (
                      <motion.div
                        key="summary"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="border-b border-slate-100 pb-4">
                          <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                            <BookOpen className="h-5 w-5 text-indigo-600" /> Section 1: Summary
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">High-fidelity structured educational digest generated from your notes.</p>
                        </div>
                        <div className="prose prose-slate max-w-none text-slate-800 leading-relaxed text-sm">
                          <ReactMarkdown>{studyGuide.summary}</ReactMarkdown>
                        </div>
                      </motion.div>
                    )}

                    {/* Tab 2: Key Concepts */}
                    {activeTab === "concepts" && (
                      <motion.div
                        key="concepts"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="border-b border-slate-100 pb-4">
                          <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                            <Lightbulb className="h-5 w-5 text-indigo-600" /> Section 2: Key Concepts
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">Foundational thematic pillars synthesized from the material.</p>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                          {studyGuide.keyConcepts.map((concept, index) => (
                            <div key={index} className="p-5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100/50 hover:border-slate-300 transition-all space-y-2">
                              <div className="flex items-center gap-2">
                                <span className="h-5 w-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">
                                  {index + 1}
                                </span>
                                <h4 className="font-display font-bold text-slate-900 text-base">
                                  {concept.title}
                                </h4>
                              </div>
                              <p className="text-sm text-slate-700 leading-relaxed pl-7">
                                {concept.explanation}
                              </p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Tab 3: Definitions */}
                    {activeTab === "definitions" && (
                      <motion.div
                        key="definitions"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="border-b border-slate-100 pb-4">
                          <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                            <BookMarked className="h-5 w-5 text-indigo-600" /> Section 3: Important Definitions
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">Core terminology and glossary mappings needed for absolute subject mastery.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {studyGuide.definitions.map((def, index) => (
                            <div key={index} className="p-4 rounded-lg border border-slate-200 bg-white shadow-sm flex flex-col justify-between hover:shadow-md transition-all space-y-3">
                              <div className="space-y-1.5">
                                <span className="inline-block text-xs font-mono px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                                  Term {index + 1}
                                </span>
                                <h4 className="font-display font-bold text-indigo-900 text-base">
                                  {def.term}
                                </h4>
                                <p className="text-sm text-slate-700 leading-relaxed">
                                  {def.definition}
                                </p>
                              </div>
                              <div className="pt-2 border-t border-slate-100 bg-slate-50/50 p-2.5 rounded text-xs text-slate-600">
                                <span className="font-semibold text-slate-700 block mb-0.5">Example / Context:</span>
                                {def.example}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Tab 4: Formula Sheet */}
                    {activeTab === "formulas" && (
                      <motion.div
                        key="formulas"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="border-b border-slate-100 pb-4">
                          <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                            <FileSpreadsheet className="h-5 w-5 text-indigo-600" /> Section 4: Formula Sheet & Key Principles
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">Critical formulas, equations, or structural postulates relevant to the topic.</p>
                        </div>

                        {studyGuide.formulas && studyGuide.formulas.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {studyGuide.formulas.map((form, index) => (
                              <div key={index} className="p-5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100/50 hover:border-slate-300 transition-all space-y-3 flex flex-col justify-between">
                                <div className="space-y-2">
                                  <h4 className="font-display font-bold text-slate-900 text-sm">
                                    {form.name}
                                  </h4>
                                  <div className="bg-slate-950 text-emerald-400 p-3 rounded-md font-mono text-center text-sm tracking-wider shadow-inner select-all">
                                    {form.expression}
                                  </div>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
                                  <span className="font-semibold text-slate-700 block mb-1">Details & Application:</span>
                                  {form.explanation}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-lg max-w-lg mx-auto space-y-2">
                            <FileSpreadsheet className="h-8 w-8 text-slate-400 mx-auto" />
                            <h4 className="text-sm font-semibold text-slate-700">Non-Mathematical Topic</h4>
                            <p className="text-xs text-slate-500 px-6 leading-relaxed">
                              No scientific or mathematical equations were detected. For this subject area, study focus remains strictly on key core conceptual frameworks and definitions.
                            </p>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {/* Tab 5: Flashcards */}
                    {activeTab === "flashcards" && (
                      <motion.div
                        key="flashcards"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="border-b border-slate-100 pb-4">
                          <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                            <RotateCcw className="h-5 w-5 text-indigo-600" /> Section 5: Active Recall Flashcards
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">Tap cards to flip them and test your knowledge of vital concepts.</p>
                        </div>

                        {/* Interactive 3D Card Stage */}
                        <div className="max-w-md mx-auto space-y-6 pt-4">
                          <div
                            onClick={() => setIsFlipped(!isFlipped)}
                            className="w-full h-64 perspective-1000 cursor-pointer"
                          >
                            <div
                              className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                                isFlipped ? "rotate-y-180" : ""
                              }`}
                            >
                              {/* Front Side */}
                              <div className="absolute inset-0 w-full h-full backface-hidden bg-gradient-to-br from-indigo-50 to-white rounded-xl border-2 border-indigo-100 shadow-sm p-6 flex flex-col justify-between items-center text-center">
                                <div className="text-xs font-mono font-semibold text-indigo-500 uppercase tracking-wider">
                                  Active Recall Card {currentFlashcardIndex + 1} of {studyGuide.flashcards.length}
                                </div>
                                <div className="text-slate-900 font-display font-bold text-base md:text-lg px-4 leading-relaxed">
                                  {studyGuide.flashcards[currentFlashcardIndex]?.front}
                                </div>
                                <div className="text-xs text-slate-400 font-medium flex items-center gap-1">
                                  <Eye className="h-3.5 w-3.5" /> Click anywhere to flip
                                </div>
                              </div>

                              {/* Back Side */}
                              <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-slate-900 text-white rounded-xl border border-slate-800 shadow-lg p-6 flex flex-col justify-between items-center text-center">
                                <div className="text-xs font-mono font-semibold text-emerald-400 uppercase tracking-wider">
                                  Fact / Answer
                                </div>
                                <div className="text-slate-200 font-sans text-sm md:text-base px-4 overflow-y-auto leading-relaxed max-h-40">
                                  {studyGuide.flashcards[currentFlashcardIndex]?.back}
                                </div>
                                <div className="text-xs text-slate-500 font-medium">
                                  Click to flip back
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Navigation Controls */}
                          <div className="flex items-center justify-between px-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsFlipped(false);
                                setTimeout(() => {
                                  setCurrentFlashcardIndex((prev) => (prev > 0 ? prev - 1 : studyGuide.flashcards.length - 1));
                                }, 150);
                              }}
                              className="p-2 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 rounded-lg transition duration-150 cursor-pointer"
                              title="Previous Flashcard"
                            >
                              <ChevronLeft className="h-5 w-5" />
                            </button>
                            
                            <span className="text-xs font-medium text-slate-500">
                              Swipe or use arrows to navigate
                            </span>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsFlipped(false);
                                setTimeout(() => {
                                  setCurrentFlashcardIndex((prev) => (prev < studyGuide.flashcards.length - 1 ? prev + 1 : 0));
                                }, 150);
                              }}
                              className="p-2 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 rounded-lg transition duration-150 cursor-pointer"
                              title="Next Flashcard"
                            >
                              <ChevronRight className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Tab 6: MCQ Quiz */}
                    {activeTab === "quiz" && (
                      <motion.div
                        key="quiz"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                              <HelpCircle className="h-5 w-5 text-indigo-600" /> Section 6: MCQ Practice Quiz
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">Interactive review quiz with detailed rationales for each option.</p>
                          </div>
                          
                          {quizSubmitted && (
                            <div className="px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-semibold text-indigo-700 text-center">
                              Score: {score} / {studyGuide.mcq.length} ({(score / studyGuide.mcq.length) * 100}%)
                            </div>
                          )}
                        </div>

                        {/* Question List */}
                        <div className="space-y-6">
                          {studyGuide.mcq.map((item, qIdx) => {
                            const isAnswered = quizAnswers[qIdx] !== undefined;
                            return (
                              <div key={qIdx} className="p-5 border border-slate-200 rounded-xl bg-slate-50/50 space-y-4">
                                <div className="space-y-1">
                                  <span className="text-xs font-mono font-bold text-indigo-600">Question {qIdx + 1}</span>
                                  <h4 className="font-display font-bold text-slate-900 text-sm sm:text-base">
                                    {item.question}
                                  </h4>
                                </div>

                                <div className="grid grid-cols-1 gap-2.5">
                                  {item.options.map((opt, oIdx) => {
                                    const isSelected = quizAnswers[qIdx] === oIdx;
                                    const isCorrect = item.answerIndex === oIdx;
                                    
                                    let optionStyle = "border-slate-200 bg-white hover:bg-slate-100 hover:border-slate-300 text-slate-800";
                                    
                                    if (isSelected && !quizSubmitted) {
                                      optionStyle = "border-indigo-600 bg-indigo-50 text-indigo-950 font-medium";
                                    } else if (quizSubmitted) {
                                      if (isCorrect) {
                                        optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-950 font-medium ring-1 ring-emerald-500";
                                      } else if (isSelected && !isCorrect) {
                                        optionStyle = "border-rose-400 bg-rose-50 text-rose-950 ring-1 ring-rose-400";
                                      } else {
                                        optionStyle = "border-slate-200 bg-white opacity-60 text-slate-500";
                                      }
                                    }

                                    return (
                                      <button
                                        key={oIdx}
                                        type="button"
                                        disabled={quizSubmitted}
                                        onClick={() => handleSelectOption(qIdx, oIdx)}
                                        className={`w-full text-left p-3 text-xs sm:text-sm rounded-lg border transition-all duration-150 flex items-center justify-between ${optionStyle} ${
                                          !quizSubmitted ? "cursor-pointer" : "cursor-default"
                                        }`}
                                      >
                                        <span>
                                          <span className="font-mono font-semibold mr-2">{String.fromCharCode(65 + oIdx)})</span>
                                          {opt}
                                        </span>
                                        {quizSubmitted && isCorrect && (
                                          <span className="text-emerald-600 font-bold text-xs shrink-0 pl-2">✓ Correct</span>
                                        )}
                                        {quizSubmitted && isSelected && !isCorrect && (
                                          <span className="text-rose-600 font-bold text-xs shrink-0 pl-2">✗ Incorrect</span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Explanation Rationale (revealed post-submission) */}
                                {quizSubmitted && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs leading-relaxed space-y-1"
                                  >
                                    <span className="font-bold text-indigo-950 flex items-center gap-1">
                                      <Lightbulb className="h-3.5 w-3.5 text-indigo-600" /> Explanation:
                                    </span>
                                    <p className="text-slate-700">{item.explanation}</p>
                                  </motion.div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Quiz actions footer */}
                        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                          {quizSubmitted ? (
                            <button
                              onClick={handleResetQuiz}
                              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg shadow transition duration-150 flex items-center gap-2 cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" /> Retake Quiz
                            </button>
                          ) : (
                            <button
                              onClick={handleSubmitQuiz}
                              disabled={Object.keys(quizAnswers).length < studyGuide.mcq.length}
                              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 text-white font-semibold text-xs rounded-lg shadow hover:shadow-md transition duration-150 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                            >
                              Submit Quiz Results
                            </button>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {/* Tab 7: Short Answer Questions */}
                    {activeTab === "shortAnswer" && (
                      <motion.div
                        key="shortAnswer"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="border-b border-slate-100 pb-4">
                          <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-indigo-600" /> Section 7: Short Answer Questions
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">Answer questions in your own words, then cross-reference with model responses.</p>
                        </div>

                        <div className="space-y-6">
                          {studyGuide.shortAnswers.map((item, index) => (
                            <div key={index} className="p-5 border border-slate-200 rounded-xl bg-slate-50/50 space-y-4">
                              <div className="space-y-1">
                                <span className="text-xs font-mono font-bold text-indigo-600">Question {index + 1}</span>
                                <h4 className="font-display font-bold text-slate-900 text-sm sm:text-base">
                                  {item.question}
                                </h4>
                              </div>

                              <div>
                                <textarea
                                  className="w-full min-h-[90px] p-3 text-xs bg-white border border-slate-200 focus:border-indigo-500 rounded-lg placeholder-slate-400 font-sans"
                                  placeholder="Type your study notes or practice thoughts here for self-review..."
                                  value={shortAnswersInput[index] || ""}
                                  onChange={(e) =>
                                    setShortAnswersInput((prev) => ({ ...prev, [index]: e.target.value }))
                                  }
                                />
                              </div>

                              <div className="flex justify-between items-center pt-1">
                                <span className="text-xs text-slate-400 font-medium">
                                  {(shortAnswersInput[index] || "").trim().split(/\s+/).filter(Boolean).length} words
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedShortAnswers((prev) => ({ ...prev, [index]: !prev[index] }))
                                  }
                                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-850 rounded text-xs font-semibold flex items-center gap-1 cursor-pointer transition"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  {revealedShortAnswers[index] ? "Hide Model Answer" : "Reveal Model Answer"}
                                </button>
                              </div>

                              <AnimatePresence>
                                {revealedShortAnswers[index] && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="p-4 bg-emerald-50 border border-emerald-100 rounded-lg text-xs leading-relaxed space-y-1.5"
                                  >
                                    <span className="font-bold text-emerald-950 block">Ideal Model Response:</span>
                                    <p className="text-slate-800 font-sans">{item.sampleAnswer}</p>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Tab 8: Exam Tips */}
                    {activeTab === "tips" && (
                      <motion.div
                        key="tips"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="border-b border-slate-100 pb-4">
                          <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-indigo-600" /> Section 8: Exam Preparation Tips
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">High-yield pedagogical advice and trap warnings compiled specifically for this module.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {studyGuide.examTips.map((tip, index) => (
                            <div key={index} className="p-5 border border-amber-100 bg-amber-50/40 rounded-xl hover:bg-amber-50/70 transition flex items-start gap-3">
                              <span className="p-2 bg-amber-100 text-amber-700 rounded-lg mt-0.5">
                                <Lightbulb className="h-4 w-4" />
                              </span>
                              <div className="space-y-1">
                                <span className="text-xs font-mono font-bold text-amber-600">Strategy {index + 1}</span>
                                <p className="text-sm text-slate-800 leading-relaxed font-sans font-medium">
                                  {tip}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Tab 9: 7-Day Revision Plan */}
                    {activeTab === "plan" && (
                      <motion.div
                        key="plan"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-6"
                      >
                        <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                              <Calendar className="h-5 w-5 text-indigo-600" /> Section 9: 7-Day Revision Plan
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">Day-by-day learning schedules to progressively cement retention of your syllabus.</p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {studyGuide.revisionPlan.map((dayPlan, dayIdx) => (
                            <div key={dayIdx} className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
                              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="space-y-0.5">
                                  <span className="text-xs font-mono font-bold text-indigo-600 uppercase tracking-wider">{dayPlan.day}</span>
                                  <h4 className="font-display font-bold text-slate-900 text-sm sm:text-base">
                                    {dayPlan.topic}
                                  </h4>
                                </div>
                                <div className="text-xs text-slate-400 font-medium">
                                  {dayPlan.tasks.filter((_, tIdx) => completedPlanTasks[`${dayPlan.day}-${tIdx}`]).length} / {dayPlan.tasks.length} complete
                                </div>
                              </div>

                              <div className="p-4 sm:p-5 divide-y divide-slate-100">
                                {dayPlan.tasks.map((task, taskIdx) => {
                                  const key = `${dayPlan.day}-${taskIdx}`;
                                  const isDone = !!completedPlanTasks[key];
                                  return (
                                    <div
                                      key={taskIdx}
                                      onClick={() => handleToggleTask(dayPlan.day, taskIdx)}
                                      className={`py-3.5 flex items-start gap-3 transition-all duration-150 cursor-pointer select-none ${
                                        isDone ? "opacity-60" : "hover:bg-slate-50/50"
                                      } ${taskIdx === 0 ? "pt-0" : ""} ${taskIdx === dayPlan.tasks.length - 1 ? "pb-0" : ""}`}
                                    >
                                      <button
                                        type="button"
                                        className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-all ${
                                          isDone
                                            ? "bg-indigo-600 border-indigo-600 text-white"
                                            : "border-slate-300 hover:border-indigo-400"
                                        }`}
                                      >
                                        {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                                      </button>
                                      <p className={`text-xs sm:text-sm text-slate-700 leading-normal ${isDone ? "line-through text-slate-400" : ""}`}>
                                        {task}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Tab 10: Raw Markdown */}
                    {activeTab === "raw" && (
                      <motion.div
                        key="raw"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="border-b border-slate-100 pb-4 flex items-center justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                              <FileText className="h-5 w-5 text-indigo-600" /> Raw Markdown Content
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">Clean formatting matching the required outline structure.</p>
                          </div>
                          
                          <button
                            onClick={handleCopyRaw}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg shadow-sm transition duration-150 flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedRaw ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                            {copiedRaw ? "Copied!" : "Copy to Clipboard"}
                          </button>
                        </div>

                        <div className="relative">
                          <pre className="p-4 bg-slate-900 text-slate-100 text-xs font-mono rounded-lg overflow-x-auto max-h-[500px] leading-relaxed shadow-inner border border-slate-800 whitespace-pre-wrap select-all">
                            {generateRawMarkdown()}
                          </pre>
                        </div>
                      </motion.div>
                    )}

                  </AnimatePresence>
                </div>

              </div>

            </section>
          )}

        </main>

        {/* Footnotes */}
        <footer className="mt-16 text-center text-xs text-slate-400 border-t border-slate-200 pt-8 pb-12">
          <p>© {new Date().getFullYear()} Study Guide Generator. Clean typography, premium design, and offline local cache tracking.</p>
        </footer>

      </div>
    </div>
  );
}
