import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Editor from "@monaco-editor/react";
import confetti from "canvas-confetti";
import {
  Play,
  Send,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  FileText,
  BookOpen,
  History,
  Terminal,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Shuffle,
  Lightbulb,
  Bug,
  Brain,
  Zap,
  Copy,
  Check,
  Code2,
  Layers,
  AlertTriangle,
  PlayCircle,
  PauseCircle,
  Maximize2,
  Minimize2,
  Plus,
  Trash2,
  Trophy,
  Activity,
} from "lucide-react";
import { leetcodeService } from "@/services/leetcodeService";
import { useTheme } from "@/context/themeContext";
import MarkdownRenderer from "@/components/coach/MarkdownRenderer";
import GpCard from "@/components/gp/GpCard";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";

const AI_THINKING_STATEMENTS = [
  "Tracing time & space complexity bounds...",
  "Analyzing data structures & edge cases...",
  "Formulating algorithmic strategy & intuition...",
  "Synthesizing step-by-step logic breakdown...",
  "Verifying optimal asymptotic constraints...",
  "Drafting personalized mentor guidance...",
];

export default function CodingWorkspace() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();

  // Problem State
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Editor State
  const [code, setCode] = useState("");
  const [fontSize, setFontSize] = useState(14);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedInput, setCopiedInput] = useState(false);
  const loadedSlugRef = useRef(null);

  // Workspace Navigation Tabs
  const [leftTab, setLeftTab] = useState("description"); // "description" | "editorial" | "ai" | "submissions"
  const [bottomTab, setBottomTab] = useState("testcases"); // "testcases" | "testresult" | "submission"

  // Test Cases State
  const [customTestCases, setCustomTestCases] = useState([]);
  const [activeTestCaseIndex, setActiveTestCaseIndex] = useState(0);
  const [activeResultCaseIndex, setActiveResultCaseIndex] = useState(0);

  // Execution States
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [submissionsHistory, setSubmissionsHistory] = useState([]);
  const [isSolved, setIsSolved] = useState(false);

  // Editorial & Solution State
  const [solutionData, setSolutionData] = useState(null);
  const [loadingSolution, setLoadingSolution] = useState(false);

  // AI Assistant State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiHistory, setAiHistory] = useState([]);
  const [aiPrompt, setAiPrompt] = useState("");
  const [thinkingIndex, setThinkingIndex] = useState(0);

  // Timer State
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // Console State: "default" | "expanded" | "collapsed"
  const [consoleState, setConsoleState] = useState("default");

  // Rotating thinking statements interval
  useEffect(() => {
    let interval = null;
    if (aiLoading) {
      interval = setInterval(() => {
        setThinkingIndex((prev) => (prev + 1) % AI_THINKING_STATEMENTS.length);
      }, 1600);
    } else {
      setThinkingIndex(0);
    }
    return () => clearInterval(interval);
  }, [aiLoading]);

  // Timer interval
  useEffect(() => {
    let interval = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Load problem details
  useEffect(() => {
    if (!slug) return;
    let isCancelled = false;

    async function loadProblem() {
      setLoading(true);
      setError(null);
      loadedSlugRef.current = null;
      setRunResult(null);
      setSubmissionResult(null);
      setSolutionData(null);
      setAiHistory([]);
      setTimerSeconds(0);
      setIsTimerRunning(true);
      setActiveTestCaseIndex(0);
      setActiveResultCaseIndex(0);

      try {
        const prob = await leetcodeService.getProblem(slug);
        if (!isCancelled) {
          setProblem(prob);

          // Initialize testcases
          if (prob.sample_test_cases && prob.sample_test_cases.length > 0) {
            setCustomTestCases(
              prob.sample_test_cases.map((tc) => ({
                input: tc.input || "",
                output: tc.output || "",
                isCustom: false,
              }))
            );
          } else {
            setCustomTestCases([{ input: "", output: "", isCustom: false }]);
          }

          // Load saved draft or starter code
          const saved = leetcodeService.getSavedCode(slug, prob.starter_code);
          setCode(saved);
          loadedSlugRef.current = slug;

          // Check solved status & history
          setIsSolved(leetcodeService.isProblemSolved(slug));
          setSubmissionsHistory(leetcodeService.getSubmissions(slug));
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.response?.data?.detail || "Failed to load problem. Please try again.");
          console.error(err);
        }
      } finally {
        if (!isCancelled) setLoading(false);
      }
    }

    loadProblem();
    return () => {
      isCancelled = true;
    };
  }, [slug]);

  // Auto-save code draft
  useEffect(() => {
    if (slug && code && loadedSlugRef.current === slug && !loading) {
      leetcodeService.saveCode(slug, code);
    }
  }, [slug, code, loading]);

  // Trigger celebration confetti
  const triggerConfetti = () => {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#896EE2", "#9BFFED", "#FEDF6A", "#F85B52", "#63A0F8"],
    });
  };

  // Handle Run Code
  const handleRunCode = useCallback(async () => {
    if (!problem || isRunning) return;
    setIsRunning(true);
    setBottomTab("testresult");
    if (consoleState === "collapsed") setConsoleState("default");

    try {
      const casesToSend = customTestCases.map((tc) => ({
        input: tc.input,
        output: tc.output,
      }));
      const res = await leetcodeService.runCode(problem.task_id, code, casesToSend);
      setRunResult(res);
      setActiveResultCaseIndex(0);
    } catch (err) {
      setRunResult({
        status: "Error",
        all_passed: false,
        passed_count: 0,
        total_count: customTestCases.length || 0,
        error: err.response?.data?.detail || err.message,
        results: [],
      });
    } finally {
      setIsRunning(false);
    }
  }, [problem, isRunning, code, customTestCases, consoleState]);

  // Handle Submit Code
  const handleSubmitCode = useCallback(async () => {
    if (!problem || isSubmitting) return;
    setIsSubmitting(true);
    setBottomTab("submission");
    if (consoleState === "collapsed") setConsoleState("default");

    try {
      const res = await leetcodeService.submitCode(problem.task_id, code);
      setSubmissionResult(res);

      // Record submission
      leetcodeService.recordSubmission(problem.task_id, res);
      setSubmissionsHistory(leetcodeService.getSubmissions(problem.task_id));

      if (res.status === "Accepted") {
        setIsSolved(true);
        leetcodeService.markProblemSolved(problem.task_id, {
          runtime_ms: res.runtime_ms,
          beats_runtime_pct: res.beats_runtime_pct,
          difficulty: problem.difficulty,
          title: problem.title,
        });
        triggerConfetti();
      }
    } catch (err) {
      setSubmissionResult({
        status: "Internal Error",
        error: err.response?.data?.detail || err.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [problem, isSubmitting, code, consoleState]);

  // Global Keyboard Shortcuts (⌘+Enter for Run, ⌘+Shift+Enter for Submit)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (e.shiftKey) {
          handleSubmitCode();
        } else {
          handleRunCode();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleRunCode, handleSubmitCode]);

  // Handle Reset to starter code
  const handleResetCode = () => {
    if (problem && window.confirm("Reset code to starter template? Your current edits will be discarded.")) {
      setCode(problem.starter_code);
    }
  };

  // Custom Test Case Management
  const handleAddCustomTestCase = () => {
    const newIndex = customTestCases.length;
    const newCase = {
      input: customTestCases[0]?.input || "",
      output: customTestCases[0]?.output || "",
      isCustom: true,
    };
    setCustomTestCases((prev) => [...prev, newCase]);
    setActiveTestCaseIndex(newIndex);
  };

  const handleDeleteTestCase = (idx) => {
    if (customTestCases.length <= 1) return;
    setCustomTestCases((prev) => prev.filter((_, i) => i !== idx));
    setActiveTestCaseIndex((prev) => Math.max(0, prev >= idx ? prev - 1 : prev));
  };

  const handleUpdateTestCaseInput = (idx, value) => {
    setCustomTestCases((prev) =>
      prev.map((tc, i) => (i === idx ? { ...tc, input: value } : tc))
    );
  };

  const handleResetTestCases = () => {
    if (problem?.sample_test_cases) {
      setCustomTestCases(
        problem.sample_test_cases.map((tc) => ({
          input: tc.input || "",
          output: tc.output || "",
          isCustom: false,
        }))
      );
      setActiveTestCaseIndex(0);
    }
  };

  // Handle AI Guidance Request (Real-time Streaming)
  const handleAskAI = async (queryType, customText = null) => {
    if (!problem || aiLoading) return;
    setLeftTab("ai");
    setAiLoading(true);

    const promptText = customText || aiPrompt;
    const errContext = runResult?.error || submissionResult?.error;
    const currentId = Date.now();

    // Initialize streaming item at top of history
    setAiHistory((prev) => [
      {
        id: currentId,
        type: queryType,
        question: promptText || `Requested ${queryType.toUpperCase()} guidance`,
        response: "",
        isStreaming: true,
      },
      ...prev,
    ]);
    setAiPrompt("");

    try {
      await leetcodeService.streamAIAssist(
        problem.task_id,
        code,
        queryType,
        errContext,
        {
          onChunk: (chunk) => {
            setAiHistory((prev) =>
              prev.map((item) =>
                item.id === currentId
                  ? { ...item, response: item.response + chunk }
                  : item
              )
            );
          },
          onDone: () => {
            setAiHistory((prev) =>
              prev.map((item) =>
                item.id === currentId ? { ...item, isStreaming: false } : item
              )
            );
            setAiLoading(false);
          },
          onError: (err) => {
            console.error("AI Streaming error:", err);
            setAiHistory((prev) =>
              prev.map((item) =>
                item.id === currentId
                  ? {
                      ...item,
                      isStreaming: false,
                      response:
                        item.response ||
                        "AI mentor guidance is currently unavailable. Please check backend configuration.",
                    }
                  : item
              )
            );
            setAiLoading(false);
          },
        }
      );
    } catch (err) {
      console.error("AI Invocation error:", err);
      setAiHistory((prev) =>
        prev.map((item) =>
          item.id === currentId
            ? {
                ...item,
                isStreaming: false,
                response:
                  item.response ||
                  "AI mentor guidance is currently unavailable. Please check backend configuration.",
              }
            : item
        )
      );
      setAiLoading(false);
    }
  };

  // Clean Editorial Explanation text
  const cleanExplanationText = (text) => {
    if (!text) return "";
    let cleaned = text.replace(/```[\s\S]*?```/g, "").trim();
    cleaned = cleaned.replace(/(?:Here'?s?|Below is)\s+the\s+(?:Python\s+)?(?:implementation|code|solution|approach)[:.\s]*$/i, "").trim();
    cleaned = cleaned.replace(/(?:Here'?s?|Below is)\s+the\s+(?:Python\s+)?(?:implementation|code|solution|approach)[:.\s]*\n/gi, "\n").trim();
    cleaned = cleaned.replace(/^(?:###?\s*(?:Explanation|Approach|Solution|Implementation)[:\s]*)/i, "").trim();
    cleaned = cleaned.replace(/\n{3,}/g, "\n\n");
    if (cleaned.length > 10) return cleaned;
    return "Refer to the optimal step-by-step implementation in the reference code below.";
  };

  // Handle Load Editorial
  const handleLoadEditorial = async () => {
    if (solutionData || loadingSolution) return;
    setLoadingSolution(true);
    try {
      const sol = await leetcodeService.getSolution(slug);
      setSolutionData(sol);
    } catch (err) {
      console.error("Failed to load editorial:", err);
    } finally {
      setLoadingSolution(false);
    }
  };

  const getDifficultyBadgeTheme = (diff) => {
    switch (diff?.toLowerCase()) {
      case "easy":
        return "mint";
      case "medium":
        return "yellow";
      case "hard":
        return "coral";
      default:
        return "light-purple";
    }
  };

  if (loading) {
    return (
      <div className="h-full w-full bg-canvas gp-dot-bg flex flex-col items-center justify-center space-y-4">
        <div className="w-9 h-9 border-2 border-indigo-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-mono font-medium text-ink-muted">Loading workspace...</p>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="h-full w-full bg-canvas gp-dot-bg flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-coral-soft border border-coral-line flex items-center justify-center text-coral-ink">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-heading font-bold text-ink">Problem Not Found</h2>
        <p className="text-xs sm:text-sm text-ink-muted max-w-md">{error || "Could not locate problem."}</p>
        <GpButton
          to="/app/coding"
          variant="stacked"
          icon={false}
        >
          <span className="font-semibold">Return to Problem Set</span>
        </GpButton>
      </div>
    );
  }

  return (
    <div className="h-full w-full max-h-full max-w-full flex flex-col overflow-hidden bg-canvas text-ink font-sans selection:bg-indigo-soft selection:text-ink">
      
      {/* ── Top Workspace Header ── */}
      <header className="h-14 bg-surface border-b border-line px-4 flex items-center justify-between shrink-0 z-20 min-w-0">
        {/* Left: Navigation & Problem Title */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/app/coding"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-hover text-xs font-medium text-ink border border-line hover:border-line-strong transition-colors shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline font-sans">Problem Set</span>
          </Link>

          <div className="h-5 w-px bg-line hidden sm:block shrink-0" />

          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-mono text-xs font-medium text-ink-muted shrink-0">{problem.question_id}.</span>
            <h1 className="text-sm md:text-base font-heading font-bold text-ink truncate max-w-[180px] sm:max-w-xs md:max-w-md">
              {problem.title}
            </h1>
            <GpBadge
              theme={getDifficultyBadgeTheme(problem.difficulty)}
              size="sm"
            >
              {problem.difficulty}
            </GpBadge>
            {isSolved && (
              <GpBadge
                theme="mint"
                size="sm"
                className="hidden sm:inline-flex"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-ink" /> Solved
              </GpBadge>
            )}
          </div>
        </div>

        {/* Right: Timer, Random Problem, & Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Timer Widget */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-2 border border-line text-xs font-mono font-medium text-ink">
            <Clock className="w-3.5 h-3.5 text-ink-muted" />
            <span>{formatTimer(timerSeconds)}</span>
            <button
              onClick={() => setIsTimerRunning(!isTimerRunning)}
              className="text-ink-muted hover:text-indigo-ink ml-0.5 cursor-pointer transition-colors"
              title={isTimerRunning ? "Pause Timer" : "Start Timer"}
            >
              {isTimerRunning ? <PauseCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4 text-emerald-ink" />}
            </button>
          </div>

          {/* Quick Random Problem */}
          <button
            onClick={async () => {
              try {
                const res = await leetcodeService.getRandomProblem();
                if (res?.task_id) navigate(`/app/coding/${res.task_id}`);
              } catch (e) {
                console.error(e);
              }
            }}
            className="p-2 rounded-lg bg-surface-2 hover:bg-surface-hover border border-line hover:border-line-strong text-ink-muted hover:text-ink transition-colors cursor-pointer"
            title="Next Random Problem"
          >
            <Shuffle className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ── Main Workspace Split Grid ── */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden min-h-0 min-w-0 w-full bg-canvas">
        
        {/* ── LEFT COLUMN: Problem Details, Editorial, AI Mentor, Submissions (5 cols) ── */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-line flex flex-col bg-surface overflow-hidden min-w-0 min-h-0">
          
          {/* Tab Navigation Header */}
          <div className="flex items-center border-b border-line bg-surface-2/60 px-3 py-2 gap-1.5 shrink-0 overflow-x-auto no-scrollbar">
            {[
              { id: "description", label: "Description", icon: FileText },
              { id: "editorial", label: "Editorial", icon: Lightbulb, onSelect: handleLoadEditorial },
              { id: "ai", label: "DSA Mentor", icon: Brain },
              { id: "submissions", label: `Submissions (${submissionsHistory.length})`, icon: History },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setLeftTab(tab.id);
                    if (tab.onSelect) tab.onSelect();
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-sans transition-all border shrink-0 cursor-pointer ${
                    isSelected
                      ? "bg-surface text-ink border-line-strong shadow-[var(--gp-shadow-sm)] font-semibold"
                      : "bg-transparent text-ink-muted hover:text-ink hover:bg-surface-hover border-transparent font-medium"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-indigo-ink" : ""}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Left Panel Content Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-sm text-ink leading-relaxed scrollbar-thin">
            
            {/* TAB 1: Description */}
            {leftTab === "description" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-heading font-bold text-ink">
                    {problem.question_id}. {problem.title}
                  </h2>
                  <div className="flex items-center gap-2 mt-2.5">
                    <GpBadge
                      theme={getDifficultyBadgeTheme(problem.difficulty)}
                      size="sm"
                    >
                      {problem.difficulty}
                    </GpBadge>
                    {isSolved && (
                      <GpBadge theme="mint" size="sm">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-ink" /> Solved
                      </GpBadge>
                    )}
                  </div>
                </div>

                {/* Problem Description Body */}
                <div className="prose max-w-none text-ink space-y-4 text-xs sm:text-sm font-normal leading-relaxed">
                  <div className="whitespace-pre-wrap leading-relaxed text-ink/90 font-sans">
                    {problem.problem_description}
                  </div>
                </div>

                {/* Sample Test Cases (Examples) */}
                {problem.sample_test_cases && problem.sample_test_cases.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-ink-muted">
                      Sample Test Cases
                    </h3>
                    <div className="space-y-3">
                      {problem.sample_test_cases.slice(0, 3).map((tc, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-surface-2 border border-line space-y-2 font-mono text-xs"
                        >
                          <div className="text-[11px] font-sans font-semibold text-ink flex items-center justify-between">
                            <span>Example {idx + 1}</span>
                          </div>
                          <div>
                            <span className="text-ink-muted font-medium">Input: </span>
                            <span className="text-ink">{tc.input}</span>
                          </div>
                          <div>
                            <span className="text-ink-muted font-medium">Output: </span>
                            <span className="text-emerald-ink font-semibold">{tc.output}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Topic Tags */}
                {problem.tags && problem.tags.length > 0 && (
                  <div className="pt-4 border-t border-line space-y-2">
                    <div className="text-xs font-mono font-semibold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Topic Tags</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {problem.tags.map((tag) => (
                        <GpBadge
                          key={tag}
                          theme="light-purple"
                          size="sm"
                        >
                          {tag}
                        </GpBadge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: Editorial & Solution */}
            {leftTab === "editorial" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-heading font-bold text-ink flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-indigo-ink" />
                    <span>Editorial & Solution</span>
                  </h2>
                  <p className="text-xs text-ink-muted mt-1">
                    Algorithmic approach breakdown and reference Python implementation.
                  </p>
                </div>

                {loadingSolution ? (
                  <div className="p-8 text-center space-y-3">
                    <div className="w-6 h-6 border-2 border-indigo-accent border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-xs font-mono font-medium text-ink-muted">Loading reference solution...</p>
                  </div>
                ) : solutionData ? (
                  <div className="space-y-6">
                    {/* Explanation */}
                    {solutionData.explanation && (
                      <div className="space-y-2 p-4 rounded-xl bg-surface-2 border border-line">
                        <div className="text-xs font-mono font-semibold uppercase tracking-wider text-indigo-ink mb-2">
                          Algorithmic Approach
                        </div>
                        <div className="text-xs text-ink leading-relaxed">
                          <MarkdownRenderer content={cleanExplanationText(solutionData.explanation)} />
                        </div>
                      </div>
                    )}

                    {/* Completion Code */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono font-semibold text-ink">
                        <span className="uppercase tracking-wider">Reference Solution (Python 3)</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(solutionData.completion);
                            setCopiedCode(true);
                            setTimeout(() => setCopiedCode(false), 2000);
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink border border-line hover:border-line-strong transition-colors cursor-pointer"
                        >
                          {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-ink" /> : <Copy className="w-3.5 h-3.5 text-ink-muted" />}
                          <span>{copiedCode ? "Copied" : "Copy Code"}</span>
                        </button>
                      </div>

                      <pre className="p-4 rounded-xl bg-canvas border border-line font-mono text-xs text-ink overflow-x-auto">
                        {solutionData.completion}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <GpButton
                    onClick={handleLoadEditorial}
                    variant="indigo"
                    fullWidth
                    icon={false}
                  >
                    <span className="font-semibold">Reveal Editorial Solution</span>
                  </GpButton>
                )}
              </div>
            )}

            {/* TAB 3: Problem-Solving Mentor */}
            {leftTab === "ai" && (
              <div className="space-y-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-indigo-ink" />
                    <h2 className="text-lg font-heading font-bold text-ink">Algorithmic Mentor</h2>
                  </div>
                  <p className="text-xs text-ink-muted mt-1">
                    Targeted hints, complexity analysis, and logic verification without revealing the full answer.
                  </p>
                </div>

                {/* Quick AI Action Cards */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => handleAskAI("hint")}
                    disabled={aiLoading}
                    className="p-3 rounded-xl bg-surface-2 hover:bg-surface-hover border border-line hover:border-line-strong text-left transition-all cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center gap-1.5 text-ink font-semibold text-xs mb-0.5">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-ink" />
                      <span>Hint</span>
                    </div>
                    <div className="text-[11px] text-ink-muted">Identify key pattern</div>
                  </button>

                  <button
                    onClick={() => handleAskAI("explain")}
                    disabled={aiLoading}
                    className="p-3 rounded-xl bg-surface-2 hover:bg-surface-hover border border-line hover:border-line-strong text-left transition-all cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center gap-1.5 text-ink font-semibold text-xs mb-0.5">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-ink" />
                      <span>Approach</span>
                    </div>
                    <div className="text-[11px] text-ink-muted">Optimal structure</div>
                  </button>

                  <button
                    onClick={() => handleAskAI("debug")}
                    disabled={aiLoading}
                    className="p-3 rounded-xl bg-surface-2 hover:bg-surface-hover border border-line hover:border-line-strong text-left transition-all cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center gap-1.5 text-ink font-semibold text-xs mb-0.5">
                      <Bug className="w-3.5 h-3.5 text-coral-ink" />
                      <span>Debug</span>
                    </div>
                    <div className="text-[11px] text-ink-muted">Isolate logic bugs</div>
                  </button>

                  <button
                    onClick={() => handleAskAI("optimize")}
                    disabled={aiLoading}
                    className="p-3 rounded-xl bg-surface-2 hover:bg-surface-hover border border-line hover:border-line-strong text-left transition-all cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center gap-1.5 text-ink font-semibold text-xs mb-0.5">
                      <Zap className="w-3.5 h-3.5 text-emerald-ink" />
                      <span>Optimize</span>
                    </div>
                    <div className="text-[11px] text-ink-muted">Time & space bounds</div>
                  </button>
                </div>

                {/* Custom AI Chat Input */}
                <div className="flex items-center gap-2 bg-surface-2 border border-line focus-within:border-indigo-accent rounded-xl p-1.5 transition-colors">
                  <input
                    type="text"
                    placeholder="Ask a question about your code logic..."
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && aiPrompt.trim()) {
                        handleAskAI("custom", aiPrompt);
                      }
                    }}
                    className="flex-1 bg-transparent px-3 py-1.5 text-xs text-ink placeholder:text-ink-subtle font-sans focus:outline-none"
                  />
                  <button
                    onClick={() => aiPrompt.trim() && handleAskAI("custom", aiPrompt)}
                    disabled={aiLoading || !aiPrompt.trim()}
                    className="p-2 rounded-lg bg-indigo-accent hover:bg-indigo-hover text-white disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3">
                  {aiHistory.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-surface-2 border border-line space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-ink pb-2 border-b border-line">
                        <span className="capitalize font-heading font-semibold flex items-center gap-2">
                          <span>{item.type} Guidance</span>
                          {item.isStreaming && (
                            <span className="flex items-center gap-1.5 text-[10px] font-mono font-medium text-indigo-ink bg-indigo-soft px-2 py-0.5 rounded-full border border-indigo-line">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-accent animate-ping" />
                              Streaming...
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] text-ink-subtle font-mono">Feedback</span>
                      </div>

                      {item.isStreaming && !item.response ? (
                        <div className="py-2.5 flex items-center gap-3">
                          <div className="w-4 h-4 border-2 border-indigo-accent border-t-transparent rounded-full animate-spin shrink-0" />
                          <div className="space-y-0.5 min-w-0">
                            <div className="text-xs font-heading font-semibold text-ink flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-indigo-ink" />
                              <span>DSA Mentor Thinking...</span>
                            </div>
                            <p className="text-[11px] font-mono text-ink-muted truncate transition-all duration-300">
                              {AI_THINKING_STATEMENTS[thinkingIndex]}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-ink leading-relaxed font-sans">
                          <MarkdownRenderer content={item.response} />
                          {item.isStreaming && (
                            <span className="inline-block w-1.5 h-3.5 bg-indigo-accent animate-pulse align-middle ml-1 rounded-sm" />
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: Submissions History */}
            {leftTab === "submissions" && (
              <div className="space-y-4">
                <h2 className="text-lg font-heading font-bold text-ink flex items-center gap-2">
                  <History className="w-5 h-5 text-indigo-ink" />
                  <span>Your Submissions</span>
                </h2>

                {submissionsHistory.length === 0 ? (
                  <div className="p-8 text-center text-xs text-ink-muted space-y-1 bg-surface-2 border border-line rounded-xl">
                    <p>No submissions recorded for this problem yet.</p>
                    <p>Click "Submit" to evaluate against the full test suite.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {submissionsHistory.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3.5 rounded-xl bg-surface-2 border border-line flex items-center justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-semibold text-xs ${
                                sub.status === "Accepted"
                                  ? "text-emerald-ink bg-emerald-soft px-2 py-0.5 rounded-md border border-emerald-line"
                                  : "text-coral-ink bg-coral-soft px-2 py-0.5 rounded-md border border-coral-line"
                              }`}
                            >
                              {sub.status}
                            </span>
                            <span className="text-[10px] text-ink-subtle font-mono">
                              {new Date(sub.timestamp).toLocaleDateString()} {new Date(sub.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          {sub.error && (
                            <p className="text-[11px] text-coral-ink font-mono line-clamp-1 max-w-xs">{sub.error}</p>
                          )}
                        </div>

                        <div className="text-right font-mono text-xs font-semibold text-ink">
                          <div>{sub.runtime_ms} ms</div>
                          {sub.beats_runtime_pct && (
                            <div className="text-[10px] text-emerald-ink">Beats {sub.beats_runtime_pct}%</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT COLUMN: Monaco Code Editor & Console (7 cols) ── */}
        <div className="lg:col-span-7 flex flex-col bg-canvas overflow-hidden min-w-0 min-h-0">
          
          {/* Editor Header Bar */}
          <div className="h-11 border-b border-line bg-surface px-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-indigo-ink" />
              <GpBadge theme="yellow" size="sm">
                Python 3
              </GpBadge>
            </div>

            <div className="flex items-center gap-2">
              {/* Reset to starter code */}
              <button
                onClick={handleResetCode}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-2 hover:bg-coral-soft hover:text-coral-ink hover:border-coral-line text-xs font-medium text-ink-muted border border-line transition-colors cursor-pointer"
                title="Reset Code Template"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              {/* Font size adjustment */}
              <div className="flex items-center gap-1 bg-surface-2 border border-line rounded-lg px-2 py-0.5 text-xs text-ink font-mono">
                <button
                  onClick={() => setFontSize((f) => Math.max(12, f - 1))}
                  className="text-ink-muted hover:text-ink px-1 cursor-pointer transition-colors"
                  title="Decrease Font Size"
                >
                  A-
                </button>
                <span className="text-[10px]">{fontSize}px</span>
                <button
                  onClick={() => setFontSize((f) => Math.min(20, f + 1))}
                  className="text-ink-muted hover:text-ink px-1 cursor-pointer transition-colors"
                  title="Increase Font Size"
                >
                  A+
                </button>
              </div>
            </div>
          </div>

          {/* Monaco Editor Container */}
          <div className="flex-1 relative overflow-hidden m-2 rounded-xl border border-line shadow-[var(--gp-shadow-sm)] bg-surface min-h-[160px] min-w-0">
            <Editor
              height="100%"
              language="python"
              theme={isDark ? "vs-dark" : "light"}
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                fontSize: fontSize,
                fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Menlo, Monaco, monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                wordWrap: "on",
                automaticLayout: true,
                tabSize: 4,
                lineNumbers: "on",
                suggestOnTriggerCharacters: true,
                quickSuggestions: true,
                cursorBlinking: "smooth",
                padding: { top: 12, bottom: 12 },
              }}
            />
          </div>

          {/* ═══════════════════════════════════════════════════════════════════ */}
          {/* ── TESTCASES / RESULTS / SUBMISSION CONSOLE ── */}
          {/* ═══════════════════════════════════════════════════════════════════ */}
          {consoleState !== "collapsed" && (
            <div
              className={`border-t border-line bg-surface flex flex-col shrink-0 transition-all duration-150 overflow-hidden ${
                consoleState === "expanded"
                  ? "max-h-[70vh] sm:max-h-[65%]"
                  : "max-h-[50vh] sm:max-h-[45%]"
              }`}
            >
              {/* Console Navigation Header */}
              <div className="h-10 border-b border-line bg-surface-2/60 px-3 flex items-center justify-between shrink-0">
                
                {/* Left: Tab Switchers */}
                <div className="flex items-center gap-1.5">
                  {[
                    { id: "testcases", label: "Test Cases", count: customTestCases.length },
                    { id: "testresult", label: "Test Result", status: runResult ? (runResult.all_passed ? "passed" : "failed") : null },
                    { id: "submission", label: "Submission", status: submissionResult ? (submissionResult.status === "Accepted" ? "passed" : "failed") : null },
                  ].map((tab) => {
                    const isSelected = bottomTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setBottomTab(tab.id)}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-sans transition-all border cursor-pointer ${
                          isSelected
                            ? "bg-surface text-ink border-line-strong shadow-[var(--gp-shadow-sm)] font-semibold"
                            : "bg-transparent text-ink-muted hover:text-ink hover:bg-surface-hover border-transparent font-medium"
                        }`}
                      >
                        <span>{tab.label}</span>
                        {tab.count !== undefined && (
                          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isSelected ? "bg-indigo-soft text-indigo-ink border border-indigo-line" : "bg-surface text-ink-muted border border-line"}`}>
                            {tab.count}
                          </span>
                        )}
                        {tab.status === "passed" && (
                          <span className="w-2 h-2 rounded-full bg-emerald-accent" />
                        )}
                        {tab.status === "failed" && (
                          <span className="w-2 h-2 rounded-full bg-coral-accent" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Right: Expand / Collapse Controls */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      setConsoleState((prev) => (prev === "expanded" ? "default" : "expanded"))
                    }
                    className="p-1 rounded-lg border border-line bg-surface hover:bg-surface-hover text-ink-muted hover:text-ink transition-colors cursor-pointer"
                    title={consoleState === "expanded" ? "Restore Height" : "Maximize Console"}
                  >
                    {consoleState === "expanded" ? (
                      <Minimize2 className="w-3.5 h-3.5" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => setConsoleState("collapsed")}
                    className="p-1 rounded-lg border border-line bg-surface hover:bg-surface-hover text-ink-muted hover:text-ink transition-colors cursor-pointer"
                    title="Collapse Console"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Console Body */}
              <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 text-xs font-mono text-ink scrollbar-thin bg-surface">
                
                {/* ══════════════════════════════════════════════════ */}
                {/* TAB 1: TEST CASES (INTERACTIVE & CUSTOMIZABLE) */}
                {/* ══════════════════════════════════════════════════ */}
                {bottomTab === "testcases" && (
                  <div className="space-y-3">
                    
                    {/* Case selection pills */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 overflow-x-auto">
                        {customTestCases.map((tc, idx) => (
                          <button
                            key={idx}
                            onClick={() => setActiveTestCaseIndex(idx)}
                            className={`px-3 py-1 rounded-full text-xs font-mono transition-colors border cursor-pointer flex items-center gap-1.5 ${
                              activeTestCaseIndex === idx
                                ? "bg-indigo-soft text-indigo-ink border-indigo-line font-semibold"
                                : "bg-surface-2 text-ink-muted border-line hover:bg-surface-hover hover:text-ink font-medium"
                            }`}
                          >
                            <span>Case {idx + 1}</span>
                            {tc.isCustom && <span className="text-[10px] font-sans opacity-70">(custom)</span>}
                          </button>
                        ))}

                        {/* Add Case Button */}
                        {customTestCases.length < 6 && (
                          <button
                            onClick={handleAddCustomTestCase}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-surface-2 hover:bg-surface-hover text-ink-muted hover:text-ink border border-dashed border-line-strong transition-colors cursor-pointer"
                            title="Add Custom Test Case"
                          >
                            <Plus className="w-3 h-3" />
                            <span className="text-[11px] font-sans">Add Case</span>
                          </button>
                        )}
                      </div>

                      {/* Reset / Actions */}
                      <div className="flex items-center gap-2">
                        {customTestCases[activeTestCaseIndex]?.isCustom && (
                          <button
                            onClick={() => handleDeleteTestCase(activeTestCaseIndex)}
                            className="flex items-center gap-1 text-[11px] font-sans font-medium text-coral-ink hover:opacity-80 px-2 py-0.5 rounded-lg bg-coral-soft border border-coral-line transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        )}
                        <button
                          onClick={handleResetTestCases}
                          className="text-[11px] font-sans font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer underline"
                        >
                          Reset Cases
                        </button>
                      </div>
                    </div>

                    {/* Active Test Case Input & Expected Output Card */}
                    {customTestCases[activeTestCaseIndex] && (
                      <div className="space-y-3 bg-surface-2 p-4 rounded-xl border border-line">
                        <div>
                          <div className="flex items-center justify-between text-[11px] text-ink-muted font-sans font-medium mb-1.5">
                            <span>Input: <span className="text-ink-subtle font-normal">(editable Python arguments)</span></span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(customTestCases[activeTestCaseIndex].input);
                                setCopiedInput(true);
                                setTimeout(() => setCopiedInput(false), 2000);
                              }}
                              className="text-[10px] text-ink-muted hover:text-ink flex items-center gap-1 cursor-pointer font-sans font-medium"
                            >
                              {copiedInput ? <Check className="w-3 h-3 text-emerald-ink" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedInput ? "Copied" : "Copy"}</span>
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={customTestCases[activeTestCaseIndex].input}
                            onChange={(e) =>
                              handleUpdateTestCaseInput(activeTestCaseIndex, e.target.value)
                            }
                            placeholder="e.g. nums = [2, 7, 11, 15], target = 9"
                            className="w-full p-2.5 rounded-lg bg-surface text-ink border border-line font-mono text-xs focus:outline-none focus:border-indigo-accent resize-y scrollbar-thin"
                          />
                        </div>

                        {customTestCases[activeTestCaseIndex].output && (
                          <div>
                            <div className="text-[11px] text-ink-muted font-sans font-medium mb-1.5">Expected Output:</div>
                            <div className="p-2.5 rounded-lg bg-surface text-emerald-ink border border-line font-semibold font-mono text-xs">
                              {customTestCases[activeTestCaseIndex].output}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="text-[11px] text-ink-subtle font-mono flex items-center gap-1.5 pt-0.5">
                      <Terminal className="w-3.5 h-3.5 text-ink-muted" />
                      <span>Press <kbd className="px-1.5 py-0.5 rounded bg-surface-2 border border-line text-ink font-medium">⌘</kbd> + <kbd className="px-1.5 py-0.5 rounded bg-surface-2 border border-line text-ink font-medium">Enter</kbd> to run test cases.</span>
                    </div>
                  </div>
                )}

                {/* ══════════════════════════════════════════════════ */}
                {/* TAB 2: TEST RESULTS (RUN CODE OUTPUT) */}
                {/* ══════════════════════════════════════════════════ */}
                {bottomTab === "testresult" && (
                  <div>
                    {isRunning ? (
                      <div className="p-6 text-center space-y-2 bg-surface-2 rounded-xl border border-line">
                        <div className="w-6 h-6 border-2 border-indigo-accent border-t-transparent rounded-full animate-spin mx-auto" />
                        <div className="text-ink-muted font-mono font-medium">Running test cases in sandbox...</div>
                      </div>
                    ) : !runResult ? (
                      <div className="p-6 text-center text-ink-muted font-mono space-y-1 bg-surface-2 rounded-xl border border-line">
                        <Terminal className="w-6 h-6 mx-auto text-ink-subtle" />
                        <p className="font-semibold text-ink">No execution results yet.</p>
                        <p className="text-[11px]">Click "Run Code" or press ⌘+Enter to evaluate against sample cases.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        
                        {/* Summary Banner */}
                        <div
                          className={`p-3.5 rounded-xl border flex items-center justify-between ${
                            runResult.all_passed
                              ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                              : "bg-coral-soft text-coral-ink border-coral-line"
                          }`}
                        >
                          <div className="flex items-center gap-2 font-semibold font-sans">
                            {runResult.all_passed ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                            <span className="text-sm font-bold">{runResult.all_passed ? "All Tests Passed" : runResult.status || "Wrong Answer"}</span>
                          </div>
                          <div className="text-xs font-mono font-semibold">
                            Passed {runResult.passed_count}/{runResult.total_count} ({runResult.total_time_ms} ms)
                          </div>
                        </div>

                        {/* Error info if any */}
                        {runResult.error && (
                          <div className="p-3.5 rounded-xl bg-coral-soft border border-coral-line text-coral-ink text-xs whitespace-pre-wrap font-mono space-y-2">
                            <div className="flex items-center justify-between font-sans font-semibold text-ink">
                              <span>Runtime / Syntax Error:</span>
                              <button
                                onClick={() => handleAskAI("debug", runResult.error)}
                                className="flex items-center gap-1 text-[11px] bg-surface hover:bg-surface-hover text-ink border border-line px-2.5 py-1 rounded-lg font-medium cursor-pointer transition-colors"
                              >
                                <Bug className="w-3 h-3 text-coral-ink" />
                                <span>Debug with Mentor</span>
                              </button>
                            </div>
                            <div className="text-[11px] leading-relaxed">{runResult.error}</div>
                          </div>
                        )}

                        {/* Individual Test Cases Selector & Detail */}
                        {runResult.results && runResult.results.length > 0 && (
                          <div className="space-y-3">
                            {/* Case selector pills */}
                            <div className="flex items-center gap-2 overflow-x-auto">
                              {runResult.results.map((res, i) => (
                                <button
                                  key={i}
                                  onClick={() => setActiveResultCaseIndex(i)}
                                  className={`px-3 py-1 rounded-full text-xs font-mono transition-colors border cursor-pointer flex items-center gap-1.5 ${
                                    activeResultCaseIndex === i
                                      ? "bg-indigo-soft text-indigo-ink border-indigo-line font-semibold"
                                      : "bg-surface-2 text-ink-muted border-line hover:bg-surface-hover hover:text-ink font-medium"
                                  }`}
                                >
                                  <span>Case {res.case_index || i + 1}</span>
                                  {res.passed ? (
                                    <Check className="w-3 h-3 text-emerald-ink" />
                                  ) : (
                                    <XCircle className="w-3 h-3 text-coral-ink" />
                                  )}
                                </button>
                              ))}
                            </div>

                            {/* Active result case details card */}
                            {runResult.results[activeResultCaseIndex] && (
                              <div className="p-4 rounded-xl bg-surface-2 border border-line space-y-2.5">
                                <div className="flex items-center justify-between text-xs font-semibold pb-1.5 border-b border-line">
                                  <span className="font-heading font-semibold text-ink">
                                    Case {runResult.results[activeResultCaseIndex].case_index} Details
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                                      runResult.results[activeResultCaseIndex].passed
                                        ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                        : "bg-coral-soft text-coral-ink border-coral-line"
                                    }`}
                                  >
                                    {runResult.results[activeResultCaseIndex].passed ? "Passed" : "Wrong Answer"}
                                  </span>
                                </div>

                                <div className="space-y-1.5 text-xs">
                                  <div>
                                    <div className="text-[11px] font-sans font-medium text-ink-muted mb-0.5">Input:</div>
                                    <div className="p-2 rounded-lg bg-surface text-ink border border-line">
                                      {runResult.results[activeResultCaseIndex].input}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-[11px] font-sans font-medium text-ink-muted mb-0.5">Your Output:</div>
                                    <div className={`p-2 rounded-lg border font-semibold ${
                                      runResult.results[activeResultCaseIndex].passed
                                        ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                        : "bg-coral-soft text-coral-ink border-coral-line"
                                    }`}>
                                      {runResult.results[activeResultCaseIndex].actual ?? "None / Error"}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-[11px] font-sans font-medium text-ink-muted mb-0.5">Expected:</div>
                                    <div className="p-2 rounded-lg bg-surface text-emerald-ink border border-line font-semibold">
                                      {runResult.results[activeResultCaseIndex].expected}
                                    </div>
                                  </div>
                                  {runResult.results[activeResultCaseIndex].stdout && (
                                    <div>
                                      <div className="text-[11px] font-sans font-medium text-ink-muted mb-0.5">Stdout:</div>
                                      <div className="p-2 rounded-lg bg-surface text-ink border border-line">
                                        {runResult.results[activeResultCaseIndex].stdout}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ══════════════════════════════════════════════════ */}
                {/* TAB 3: SUBMISSION (FULL TEST SUITE) */}
                {/* ══════════════════════════════════════════════════ */}
                {bottomTab === "submission" && (
                  <div>
                    {isSubmitting ? (
                      <div className="p-6 text-center space-y-2 bg-surface-2 rounded-xl border border-line">
                        <div className="w-6 h-6 border-2 border-indigo-accent border-t-transparent rounded-full animate-spin mx-auto" />
                        <div className="text-ink-muted font-mono font-medium">Running full test suite...</div>
                      </div>
                    ) : !submissionResult ? (
                      <div className="p-6 text-center text-ink-muted font-mono space-y-1 bg-surface-2 rounded-xl border border-line">
                        <Send className="w-6 h-6 mx-auto text-ink-subtle" />
                        <p className="font-semibold text-ink">Ready to submit your solution.</p>
                        <p className="text-[11px]">Click "Submit" or press ⌘+Shift+Enter to evaluate against all hidden test cases.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        
                        {/* Accepted / Rejected Banner */}
                        <div
                          className={`p-4 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-3 ${
                            submissionResult.status === "Accepted"
                              ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                              : "bg-coral-soft text-coral-ink border-coral-line"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {submissionResult.status === "Accepted" ? (
                              <CheckCircle2 className="w-6 h-6 shrink-0" />
                            ) : (
                              <XCircle className="w-6 h-6 shrink-0" />
                            )}
                            <div>
                              <h3 className="text-base font-heading font-bold">
                                {submissionResult.status}
                              </h3>
                              <p className="text-xs text-ink-muted font-normal font-sans">
                                {submissionResult.status === "Accepted"
                                  ? `Passed ${submissionResult.passed_count || "all"} test cases successfully.`
                                  : "Some test cases failed."}
                              </p>
                            </div>
                          </div>

                          {submissionResult.status === "Accepted" && (
                            <div className="flex items-center gap-3 text-xs font-mono font-semibold text-ink">
                              <div className="p-2.5 rounded-xl bg-surface border border-line text-center">
                                <div className="text-emerald-ink font-bold">{submissionResult.runtime_ms ?? "–"} ms</div>
                                <div className="text-[10px] text-ink-subtle font-sans">Beats {submissionResult.beats_runtime_pct ?? "–"}%</div>
                              </div>

                              <div className="p-2.5 rounded-xl bg-surface border border-line text-center">
                                <div className="text-ink font-bold">{submissionResult.memory_mb ? `${submissionResult.memory_mb} MB` : "–"}</div>
                                <div className="text-[10px] text-ink-subtle font-sans">Beats {submissionResult.beats_memory_pct ?? "–"}%</div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Error info if rejected */}
                        {submissionResult.error && (
                          <div className="p-4 rounded-xl bg-coral-soft border border-coral-line text-coral-ink text-xs whitespace-pre-wrap font-mono space-y-2">
                            <div className="flex items-center justify-between font-semibold font-sans text-ink">
                              <span>Failure Diagnostics:</span>
                              <button
                                onClick={() => handleAskAI("debug", submissionResult.error)}
                                className="flex items-center gap-1 text-[11px] bg-surface hover:bg-surface-hover text-ink border border-line px-2.5 py-1 rounded-lg cursor-pointer transition-colors"
                              >
                                <Bug className="w-3 h-3 text-coral-ink" />
                                <span>Debug with Mentor</span>
                              </button>
                            </div>
                            <div>{submissionResult.error}</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Bottom Action Footer Bar ── */}
          <div className="h-14 border-t border-line bg-surface px-4 flex items-center justify-between shrink-0 sticky bottom-0 z-30">
            <div>
              {consoleState === "collapsed" && (
                <GpButton
                  variant="secondary"
                  size="sm"
                  icon={false}
                  onClick={() => setConsoleState("default")}
                >
                  <span className="flex items-center gap-1.5 font-medium">
                    <Terminal className="w-3.5 h-3.5" /> Open Console
                  </span>
                </GpButton>
              )}
            </div>

            <div className="flex items-center gap-3">
              {/* Keyboard Shortcuts Hint */}
              <span className="text-[11px] text-ink-subtle hidden md:inline-flex items-center gap-1 font-mono mr-1">
                <kbd className="px-1.5 py-0.5 rounded bg-surface-2 border border-line text-ink">⌘↵</kbd> Run
                <kbd className="px-1.5 py-0.5 rounded bg-surface-2 border border-line text-ink ml-1">⌘⇧↵</kbd> Submit
              </span>

              {/* Run Code Button */}
              <GpButton
                variant="secondary"
                size="md"
                icon={false}
                onClick={handleRunCode}
                disabled={isRunning || isSubmitting}
              >
                <span className="flex items-center gap-1.5 font-medium">
                  <Play className="w-3.5 h-3.5 text-emerald-ink" />
                  <span>{isRunning ? "Running..." : "Run Code"}</span>
                </span>
              </GpButton>

              {/* Submit Button */}
              <GpButton
                variant="indigo"
                size="md"
                icon={false}
                onClick={handleSubmitCode}
                disabled={isRunning || isSubmitting}
              >
                <span className="flex items-center gap-1.5 font-semibold">
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "Submitting..." : "Submit"}</span>
                </span>
              </GpButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
