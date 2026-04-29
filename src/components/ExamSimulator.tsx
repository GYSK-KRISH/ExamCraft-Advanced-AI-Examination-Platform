import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, ChevronRight, Clock, Info, HelpCircle, Save, 
  ChevronDown, Maximize2, Monitor, AlertCircle, CheckCircle2, Sparkles, Loader2, X, ArrowRight, Trash2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import 'katex/dist/katex.min.css';
import { InlineMath } from 'react-katex';
import { cn } from '../lib/utils';
import { EXAM_PATTERNS, type ExamKey } from '../constants/examPatterns';
import { generateQuestionPaper } from '../services/huggingfaceService';

const renderText = (text: string = "") => {
  if (!text) return null;
  const parts = text.split(/(\$.*?\$)/g);
  return parts.map((part, i) => {
    if (part.startsWith('$') && part.endsWith('$')) {
      return <InlineMath key={i} math={part.slice(1, -1)} />;
    }
    return <span key={i}>{part}</span>;
  });
};

interface Question {
  id: string;
  text: string;
  options: string[];
  answerIndex: number;
  difficulty: string;
  topic: string;
  subject: string;
}

export type QuestionStatus =
  | "NOT_VISITED"
  | "NOT_ANSWERED"
  | "ANSWERED"
  | "MARKED"
  | "ANSWERED_MARKED";

interface Section {
  name: string;
  questions: Question[];
}

interface QuestionState {
  status: QuestionStatus;
  selectedOption: number | null;
}

interface ExamConfig {
  exam: ExamKey;
  subject: string;
  topic: string;
  mode: 'FULL_TEST' | 'SUBJECT_TEST' | 'CHAPTER_TEST';
  difficulty: string;
  questionCount: number;
  timeLimit: number;
}

const InstructionModal = ({ config, onStart, onBack }: { config: ExamConfig, onStart: () => void, onBack: () => void }) => {
  const [agreed, setAgreed] = useState(false);
  const pattern = EXAM_PATTERNS[config.exam] as any;

  return (
    <div className="flex-1 overflow-y-auto bg-[#F0F2F5] p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
        <div className="bg-gray-50 border-b p-6 flex justify-between items-center">
          <h2 className="text-xl font-bold uppercase tracking-tight text-gray-800">Registration Details & Instructions</h2>
          <button onClick={onBack} className="text-gray-400 hover:text-black transition-colors"><X size={24} /></button>
        </div>
        
        <div className="p-10 space-y-8 h-[60vh] overflow-y-auto text-gray-700 leading-relaxed font-sans">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-blue-50 p-6 rounded-2xl border border-blue-100">
            <div>
              <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">Candidate Name</p>
              <p className="text-lg font-black text-blue-900">KRISH SINGH</p>
            </div>
            <div>
              <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">Subject</p>
              <p className="text-lg font-black text-blue-900">{config.subject} ({pattern.name})</p>
            </div>
          </div>

          <section>
            <h3 className="font-bold text-black border-b mb-4 pb-2 text-lg">General Instructions:</h3>
            <ul className="list-decimal ml-6 space-y-3">
              <li>Total duration of examination is <b>{pattern.time} minutes</b>.</li>
              <li>The clock will be set at the server. The countdown timer in the top right corner of screen will display the remaining time available for you to complete the examination.</li>
              <li>The Question Palette displayed on the right side of screen will show the status of each question using the following symbols:</li>
            </ul>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
              <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-xl">
                 <div className="w-10 h-10 bg-gray-100 flex items-center justify-center font-bold text-xs ring-1 ring-gray-200">1</div>
                 <span className="text-sm font-medium text-gray-600">You have not visited the question yet.</span>
              </div>
              <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-xl">
                 <div className="w-10 h-10 bg-red-600 text-white flex items-center justify-center font-bold text-xs clip-pentagon">2</div>
                 <span className="text-sm font-medium text-gray-600">You have not answered the question.</span>
              </div>
              <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-xl">
                 <div className="w-10 h-10 bg-green-600 text-white flex items-center justify-center font-bold text-xs clip-pentagon">3</div>
                 <span className="text-sm font-medium text-gray-600">You have answered the question.</span>
              </div>
              <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-xl">
                 <div className="w-10 h-10 bg-purple-600 text-white flex items-center justify-center font-bold text-xs rounded-full">4</div>
                 <span className="text-sm font-medium text-gray-600">You have marked for review.</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-bold text-black border-b mb-4 pb-2 text-lg">Marking Scheme:</h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white font-black text-xl">+{pattern.marking?.correct || 4}</div>
                <div>
                   <p className="text-sm font-bold text-emerald-900">Correct Response</p>
                   <p className="text-xs text-emerald-600 leading-tight">Evaluation logic including partial credit if applicable.</p>
                </div>
              </div>
              <div className="bg-rose-50 p-5 rounded-2xl border border-rose-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-rose-500 rounded-full flex items-center justify-center text-white font-black text-xl">{pattern.marking?.wrong || -1}</div>
                <div>
                   <p className="text-sm font-bold text-rose-900">Incorrect Response</p>
                   <p className="text-xs text-rose-600 leading-tight">Negative marking applied for non-subjective types.</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="p-10 border-t bg-gray-50">
          <label className="flex items-start gap-4 cursor-pointer mb-8 group">
            <input 
              type="checkbox" 
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 w-6 h-6 rounded-lg accent-black cursor-pointer" 
            />
            <span className="text-sm font-bold text-gray-600 group-hover:text-black transition-colors leading-relaxed">
              I have read and understood the instructions. All computer hardware allotted to me are in proper working condition. I agree that in case of any discrepancy, the decision of the exam authority will be final and binding on me.
            </span>
          </label>
          <button 
            disabled={!agreed}
            onClick={onStart}
            className="w-full bg-black text-white p-6 rounded-3xl font-black text-xl disabled:opacity-30 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-2xl shadow-black/20"
          >
            I AM READY TO BEGIN
          </button>
        </div>
      </div>
    </div>
  );
};

const QuestionPaperModal = ({ sections, onClose }: { sections: Section[], onClose: () => void }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/80 backdrop-blur-md">
    <div className="bg-white w-full max-w-6xl h-full rounded-[48px] flex flex-col shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden">
      <div className="flex justify-between items-center p-10 border-b bg-gray-50">
        <div>
          <h2 className="text-3xl font-black italic serif text-black leading-none">Complete Syllabus View</h2>
          <p className="text-gray-400 text-sm mt-2 font-bold uppercase tracking-widest">Composite Question Repository</p>
        </div>
        <button onClick={onClose} className="p-3 hover:bg-black hover:text-white rounded-full transition-all duration-300">
           <X size={28} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-16 space-y-20 custom-scrollbar">
        {sections.map(sec => (
          <div key={sec.name}>
            <div className="flex items-center gap-4 mb-10">
               <div className="h-px flex-1 bg-gray-100" />
               <h3 className="text-xl font-black bg-black text-white px-8 py-3 rounded-full uppercase tracking-tighter">Section: {sec.name}</h3>
               <div className="h-px flex-1 bg-gray-100" />
            </div>
            <div className="space-y-16">
              {sec.questions.map((q, i) => (
                <div key={i} className="group relative">
                  <div className="flex gap-8">
                    <span className="text-3xl font-black text-gray-100 group-hover:text-black transition-colors duration-500">{(i+1).toString().padStart(2, '0')}</span>
                    <div className="space-y-10 flex-1">
                      <p className="text-2xl text-gray-900 leading-snug font-medium italic serif max-w-4xl">{renderText(q.text)}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                        {q.options.map((opt, oi) => (
                          <div key={oi} className="flex gap-4 items-center">
                             <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-xs font-black text-gray-400">
                                {String.fromCharCode(65+oi)}
                             </div>
                             <span className="text-lg text-gray-600 font-medium">{renderText(opt)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default function ExamSimulator({ onContextChange }: { onContextChange?: (ctx: string) => void }) {
  const [examStarted, setExamStarted] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [showPaper, setShowPaper] = useState(false);

  const [config, setConfig] = useState<ExamConfig>(() => {
    const defaultExam = "JEE_MAIN";
    return {
      exam: defaultExam,
      subject: EXAM_PATTERNS[defaultExam].sections[0].name,
      topic: "All Topics",
      mode: "FULL_TEST",
      difficulty: "Mixed",
      questionCount: 15,
      timeLimit: 180
    };
  });

  const handleExamChange = (exam: ExamKey) => {
    const pattern = EXAM_PATTERNS[exam];
    const firstSubject = pattern.sections[0].name;
    setConfig({
      ...config,
      exam,
      subject: firstSubject,
      topic: "All Topics"
    });
  };

  const [sections, setSections] = useState<Section[]>([]);
  const [currentSectionIdx, setCurrentSectionIdx] = useState(0);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [examStates, setExamStates] = useState<Record<string, QuestionState>>(() => {
    const saved = localStorage.getItem('nta_exam_state');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    if (examStarted && Object.keys(examStates).length > 0) {
      localStorage.setItem('nta_exam_state', JSON.stringify(examStates));
    }
  }, [examStates, examStarted]);

  const [isFinished, setIsFinished] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handler = () => {
      if (examStarted && !isFinished && document.hidden) {
        console.warn("Tab switching detected!");
      }
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [examStarted, isFinished]);

  useEffect(() => {
    if (!examStarted || isFinished || !sections[currentSectionIdx]) return;
    const qId = sections[currentSectionIdx].questions[currentQuestionIdx].id;
    if (examStates[qId]?.status === "NOT_VISITED") {
      updateState(qId, { status: "NOT_ANSWERED" });
    }
  }, [currentQuestionIdx, currentSectionIdx, examStarted, isFinished, sections, examStates]);

  const startExam = async () => {
    if (loading) return;
    setLoading(true);
    setShowInstructions(false);
    
    const pattern = EXAM_PATTERNS[config.exam] as any;
    setTimeLeft(pattern.time * 60);

    const hasHfKey = !!import.meta.env.VITE_HUGGINGFACE_API_KEY;

    if (!hasHfKey) {
      const fallbackQuestions = [
        { id: 'f1', text: "A solid sphere rolls down an inclined plane. The ratio of rotational KE to total KE is:", options: ["2/5", "2/7", "5/7", "1/2"], answerIndex: 1, difficulty: "Medium", topic: "Rotational Mechanics", subject: "Physics" },
        { id: 'f2', text: "The work done in blowing a soap bubble of surface tension T and radius R is:", options: ["$4\pi R^2 T$", "$8\pi R^2 T$", "$2\pi R^2 T$", "Zero"], answerIndex: 1, difficulty: "Easy", topic: "Surface Tension", subject: "Physics" }
      ];
      const fallbackSections = [{ name: "Physics", questions: fallbackQuestions }];
      setSections(fallbackSections);
      initExamStates(fallbackSections);
      setLoading(false);
      return;
    }

    try {
      console.log("Generating questions with config:", config);
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }

      let generatedSections: Section[] = [];
      const performanceCtx = analysis ? `Previous weaknesses identified: ${analysis.labels.join(', ')}. Target accuracy was ${results?.accuracy?.toFixed(1) || 0}%. Focus on improving these areas.` : "";

      if (config.mode === 'FULL_TEST') {
        // Generate for each section in pattern
        for (const sectionDef of pattern.sections) {
          // For demo, generate fewer questions than real exam to avoid timeout
          const qCount = Math.min(sectionDef.total, 5); 
            const aiQuestionsRaw = await generateQuestionPaper({
              exam: config.exam,
              subject: sectionDef.name,
              topic: "Mix of standard chapters",
              mode: config.mode,
              difficulty: config.difficulty,
              question_count: qCount,
              time_limit: config.timeLimit,
              performanceContext: performanceCtx
            });
            
            let aiQuestions = [...aiQuestionsRaw];
            if (aiQuestions.length < qCount) {
              const needed = qCount - aiQuestions.length;
              const fallbacks = Array.from({ length: needed }).map((_, idx) => ({
                text: `Quantum equilibrium state question #${idx + 1} for ${sectionDef.name} synthesis fail. Calculate the probability density $\Psi^2$.`,
                options: ["$\Psi = 0$", "$\Psi = 1$", "$\Psi = \infty$", "None"],
                answerIndex: 0,
                difficulty: "Medium",
                topic: "Quantum Theory",
                subject: sectionDef.name
              }));
              aiQuestions = [...aiQuestions, ...fallbacks];
            }
            
            console.log(`AI Questions for ${sectionDef.name}:`, aiQuestions);
            
            const formatted = aiQuestions.map((q: any, i: number) => ({
              ...q,
              id: `ai-${sectionDef.name}-${i}`,
              text: q.text || q.question,
              options: q.options || ["A", "B", "C", "D"],
              answerIndex: typeof q.answerIndex === 'number' ? q.answerIndex : ['A', 'B', 'C', 'D'].indexOf(q.correct_answer || 'A'),
              difficulty: q.difficulty || "Medium",
              topic: q.topic || "General",
              subject: sectionDef.name
            }));
            
            generatedSections.push({ name: sectionDef.name, questions: formatted });
          }
        } else {
          // Single section for Subject/Chapter test
          const aiQuestionsRaw = await generateQuestionPaper({
            exam: config.exam,
            subject: config.subject,
            topic: config.topic,
            mode: config.mode,
            difficulty: config.difficulty,
            question_count: config.questionCount,
            time_limit: config.timeLimit,
            performanceContext: performanceCtx
          });
          
          let aiQuestions = [...aiQuestionsRaw];
          if (aiQuestions.length < config.questionCount) {
             const needed = config.questionCount - aiQuestions.length;
             const fallbacks = Array.from({ length: needed }).map((_, idx) => ({
               text: `Topic focus: ${config.topic}. Synthesis anomaly detected in neural path. Define the boundary conditions for $\nabla^2 \phi = 0$.`,
               options: ["$\phi = 0$", "$\phi = C$", "Harmonic", "Infinite"],
               answerIndex: 2,
               difficulty: config.difficulty,
               topic: config.topic,
               subject: config.subject
             }));
             aiQuestions = [...aiQuestions, ...fallbacks];
          }
          
          console.log("AI Questions:", aiQuestions);
          
          const formatted = aiQuestions.map((q: any, i: number) => ({
            ...q,
            id: `ai-${i}`,
            text: q.text || q.question,
            options: q.options || ["A", "B", "C", "D"],
            answerIndex: typeof q.answerIndex === 'number' ? q.answerIndex : ['A', 'B', 'C', 'D'].indexOf(q.correct_answer || 'A'),
            difficulty: q.difficulty || "Medium",
            topic: q.topic || "General",
            subject: config.subject
          }));
        
        generatedSections.push({ name: config.subject, questions: formatted });
      }

      setSections(generatedSections);
      initExamStates(generatedSections);
    } catch (e) {
      console.error("AI Generation failed", e);
      alert("Neural synthesis failed. Please check your connectivity and try again.");
      setExamStarted(false);
    } finally {
      setLoading(false);
    }
  };

  const initExamStates = (secs: Section[]) => {
    const states: Record<string, QuestionState> = {};
    secs.forEach(sec => {
      sec.questions.forEach(q => {
        states[q.id] = { status: "NOT_VISITED", selectedOption: null };
      });
    });
    setExamStates(states);
  };

  const updateState = (qId: string, updates: Partial<QuestionState>) => {
    setExamStates(prev => ({
      ...prev,
      [qId]: { ...prev[qId], ...updates }
    }));
  };

  const handleOptionSelect = (idx: number) => {
    const qId = sections[currentSectionIdx].questions[currentQuestionIdx].id;
    const currentStatus = examStates[qId].status;
    updateState(qId, {
      selectedOption: idx,
      status: (currentStatus === "MARKED" || currentStatus === "ANSWERED_MARKED") ? "ANSWERED_MARKED" : "ANSWERED"
    });
  };

  const handleMarkForReview = () => {
    const qId = sections[currentSectionIdx].questions[currentQuestionIdx].id;
    const state = examStates[qId];
    if (state.selectedOption !== null) {
      updateState(qId, { status: "ANSWERED_MARKED" });
    } else {
      updateState(qId, { status: "MARKED" });
    }
    handleNext();
  };

  const handleNext = () => {
    const section = sections[currentSectionIdx];
    if (currentQuestionIdx < section.questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else if (currentSectionIdx < sections.length - 1) {
      setCurrentSectionIdx(currentSectionIdx + 1);
      setCurrentQuestionIdx(0);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx(currentQuestionIdx - 1);
    } else if (currentSectionIdx > 0) {
      const prevSection = sections[currentSectionIdx - 1];
      setCurrentSectionIdx(currentSectionIdx - 1);
      setCurrentQuestionIdx(prevSection.questions.length - 1);
    }
  };

  const handleFinish = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const confirmed = window.confirm("Are you sure you want to finish the exam?");
    if (!confirmed) {
      setIsSubmitting(false);
      return;
    }

    let score = 0;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const pattern = EXAM_PATTERNS[config.exam] as any;
    
    const responses: any[] = [];

    sections.forEach(sec => {
      sec.questions.forEach(q => {
        const state = examStates[q.id];
        const isCorrect = state.selectedOption === q.answerIndex;
        
        if (state.selectedOption === q.answerIndex) {
          score += pattern.marking?.correct || 4;
          correct++;
        } else if (state.selectedOption !== null) {
          score += pattern.marking?.wrong || -1;
          wrong++;
        } else {
          skipped++;
        }

        responses.push({
          topic: q.topic,
          isCorrect,
          answered: state.selectedOption !== null
        });
      });
    });

    const res = {
      score,
      accuracy: (correct / (sections.reduce((acc, s) => acc + s.questions.length, 0) || 1)) * 100,
      correct,
      wrong,
      skipped,
      total: sections.reduce((acc, s) => acc + s.questions.length, 0)
    };

    setResults(res);
    setIsFinished(true);
    localStorage.removeItem('nta_exam_state');

    // AI Analysis
    setAnalyzing(true);
    try {
      const { analyzeWeakness } = await import('../services/huggingfaceService');
      const weakAnalysis = await analyzeWeakness(responses);
      setAnalysis(weakAnalysis);
    } catch (e) {
      console.error("Analysis failed", e);
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    if (examStarted && !loading && !isFinished && !showInstructions) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setTimeout(() => handleFinish(), 0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [examStarted, loading, isFinished, showInstructions]);

  useEffect(() => {
    const section = sections[currentSectionIdx];
    const q = section?.questions[currentQuestionIdx];
    if (q && examStarted) {
      onContextChange?.(`The student is currently solving a ${q.difficulty} question about ${q.topic} in the ${section.name} section of a ${config.exam} exam.`);
    }
  }, [currentQuestionIdx, currentSectionIdx, sections, examStarted, onContextChange]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getStatusStyle = (status: QuestionStatus, active: boolean) => {
    const base = "w-10 h-10 flex items-center justify-center font-bold text-sm transition-all relative ";
    const ring = active ? "ring-2 ring-black ring-offset-2 scale-110 z-10 shadow-lg " : "";
    
    switch (status) {
      case "ANSWERED": return base + ring + "bg-green-600 text-white clip-pentagon shadow-emerald-200";
      case "NOT_ANSWERED": return base + ring + "bg-red-600 text-white clip-pentagon shadow-rose-200";
      case "MARKED": return base + ring + "bg-purple-600 text-white rounded-full shadow-purple-200";
      case "ANSWERED_MARKED": return base + ring + "bg-purple-600 text-white rounded-full shadow-purple-200 after:content-[''] after:absolute after:-bottom-1 after:-right-1 after:w-4 after:h-4 after:bg-green-500 after:rounded-full after:border-2 after:border-white after:shadow-sm";
      default: return base + ring + "bg-gray-100 text-gray-400 border border-gray-200";
    }
  };

  const currentQuestion = sections[currentSectionIdx]?.questions[currentQuestionIdx];
  const currentState = examStates[currentQuestion?.id] || { status: "NOT_VISITED", selectedOption: null };

  if (loading) {
    return (
      <div className="h-screen bg-black flex flex-col items-center justify-center text-white p-6 text-center">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="mb-8"
        >
          <Sparkles size={100} className="text-blue-400 opacity-80" />
        </motion.div>
        <h2 className="text-5xl font-black italic serif mb-4 tracking-tighter uppercase">Initializing Neural Matrix</h2>
        <div className="flex items-center gap-6 text-blue-400 font-mono text-lg font-bold">
          <Loader2 className="animate-spin" />
          <span className="tracking-widest">Synthesizing Pattern-Aligned MCQs...</span>
        </div>
        <p className="mt-12 text-white/30 max-w-lg text-sm leading-relaxed font-bold uppercase tracking-widest">
           Mistral-Instruct-v0.3 & Zephyr-7B active. Orchestrating difficulty curves for {config.exam}.
        </p>
      </div>
    );
  }

  if (examStarted && !showInstructions && !loading && (!sections.length || !sections[0]?.questions.length)) {
    return (
      <div className="h-screen bg-black flex flex-col items-center justify-center text-white">
        <Loader2 className="animate-spin mb-4" size={48} />
        <p className="font-black italic serif text-2xl uppercase">Synchronizing Neural Data...</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#F8F9FA] flex flex-col overflow-hidden font-sans selection:bg-black selection:text-white">
      {!examStarted && !showInstructions ? (
        <div className="flex-1 overflow-y-auto p-12">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto bg-white rounded-[48px] border border-gray-100 shadow-[0_32px_120px_rgba(0,0,0,0.08)] overflow-hidden"
          >
             <div className="bg-black p-12 text-white flex justify-between items-center relative overflow-hidden">
                <div className="relative z-10">
                  <h2 className="text-4xl font-black italic serif leading-tight">Session Parameters</h2>
                  <p className="text-white/40 mt-4 text-xs font-black uppercase tracking-[0.3em]">Neural Diagnostic Protocol v4.2</p>
                </div>
                <Sparkles className="text-blue-400 w-16 h-16 opacity-50 relative z-10" />
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
             </div>

             <div className="p-12 grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="space-y-4">
                   <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                      <Monitor size={12} /> Target Examination
                   </label>
                   <select 
                     value={config.exam} 
                     onChange={(e) => handleExamChange(e.target.value as ExamKey)}
                     className="w-full bg-gray-50 border-2 border-gray-50 p-5 rounded-3xl outline-none focus:border-black focus:bg-white transition-all font-black text-lg"
                   >
                      {Object.keys(EXAM_PATTERNS).map(key => (
                        <option key={key} value={key}>{(EXAM_PATTERNS as any)[key].name}</option>
                      ))}
                   </select>
                </div>

                <div className="space-y-4">
                   <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                      <Save size={12} /> Operating Mode
                   </label>
                   <select 
                     value={config.mode}
                     onChange={(e) => setConfig({...config, mode: e.target.value as any})}
                     className="w-full bg-gray-50 border-2 border-gray-50 p-5 rounded-3xl outline-none focus:border-black focus:bg-white transition-all font-black text-lg"
                   >
                      <option value="FULL_TEST">Full Mock Test</option>
                      <option value="SUBJECT_TEST">Subject Wise</option>
                      <option value="CHAPTER_TEST">Chapter Wise</option>
                   </select>
                </div>

                <div className="space-y-4">
                   <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                      <HelpCircle size={12} /> Target Subject
                   </label>
                   <select 
                     value={config.subject}
                     onChange={(e) => setConfig({...config, subject: e.target.value, topic: "All Topics"})}
                     className="w-full bg-gray-50 border-2 border-gray-50 p-5 rounded-3xl outline-none focus:border-black focus:bg-white transition-all font-black text-lg"
                     disabled={config.mode === 'FULL_TEST'}
                   >
                      {EXAM_PATTERNS[config.exam].sections.map(s => (
                        <option key={s.name} value={s.name}>{s.name}</option>
                      ))}
                   </select>
                </div>

                {config.mode === 'CHAPTER_TEST' && (
                  <div className="space-y-4">
                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                        <Info size={12} /> Target Chapter
                    </label>
                    <select 
                      value={config.topic}
                      onChange={(e) => setConfig({...config, topic: e.target.value})}
                      className="w-full bg-gray-50 border-2 border-gray-50 p-5 rounded-3xl outline-none focus:border-black focus:bg-white transition-all font-black text-lg"
                    >
                        <option value="All Topics">All Chapters</option>
                        {(EXAM_PATTERNS[config.exam] as any).syllabus[config.subject]?.map((t: string) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                  </div>
                )}

                <div className="space-y-4">
                   <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                      <AlertCircle size={12} /> Adversarial Difficulty
                   </label>
                   <select 
                     value={config.difficulty}
                     onChange={(e) => setConfig({...config, difficulty: e.target.value})}
                     className="w-full bg-gray-50 border-2 border-gray-50 p-5 rounded-3xl outline-none focus:border-black focus:bg-white transition-all font-black text-lg"
                   >
                      <option value="Easy">Standard</option>
                      <option value="Mixed">Adaptive (Smart Mix)</option>
                      <option value="Hard">Terminal (Advanced Theory)</option>
                   </select>
                </div>

                <div className="space-y-4">
                   <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                      <Clock size={12} /> Question Volumetric: {config.questionCount}
                   </label>
                   <div className="pt-4">
                    <input 
                      type="range" min="5" max="30" step="5"
                      value={config.questionCount}
                      onChange={(e) => setConfig({...config, questionCount: parseInt(e.target.value)})}
                      className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-black"
                    />
                    <div className="flex justify-between mt-4 text-[10px] font-black text-gray-300">
                        <span>MIN: 5</span>
                        <span>MAX: 30</span>
                    </div>
                   </div>
                </div>
             </div>

             <div className="px-12 pb-12">
               <div className="mb-12">
                 <div className="flex justify-between items-center mb-6">
                   <h4 className="text-xs font-black uppercase tracking-[0.3em] text-gray-400">Sectional Weightage & Syllabus</h4>
                   <div className="h-px flex-1 bg-gray-50 ml-6" />
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                   {(EXAM_PATTERNS[config.exam] as any).syllabus[config.subject]?.map((t: string) => (
                     <div key={t} className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100 flex items-center justify-between group hover:bg-black hover:border-black transition-all">
                       <span className="text-[11px] font-bold text-gray-600 group-hover:text-white">{t}</span>
                       <span className="text-[9px] font-black bg-blue-100 text-blue-600 px-2 py-1 rounded-lg group-hover:bg-blue-500 group-hover:text-white">HIGH WEIGHT</span>
                     </div>
                   ))}
                 </div>
               </div>

                <button 
                  onClick={() => {
                    setExamStarted(true);
                    setShowInstructions(true);
                  }}
                  className="w-full bg-black text-white p-7 rounded-[32px] font-black text-xl hover:translate-y-[-4px] active:translate-y-[2px] transition-all shadow-[0_20px_40px_rgba(0,0,0,0.2)] flex items-center justify-center gap-4 group"
                >
                   SYNTHESIZE SESSION <ArrowRight className="group-hover:translate-x-2 transition-transform" />
                </button>
             </div>
          </motion.div>
        </div>
      ) : showInstructions ? (
        <InstructionModal config={config} onStart={startExam} onBack={() => {setExamStarted(false); setShowInstructions(false);}} />
      ) : isFinished && results ? (
        <div className="flex-1 p-12 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-[48px] border border-gray-100 shadow-[0_32px_100px_rgba(0,0,0,0.05)] p-16 text-center"
            >
               <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-10">
                  <CheckCircle2 size={48} />
               </div>
               <h2 className="text-5xl font-black italic serif text-gray-900 leading-tight">Diagnostic Analysis Terminal</h2>
               <p className="text-gray-400 mt-4 mb-16 text-lg font-medium">Neural performance metrics synchronized to your core profile.</p>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-16">
                  <div className="bg-gray-50/50 p-10 rounded-[32px] border border-gray-100 text-left relative overflow-hidden group">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Aggregate Score</p>
                     <p className="text-6xl font-black text-black group-hover:scale-110 transition-transform origin-left duration-500">{results.score}<span className="text-2xl text-gray-300 ml-2">/ {results.total * 4}</span></p>
                     <div className="mt-8 flex gap-6 text-[11px] font-black uppercase tracking-tighter">
                        <span className="text-emerald-600 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-600" /> Correct: {results.correct}</span>
                        <span className="text-rose-600 flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-rose-600" /> Inaccurate: {results.wrong}</span>
                     </div>
                  </div>
                  <div className="bg-gray-50/50 p-10 rounded-[32px] border border-gray-100 text-left group">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Precision Quotient</p>
                     <p className="text-6xl font-black text-emerald-600 group-hover:scale-110 transition-transform origin-left duration-500">{results.accuracy.toFixed(1)}<span className="text-2xl ml-1">%</span></p>
                     <div className="mt-8 h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${results.accuracy}%` }} />
                     </div>
                  </div>
               </div>

               {(analyzing || analysis) && (
                 <div className="mb-16 text-left bg-blue-50/30 rounded-[40px] p-12 border border-blue-100/50">
                    <div className="flex items-center gap-4 mb-8">
                      <Sparkles className="text-blue-500" />
                      <h3 className="text-xl font-black italic serif">AI Weakness Identification</h3>
                    </div>
                    
                    {analyzing ? (
                      <div className="flex items-center gap-4 text-blue-400 font-bold animate-pulse">
                         <Loader2 className="animate-spin" />
                         <span>Scanning neural response patterns for cognitive biases...</span>
                      </div>
                    ) : (
                      <div className="space-y-6">
                         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {analysis.labels.map((label: string, i: number) => (
                               <div key={label} className="bg-white p-6 rounded-3xl border border-blue-50 shadow-sm">
                                  <p className="text-[10px] font-black text-gray-400 uppercase mb-2">{label}</p>
                                  <p className="text-2xl font-black text-blue-900">{(analysis.scores[i] * 100).toFixed(0)}%</p>
                               </div>
                            ))}
                         </div>
                         <p className="text-sm font-medium text-blue-800 bg-white/50 p-6 rounded-2xl border border-blue-50 leading-relaxed italic">
                            <b>Diagnostic Note:</b> Your performance indicates a high susceptibility to 
                            <span className="text-blue-900 font-bold"> {analysis.labels[0]}</span>. 
                            Consider focused drill sessions in 
                            <span className="text-blue-900 font-bold"> {config.subject}</span> 
                            targeting fundamental concepts to improve score stability.
                         </p>
                      </div>
                    )}
                 </div>
               )}

               <div className="flex flex-col sm:flex-row gap-6 justify-center">
                  <button 
                    onClick={() => window.location.reload()}
                    className="bg-black text-white px-12 py-6 rounded-3xl font-black text-lg hover:bg-gray-800 transition-all shadow-xl shadow-black/10"
                  >
                      Return to Command Center
                  </button>
                  <button className="bg-white border-2 border-gray-100 text-gray-400 px-12 py-6 rounded-3xl font-black text-lg hover:border-black hover:text-black transition-all">
                      Export Detailed PDF
                  </button>
               </div>
            </motion.div>
          </div>
        </div>
      ) : (
        <>
          {/* Header */}
          <header className="bg-black text-white px-10 py-6 flex justify-between items-center shadow-2xl z-20 relative">
            <div className="flex items-center gap-8">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center font-black italic">EC</div>
                  <h1 className="text-xl font-black italic serif tracking-tight">{EXAM_PATTERNS[config.exam].name} <span className="text-white/40 not-italic serif">SIMULATOR v4</span></h1>
               </div>
               
               <div className="hidden lg:flex items-center gap-2">
                 {sections.map((sec, i) => (
                   <button
                     key={i}
                     onClick={() => {setCurrentSectionIdx(i); setCurrentQuestionIdx(0);}}
                     className={cn(
                       "px-6 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all",
                       currentSectionIdx === i 
                        ? "bg-white text-black shadow-lg shadow-white/10" 
                        : "text-white/40 hover:text-white"
                     )}
                   >
                     {sec.name}
                   </button>
                 ))}
               </div>
            </div>

            <div className="flex items-center gap-8">
              <div className="flex items-center gap-4 bg-white/5 border border-white/5 px-6 py-3 rounded-[20px]">
                 <Clock size={20} className="text-blue-400" />
                 <span className="font-mono text-2xl font-black tabular-nums tracking-wider text-blue-400">{formatTime(timeLeft)}</span>
              </div>
              
              <div className="flex items-center gap-4 border-l border-white/10 pl-8">
                 <button 
                   onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                   className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center text-[10px] font-black hover:bg-white/5 transition-colors"
                 >
                    {lang === 'en' ? 'HI' : 'EN'}
                 </button>
                 <button 
                  onClick={handleFinish}
                  className="bg-rose-500 text-white px-8 py-3.5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-rose-600 transition-all shadow-xl shadow-rose-500/20 active:translate-y-1"
                >
                  Terminate Exam
                </button>
              </div>
            </div>
          </header>

          <div className="flex-1 flex overflow-hidden">
            {/* Left: Question Area */}
            <div className="flex-1 flex flex-col bg-white border-r border-gray-100 relative">
               <div className="px-10 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                  <div className="flex items-center gap-4">
                    <span className="bg-black text-white px-5 py-2 rounded-full text-[11px] font-black uppercase tracking-[0.2em]">
                      Question {currentQuestionIdx + 1}
                    </span>
                    <div className="h-4 w-px bg-gray-200" />
                    <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">
                       Section: {sections[currentSectionIdx]?.name}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-8 text-[11px] font-black tracking-widest">
                     <div className="flex items-center gap-2 group">
                        <div className="w-5 h-5 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">+</div>
                        <span className="text-emerald-600">{(EXAM_PATTERNS[config.exam] as any).marking?.correct || 4} POINT</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">-</div>
                        <span className="text-rose-600">{(EXAM_PATTERNS[config.exam] as any).marking?.wrong || -1} POINT</span>
                     </div>
                  </div>
               </div>

               <div className="flex-1 p-16 overflow-y-auto custom-scrollbar">
                  <div className="max-w-4xl mx-auto">
                     <div className="flex items-start gap-10 mb-16">
                        <span className="text-4xl font-black text-gray-100">{(currentQuestionIdx + 1).toString().padStart(2, '0')}.</span>
                        <div className="space-y-6">
                          <p className="text-3xl text-gray-900 leading-snug font-medium italic serif">
                            {renderText(currentQuestion?.text)}
                          </p>
                          <div className="flex gap-4">
                            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 rounded-full text-[10px] font-black text-gray-500 uppercase tracking-widest">
                              <Info size={10} /> Topic: {currentQuestion?.topic}
                            </span>
                            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 rounded-full text-[10px] font-black text-blue-500 uppercase tracking-widest">
                              <Sparkles size={10} /> {currentQuestion?.difficulty} Complexity
                            </span>
                          </div>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-20">
                        {currentQuestion?.options.map((opt, i) => (
                          <motion.label 
                            key={i}
                            whileHover={{ scale: 1.02, x: 5 }}
                            whileTap={{ scale: 0.98 }}
                            className={cn(
                              "flex items-center gap-6 p-6 rounded-[32px] border-2 transition-all cursor-pointer group shadow-sm",
                              currentState.selectedOption === i 
                                ? "border-black bg-black text-white shadow-xl shadow-black/10" 
                                : "border-gray-100 bg-gray-50/50 hover:border-gray-200 hover:bg-white"
                            )}
                            onClick={() => handleOptionSelect(i)}
                          >
                             <div className={cn(
                               "flex-none w-10 h-10 rounded-2xl border-2 flex items-center justify-center font-black text-sm transition-all duration-300",
                               currentState.selectedOption === i ? "border-white/20 bg-white/10 text-white" : "border-gray-200 bg-white text-gray-400 group-hover:border-black group-hover:text-black"
                             )}>
                                {String.fromCharCode(65 + i)}
                             </div>
                             <span className="text-xl font-medium leading-tight">{renderText(opt)}</span>
                          </motion.label>
                        ))}
                     </div>
                  </div>
               </div>

               <div className="p-10 bg-white border-t border-gray-100 flex justify-between items-center shadow-[0_-20px_60px_rgba(0,0,0,0.02)]">
                  <div className="flex gap-6">
                     <button 
                       onClick={handleMarkForReview}
                       className="px-10 py-4 bg-white border-2 border-purple-100 text-purple-600 rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all active:scale-95 shadow-md shadow-purple-500/5 flex items-center gap-2"
                     >
                       <HelpCircle size={16} /> Mark for Review
                     </button>
                     <button 
                       onClick={() => updateState(currentQuestion.id, { selectedOption: null, status: 'NOT_ANSWERED' })}
                       className="px-8 py-4 text-gray-400 hover:text-rose-500 transition-colors font-black text-xs uppercase tracking-widest flex items-center gap-2"
                     >
                       <Trash2 size={16} /> Clear Response
                     </button>
                  </div>
                  <div className="flex gap-4">
                     <button 
                       disabled={currentQuestionIdx === 0 && currentSectionIdx === 0}
                       onClick={handlePrev}
                       className="p-4 border-2 border-gray-100 rounded-[20px] hover:border-black hover:bg-black hover:text-white disabled:opacity-20 transition-all active:scale-90"
                     >
                       <ChevronLeft size={28} />
                     </button>
                     <button 
                       onClick={currentQuestionIdx === sections[currentSectionIdx].questions.length - 1 && currentSectionIdx === sections.length - 1 ? handleFinish : handleNext}
                       className="bg-black text-white px-16 py-4 rounded-[20px] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-black/20 hover:translate-y-[-2px] active:translate-y-[2px] transition-all flex items-center gap-3 group"
                     >
                       {currentQuestionIdx === sections[currentSectionIdx].questions.length - 1 && currentSectionIdx === sections.length - 1 ? 'TERMINATE SESSION' : 'SAVE & NEXT'}
                       <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                     </button>
                  </div>
               </div>
            </div>

            {/* Right: Palette Area */}
            <div className="w-[420px] bg-white flex flex-col border-l border-gray-100 relative z-10 selection:bg-none">
               <div className="p-8 border-b border-gray-100 bg-gray-50/30">
                  <div className="flex items-center gap-6">
                     <div className="relative">
                        <div className="w-20 h-20 bg-black rounded-[32px] flex items-center justify-center text-white ring-4 ring-white shadow-xl">
                           <Monitor size={32} />
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-4 border-white" />
                     </div>
                     <div>
                        <h3 className="font-black italic serif text-xl leading-none">KRISH SINGH</h3>
                        <p className="text-[10px] font-black text-gray-400 mt-2 uppercase tracking-widest">ID: JEE26-NTA-104921</p>
                     </div>
                  </div>
               </div>

                <div className="p-10 flex-1 overflow-y-auto custom-scrollbar">
                  <div className="flex justify-between items-center mb-10">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Neural Topology</h3>
                    <div className="h-px flex-1 bg-gray-50 ml-6" />
                  </div>
                  
                  <div className="grid grid-cols-5 gap-4">
                     {sections[currentSectionIdx]?.questions.map((q, i) => (
                       <button
                         key={q.id}
                         onClick={() => setCurrentQuestionIdx(i)}
                         className={getStatusStyle(examStates[q.id].status, currentQuestionIdx === i)}
                         style={{
                            clipPath: (examStates[q.id].status === 'ANSWERED' || examStates[q.id].status === 'NOT_ANSWERED') 
                              ? 'polygon(0% 0%, 100% 0%, 100% 75%, 50% 100%, 0% 75%)' 
                              : undefined
                         }}
                       >
                          {i + 1}
                       </button>
                     ))}
                  </div>

                  <div className="mt-16 space-y-5">
                     <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-6">Status Legend</p>
                     <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                        <div className="flex items-center gap-4 text-[10px] font-black text-gray-600 uppercase">
                           <div className="w-8 h-8 bg-green-600 flex items-center justify-center text-white clip-pentagon">0</div>
                           <span>Answered</span>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-black text-gray-600 uppercase">
                           <div className="w-8 h-8 bg-red-600 flex items-center justify-center text-white clip-pentagon">0</div>
                           <span>Not Answered</span>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-black text-gray-600 uppercase">
                           <div className="w-8 h-8 bg-purple-600 flex items-center justify-center text-white rounded-full">0</div>
                           <span>Marked</span>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-black text-gray-600 uppercase">
                           <div className="relative">
                            <div className="w-8 h-8 bg-purple-600 flex items-center justify-center text-white rounded-full">0</div>
                            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-white" />
                           </div>
                           <span>Ans & Marked</span>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-black text-gray-600 uppercase">
                           <div className="w-8 h-8 bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200">0</div>
                           <span>Not Visited</span>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="p-8 bg-gray-50 border-t border-gray-100">
                  <button 
                    onClick={() => setShowPaper(true)}
                    className="w-full bg-white border-2 border-black text-black font-black py-5 rounded-[24px] hover:bg-black hover:text-white transition-all text-xs uppercase tracking-widest shadow-xl shadow-black/5"
                  >
                    Question Paper
                  </button>
               </div>
            </div>
          </div>
          
          {showPaper && <QuestionPaperModal sections={sections} onClose={() => setShowPaper(false)} />}
        </>
      )}
    </div>
  );
}
