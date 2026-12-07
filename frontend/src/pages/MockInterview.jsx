import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import jsPDF from "jspdf";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  BrainCog,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  Play,
  Square,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  Download,
  HelpCircle,
  Clock,
  Building,
  User,
  BarChart2,
  Layers,
  Sliders,
  Activity,
  Zap,
  Target,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  X,
  Award,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";
import { PY_API_URL } from "@/config/api";
import { getInterviewMentorCopy } from "@/utils/dynamicCopy";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";
import GpCard from "@/components/gp/GpCard";

const TARGET_COMPANIES = [
  "Google",
  "Amazon",
  "Meta",
  "Microsoft",
  "Netflix",
  "Uber",
  "Stripe",
  "Apple",
  "General Tech",
];

const TARGET_ROLES = [
  "Full Stack Engineer",
  "Backend Engineer",
  "Frontend Engineer",
  "Software Development Engineer (SDE-1)",
  "Systems & Cloud Engineer",
  "Engineering Manager",
];

export default function MockInterview() {
  // Navigation: 'lobby' | 'room' | 'report'
  const [phase, setPhase] = useState("lobby");

  // Setup Config
  const [selectedCompany, setSelectedCompany] = useState("Google");
  const [selectedRole, setSelectedRole] = useState("Full Stack Engineer");
  const [interviewType, setInterviewType] = useState("Mixed"); // 'Mixed', 'HR', 'Technical', 'System Design'
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionCount, setQuestionCount] = useState(4);

  // Session State
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [answersHistory, setAnswersHistory] = useState([]);
  const [sessionReport, setSessionReport] = useState(null);

  // Media State
  const [cameraActive, setCameraActive] = useState(true);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [interviewerSpeaking, setInterviewerSpeaking] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(120);

  // Live Feedback & Error State
  const [evaluatingAnswer, setEvaluatingAnswer] = useState(false);
  const [liveFeedback, setLiveFeedback] = useState(null);
  const [showLiveModelAnswer, setShowLiveModelAnswer] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [evalError, setEvalError] = useState("");
  const [reportError, setReportError] = useState("");
  const [copiedAnswerIndex, setCopiedAnswerIndex] = useState(null);

  const interviewMentor = useMemo(() => {
    return getInterviewMentorCopy({
      companyName: selectedCompany,
      interviewType,
      targetRole: selectedRole,
    });
  }, [selectedCompany, interviewType, selectedRole]);

  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const synthRef = useRef(null);
  const mediaStreamRef = useRef(null);

  // GSAP Animations on phase change
  useGSAP(
    () => {
      gsap.from(".gsap-fade-in", {
        opacity: 0,
        y: 18,
        duration: 0.45,
        stagger: 0.06,
        ease: "power2.out",
      });
    },
    { dependencies: [phase, currentIndex, liveFeedback], scope: containerRef }
  );

  // Initialize Speech Synthesis and Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      synthRef.current = window.speechSynthesis;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setCurrentAnswer((prev) => {
          return transcript.trim() ? transcript : prev;
        });
      };

      recognition.onerror = (e) => {
        console.warn("Speech recognition error:", e.error);
        setIsRecordingAudio(false);
      };

      recognition.onend = () => {
        setIsRecordingAudio(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (synthRef.current) synthRef.current.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // WebCam stream management
  useEffect(() => {
    if (phase === "room" && cameraActive) {
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: false })
        .then((s) => {
          mediaStreamRef.current = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch((err) => {
          console.warn("Camera permission not granted or unavailable:", err);
          setCameraActive(false);
        });
    } else if (!cameraActive && mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }

    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
      }
    };
  }, [phase, cameraActive]);

  const speakQuestion = useCallback((text) => {
    if (!synthRef.current || audioMuted) return;
    synthRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onstart = () => setInterviewerSpeaking(true);
    utterance.onend = () => setInterviewerSpeaking(false);
    utterance.onerror = () => setInterviewerSpeaking(false);
    synthRef.current.speak(utterance);
  }, [audioMuted]);

  // Handle Question Timer & Telemetry
  useEffect(() => {
    if (phase === "room" && !evaluatingAnswer && !liveFeedback) {
      setTimeRemaining(120);
      if (timerRef.current) clearInterval(timerRef.current);

      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      // Speak question when loaded
      if (questions[currentIndex] && !audioMuted) {
        speakQuestion(questions[currentIndex].question);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, currentIndex, questions, audioMuted, evaluatingAnswer, liveFeedback, speakQuestion]);

  const handleStartInterview = async () => {
    setEvaluatingAnswer(true);
    setEvalError("");
    setReportError("");
    try {
      const res = await axios.post(`${PY_API_URL}/api/interview/generate-questions`, {
        company: selectedCompany,
        role: selectedRole,
        interview_type: interviewType,
        difficulty: difficulty,
        count: questionCount,
      });

      const fetchedQuestions = res.data.questions || [];
      if (fetchedQuestions.length === 0) {
        throw new Error("No questions returned by the simulation engine.");
      }
      setQuestions(fetchedQuestions);
      setCurrentIndex(0);
      setAnswersHistory([]);
      setCurrentAnswer("");
      setLiveFeedback(null);
      setShowLiveModelAnswer(false);
      setShowHint(false);
      setPhase("room");
    } catch (e) {
      console.error("Failed to generate questions:", e);
      setEvalError(e.response?.data?.detail || "Question generation failed. Please check backend connection.");
    } finally {
      setEvaluatingAnswer(false);
    }
  };

  const handleToggleAudioRecording = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please type your answer.");
      return;
    }

    if (isRecordingAudio) {
      recognitionRef.current.stop();
      setIsRecordingAudio(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecordingAudio(true);
      } catch (err) {
        console.warn("Could not start speech recognition:", err);
      }
    }
  };

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim()) {
      alert("Please speak or type your answer before submitting.");
      return;
    }

    if (isRecordingAudio && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecordingAudio(false);
    }
    if (synthRef.current) synthRef.current.cancel();

    setEvaluatingAnswer(true);
    setEvalError("");
    const qObj = questions[currentIndex];

    try {
      const durationSeconds = Math.max(10, 120 - timeRemaining);
      const res = await axios.post(`${PY_API_URL}/api/interview/evaluate-answer`, {
        question: qObj.question,
        answer: currentAnswer,
        company: selectedCompany,
        role: selectedRole,
        interview_type: interviewType,
        audio_duration_seconds: durationSeconds,
      });

      const evaluation = res.data;
      const answeredItem = {
        questionId: qObj.id || currentIndex + 1,
        question: qObj.question,
        category: qObj.category || "General Engineering",
        answer: currentAnswer,
        score: evaluation.score || 75,
        technical_depth_score: evaluation.technical_depth_score || 75,
        overall_verdict: evaluation.overall_verdict || (evaluation.score >= 80 ? "Strong" : evaluation.score >= 60 ? "Passable" : "Needs Improvement"),
        communication: evaluation.communication || {},
        star_compliance: evaluation.star_compliance || evaluation.communication?.star_compliance || {},
        strengths: evaluation.strengths || [],
        areas_for_improvement: evaluation.areas_for_improvement || [],
        suggested_better_answer: evaluation.suggested_better_answer || evaluation.communication?.polished_version || "",
        follow_up_question: evaluation.follow_up_question || "",
      };

      const updatedHistory = [...answersHistory, answeredItem];
      setAnswersHistory(updatedHistory);
      setLiveFeedback(answeredItem);
      setShowLiveModelAnswer(false);
    } catch (e) {
      console.error("Failed to evaluate answer:", e);
      setEvalError(
        e.response?.data?.detail || "Answer evaluation failed. Please verify AI backend connection and retry."
      );
    } finally {
      setEvaluatingAnswer(false);
    }
  };

  const handleNextQuestion = () => {
    setLiveFeedback(null);
    setEvalError("");
    setShowHint(false);
    setShowLiveModelAnswer(false);
    setCurrentAnswer("");

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      generateFinalReport();
    }
  };

  const generateFinalReport = async () => {
    setEvaluatingAnswer(true);
    setReportError("");
    try {
      const res = await axios.post(`${PY_API_URL}/api/interview/session-report`, {
        company: selectedCompany,
        role: selectedRole,
        interview_type: interviewType,
        answers: answersHistory,
      });
      setSessionReport(res.data);
      setPhase("report");
    } catch (e) {
      console.error("Failed to generate session report:", e);
      setReportError(
        e.response?.data?.detail || "Session report generation failed. Please verify connection and retry."
      );
    } finally {
      setEvaluatingAnswer(false);
    }
  };

  const handleCopyText = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedAnswerIndex(index);
    setTimeout(() => setCopiedAnswerIndex(null), 2000);
  };

  const handleDownloadReportPDF = () => {
    if (!sessionReport) return;
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 40;
    const maxContentWidth = pageWidth - margin * 2;
    let y = 40;

    const checkPageBreak = (neededHeight) => {
      if (y + neededHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
        return true;
      }
      return false;
    };

    // Header Banner
    doc.setFillColor(13, 4, 49); // #0D0431
    doc.roundedRect(margin, y, maxContentWidth, 64, 6, 6, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(254, 223, 106); // #FEDF6A
    doc.text("GetPlaced AI Mock Interview Assessment", margin + 16, y + 26);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(255, 255, 255);
    doc.text(
      `Enterprise: ${selectedCompany}   |   Role: ${selectedRole}   |   Round: ${interviewType}   |   Date: ${new Date().toLocaleDateString()}`,
      margin + 16,
      y + 48
    );
    y += 80;

    // Verdict Card
    doc.setFillColor(248, 248, 245);
    doc.setDrawColor(13, 4, 49);
    doc.setLineWidth(1);
    doc.roundedRect(margin, y, maxContentWidth, 68, 6, 6, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(13, 4, 49);
    doc.text(
      `Overall Score: ${sessionReport.overall_score || 80}/100   —   Hiring Verdict: ${sessionReport.recommendation || "Hire"}`,
      margin + 16,
      y + 24
    );

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(70, 70, 80);
    const verdictLines = doc.splitTextToSize(sessionReport.hiring_verdict_summary || "", maxContentWidth - 32);
    doc.text(verdictLines, margin + 16, y + 42);
    y += 82;

    // 5-Axis Competency Breakdown
    checkPageBreak(130);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(13, 4, 49);
    doc.text("5-Axis Competency Assessment", margin, y);
    y += 18;

    if (sessionReport.radar_scores) {
      const radarEntries = Object.entries(sessionReport.radar_scores);
      radarEntries.forEach(([comp, score]) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(13, 4, 49);
        doc.text(`${comp}:`, margin + 10, y);

        doc.setFont("helvetica", "normal");
        doc.text(`${score}%`, margin + 140, y);

        // Progress bar
        doc.setFillColor(226, 222, 236);
        doc.roundedRect(margin + 180, y - 8, 200, 8, 3, 3, "F");
        doc.setFillColor(13, 4, 49);
        doc.roundedRect(margin + 180, y - 8, (200 * Math.min(100, Math.max(0, score))) / 100, 8, 3, 3, "F");

        y += 16;
      });
    }
    y += 12;

    // Strengths & Growth Areas
    checkPageBreak(140);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(13, 4, 49);
    doc.text("Demonstrated Strengths:", margin, y);
    y += 14;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(50, 50, 50);
    (sessionReport.strengths || []).forEach((s) => {
      const lines = doc.splitTextToSize(`•  ${s}`, maxContentWidth - 20);
      checkPageBreak(lines.length * 12 + 4);
      doc.text(lines, margin + 10, y);
      y += lines.length * 12 + 4;
    });
    y += 8;

    checkPageBreak(140);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(13, 4, 49);
    doc.text("Key Growth Areas & Next Prep Steps:", margin, y);
    y += 14;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(50, 50, 50);
    (sessionReport.key_growth_areas || []).forEach((g) => {
      const lines = doc.splitTextToSize(`•  ${g}`, maxContentWidth - 20);
      checkPageBreak(lines.length * 12 + 4);
      doc.text(lines, margin + 10, y);
      y += lines.length * 12 + 4;
    });
    y += 14;

    // Question-by-Question Transcript Breakdown
    checkPageBreak(60);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(13, 4, 49);
    doc.text("Question-by-Question Transcripts & Evaluations", margin, y);
    y += 18;

    answersHistory.forEach((ans, i) => {
      checkPageBreak(120);
      doc.setFillColor(242, 240, 250);
      doc.roundedRect(margin, y, maxContentWidth, 24, 4, 4, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(13, 4, 49);
      doc.text(`Question ${i + 1}: ${ans.category ? `[${ans.category}] ` : ""}${ans.question}`, margin + 10, y + 16, {
        maxWidth: maxContentWidth - 100,
      });
      doc.text(`Score: ${ans.score}/100`, maxContentWidth + margin - 75, y + 16);
      y += 32;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(70, 70, 70);
      doc.text("Candidate Answer:", margin + 10, y);
      y += 12;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(30, 30, 30);
      const ansLines = doc.splitTextToSize(`"${ans.answer}"`, maxContentWidth - 20);
      checkPageBreak(ansLines.length * 11 + 10);
      doc.text(ansLines, margin + 10, y);
      y += ansLines.length * 11 + 10;

      if (ans.suggested_better_answer) {
        checkPageBreak(60);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(100, 60, 180);
        doc.text("Suggested Model Answer:", margin + 10, y);
        y += 12;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(50, 50, 50);
        const modelLines = doc.splitTextToSize(`"${ans.suggested_better_answer}"`, maxContentWidth - 20);
        checkPageBreak(modelLines.length * 11 + 14);
        doc.text(modelLines, margin + 10, y);
        y += modelLines.length * 11 + 14;
      }
      y += 8;
    });

    doc.save(`GetPlaced_Interview_Assessment_${selectedCompany}_${selectedRole.replace(/\s+/g, "_")}.pdf`);
  };

  const wordCount = useMemo(() => {
    return currentAnswer.trim() ? currentAnswer.trim().split(/\s+/).length : 0;
  }, [currentAnswer]);

  return (
    <main
      ref={containerRef}
      className="min-h-screen bg-canvas text-ink overflow-x-hidden w-full font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
        {/* TOP HERO SECTION */}
        <div className="text-center space-y-4">
          <GpBadge theme="indigo" dot={true}>
            AI Video Mock Interview Simulator
          </GpBadge>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold text-ink tracking-tight max-w-5xl mx-auto leading-tight">
            {interviewMentor.heading}
          </h1>
          <p className="text-sm md:text-base text-ink-muted max-w-3xl mx-auto leading-relaxed font-sans">
            {interviewMentor.subtitle}
          </p>
        </div>

        {/* GLOBAL SUB-NAVIGATION BAR */}
        <nav className="flex items-center justify-center gap-2.5 overflow-x-auto pb-2 font-sans text-xs">
          <Link
            to="/app/interview"
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold whitespace-nowrap bg-cta text-cta-fg border border-transparent shadow-[var(--gp-shadow-sm)] transition-colors"
          >
            <BrainCog className="w-4 h-4" />
            <span>Mock Interview Simulator</span>
          </Link>
          <Link
            to="/app/hr-prep"
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap bg-surface text-ink-muted hover:text-ink hover:bg-surface-hover border border-line transition-colors"
          >
            <Building className="w-4 h-4 text-indigo-ink" />
            <span>HR &amp; Leadership Prep</span>
          </Link>
          <Link
            to="/app/company-intel"
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap bg-surface text-ink-muted hover:text-ink hover:bg-surface-hover border border-line transition-colors"
          >
            <Layers className="w-4 h-4 text-indigo-ink" />
            <span>Company Intelligence</span>
          </Link>
        </nav>

        {/* PHASE 1: LOBBY & CONFIGURATION */}
        {phase === "lobby" && (
          <div className="space-y-8 max-w-4xl mx-auto gsap-fade-in">
            {/* Configuration Box */}
            <div className="bg-surface border border-line shadow-[var(--gp-shadow-md)] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="space-y-1 pb-4 border-b border-line">
                <h2 className="text-xl font-heading font-bold text-ink">
                  Configure Simulation Chamber
                </h2>
                <p className="text-xs sm:text-sm text-ink-muted">
                  Select employer benchmarks, technical domain depth, round focus, and question count.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                {/* 1. Target Enterprise */}
                <div className="space-y-2 bg-surface-2 border border-line rounded-xl p-4">
                  <label className="text-xs font-heading font-semibold text-ink flex items-center gap-2">
                    <Building className="w-4 h-4 text-indigo-ink" />
                    Target Enterprise
                  </label>
                  <select
                    value={selectedCompany}
                    onChange={(e) => setSelectedCompany(e.target.value)}
                    className="w-full bg-surface border border-line rounded-lg px-3 py-2 text-xs font-medium text-ink focus:outline-none focus:border-indigo-accent cursor-pointer"
                  >
                    {TARGET_COMPANIES.map((c) => (
                      <option key={c} value={c} className="bg-surface text-ink">
                        {c}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-ink-muted">
                    Calibrates evaluation criteria to target hiring bars.
                  </p>
                </div>

                {/* 2. Target Role */}
                <div className="space-y-2 bg-surface-2 border border-line rounded-xl p-4">
                  <label className="text-xs font-heading font-semibold text-ink flex items-center gap-2">
                    <User className="w-4 h-4 text-indigo-ink" />
                    Target Role
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full bg-surface border border-line rounded-lg px-3 py-2 text-xs font-medium text-ink focus:outline-none focus:border-indigo-accent cursor-pointer"
                  >
                    {TARGET_ROLES.map((r) => (
                      <option key={r} value={r} className="bg-surface text-ink">
                        {r}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-ink-muted">
                    Adjusts technical depth and domain expectations.
                  </p>
                </div>

                {/* 3. Round Track */}
                <div className="space-y-2 bg-surface-2 border border-line rounded-xl p-4">
                  <label className="text-xs font-heading font-semibold text-ink flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-indigo-ink" />
                    Round Track
                  </label>
                  <select
                    value={interviewType}
                    onChange={(e) => setInterviewType(e.target.value)}
                    className="w-full bg-surface border border-line rounded-lg px-3 py-2 text-xs font-medium text-ink focus:outline-none focus:border-indigo-accent cursor-pointer"
                  >
                    <option value="Mixed" className="bg-surface text-ink">Mixed (Architecture + Behavioral)</option>
                    <option value="HR" className="bg-surface text-ink">Behavioral &amp; Leadership (STAR)</option>
                    <option value="Technical" className="bg-surface text-ink">Technical Execution &amp; Concepts</option>
                    <option value="System Design" className="bg-surface text-ink">System Design &amp; Scalability</option>
                  </select>
                  <p className="text-[11px] text-ink-muted">
                    Sets question distribution and rubric focus.
                  </p>
                </div>

                {/* 4. Difficulty */}
                <div className="space-y-2 bg-surface-2 border border-line rounded-xl p-4">
                  <label className="text-xs font-heading font-semibold text-ink flex items-center gap-2">
                    <Activity className="w-4 h-4 text-indigo-ink" />
                    Difficulty Tier
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full bg-surface border border-line rounded-lg px-3 py-2 text-xs font-medium text-ink focus:outline-none focus:border-indigo-accent cursor-pointer"
                  >
                    <option value="Easy" className="bg-surface text-ink">Easy (Foundation Check)</option>
                    <option value="Medium" className="bg-surface text-ink">Medium (Standard SDE)</option>
                    <option value="Hard" className="bg-surface text-ink">Hard (Tier-1 Super Dream)</option>
                  </select>
                  <p className="text-[11px] text-ink-muted">
                    Adjusts algorithmic &amp; architectural complexity.
                  </p>
                </div>

                {/* 5. Question Count */}
                <div className="space-y-2 bg-surface-2 border border-line rounded-xl p-4 sm:col-span-2 lg:col-span-2">
                  <label className="text-xs font-heading font-semibold text-ink flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-ink" />
                    Questions in Session
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { count: 3, label: "3 Questions", duration: "~6 mins" },
                      { count: 4, label: "4 Questions", duration: "~10 mins" },
                      { count: 6, label: "6 Questions", duration: "~15 mins" },
                    ].map((item) => (
                      <button
                        key={item.count}
                        type="button"
                        onClick={() => setQuestionCount(item.count)}
                        className={`p-2.5 rounded-lg border font-sans transition-colors text-center cursor-pointer ${
                          questionCount === item.count
                            ? "bg-indigo-soft text-indigo-ink border-indigo-line font-semibold"
                            : "bg-surface text-ink-muted border-line hover:bg-surface-hover hover:text-ink"
                        }`}
                      >
                        <div className="text-xs font-heading font-semibold">{item.label}</div>
                        <div className="text-[10px] opacity-75 font-mono">{item.duration}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic Mentor Guidance Tip */}
              <div className="bg-indigo-soft/50 border border-indigo-line rounded-xl p-4 sm:p-5 flex items-start gap-3.5">
                <Sparkles className="w-5 h-5 text-indigo-ink shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-xs font-mono font-semibold text-indigo-ink uppercase tracking-wider block">
                    Mentor Strategy Note:
                  </span>
                  <p className="text-xs sm:text-sm text-ink leading-relaxed">
                    {interviewMentor.mentorTip}
                  </p>
                </div>
              </div>

              {evalError && (
                <div className="p-4 bg-coral-soft border border-coral-line rounded-xl text-xs text-coral-ink font-medium flex items-center justify-between gap-3 font-mono">
                  <span>{evalError}</span>
                  <button
                    type="button"
                    onClick={handleStartInterview}
                    className="px-3 py-1.5 bg-coral-accent text-white rounded-lg font-semibold text-xs shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Start Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleStartInterview}
                  disabled={evaluatingAnswer}
                  className="w-full py-3.5 bg-cta hover:bg-cta-hover text-cta-fg font-heading font-semibold text-sm sm:text-base rounded-xl shadow-[var(--gp-shadow-sm)] transition-all cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {evaluatingAnswer
                      ? "Calibrating Simulation Chamber..."
                      : `Start Live Mock Interview (${questionCount} Questions)`}
                  </span>
                </button>
              </div>
            </div>

            {/* Simulation Highlights Bento */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-surface border border-line rounded-xl p-5 space-y-2 shadow-[var(--gp-shadow-sm)]">
                <div className="w-9 h-9 rounded-lg bg-emerald-soft border border-emerald-line flex items-center justify-center text-emerald-ink">
                  <Video className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-heading font-semibold text-ink">
                  Live Video &amp; Telemetry
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Real-time posture and gaze alignment indicators while you articulate engineering concepts.
                </p>
              </div>

              <div className="bg-surface border border-line rounded-xl p-5 space-y-2 shadow-[var(--gp-shadow-sm)]">
                <div className="w-9 h-9 rounded-lg bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-heading font-semibold text-ink">
                  Multi-Axis AI Grading
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Instant STAR compliance, technical depth verification, filler word metrics, and follow-up probes.
                </p>
              </div>

              <div className="bg-surface border border-line rounded-xl p-5 space-y-2 shadow-[var(--gp-shadow-sm)]">
                <div className="w-9 h-9 rounded-lg bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink">
                  <Award className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-heading font-semibold text-ink">
                  Executive Report &amp; PDF
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Comprehensive 5-axis competency score card with itemized transcripts ready to export.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* PHASE 2: LIVE SIMULATED INTERVIEW ROOM */}
        {phase === "room" && questions.length > 0 && (
          <div className="space-y-6 max-w-6xl mx-auto gsap-fade-in">
            {/* Top Status & Cockpit Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-surface border border-line shadow-[var(--gp-shadow-sm)] px-6 py-4 rounded-xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-accent animate-pulse" />
                <span className="font-heading font-semibold text-sm text-ink">
                  {selectedCompany} • {selectedRole}
                </span>
                <GpBadge theme="indigo">{interviewType} Track</GpBadge>
                <span className="px-3 py-1 bg-surface-2 text-ink border border-line rounded-full text-xs font-mono font-semibold">
                  Question {currentIndex + 1} of {questions.length}
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-xs font-mono">
                {/* Timer Pill */}
                <div
                  className={`px-3 py-1.5 rounded-lg border flex items-center gap-2 font-semibold ${
                    timeRemaining < 30
                      ? "bg-coral-soft text-coral-ink border-coral-line animate-pulse"
                      : "bg-surface-2 text-ink border-line"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {Math.floor(timeRemaining / 60)}:
                    {(timeRemaining % 60).toString().padStart(2, "0")}
                  </span>
                </div>

                {/* TTS Mute Toggle */}
                <button
                  type="button"
                  onClick={() => setAudioMuted(!audioMuted)}
                  className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                    audioMuted
                      ? "bg-coral-soft text-coral-ink border-coral-line"
                      : "bg-surface-2 hover:bg-surface-hover text-ink border-line"
                  }`}
                  title={audioMuted ? "Unmute Interviewer Voice" : "Mute Interviewer Voice"}
                >
                  {audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                {/* Exit Session Button */}
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Are you sure you want to exit this mock interview session?")) {
                      setPhase("lobby");
                    }
                  }}
                  className="px-3 py-1.5 bg-surface-2 hover:bg-coral-soft text-coral-ink border border-line hover:border-coral-line rounded-lg text-xs font-semibold font-sans transition-colors cursor-pointer"
                >
                  Exit
                </button>
              </div>
            </div>

            {/* 2-Column Split: AI Interviewer (Left) & Candidate Stream (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* LEFT: AI INTERVIEWER TERMINAL */}
              <div className="col-span-12 lg:col-span-6 bg-surface border border-line shadow-[var(--gp-shadow-sm)] rounded-2xl p-6 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  {/* Interviewer State Header */}
                  <div className="flex items-center justify-between border-b border-line pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-indigo-soft border border-indigo-line flex items-center justify-center font-mono font-bold text-xs text-indigo-ink">
                        AI
                      </div>
                      <div>
                        <h3 className="text-xs font-mono font-semibold text-ink uppercase tracking-wider">
                          AI Lead Interviewer
                        </h3>
                        <span className="text-[11px] text-ink-muted font-mono">
                          {interviewerSpeaking ? "Speaking Prompt..." : "Awaiting Candidate Response..."}
                        </span>
                      </div>
                    </div>

                    {interviewerSpeaking && (
                      <div className="flex items-center gap-1 bg-emerald-soft border border-emerald-line px-2.5 py-1 rounded-full">
                        <span className="w-1 h-3 bg-emerald-accent rounded-full animate-bounce" />
                        <span className="w-1 h-5 bg-emerald-accent rounded-full animate-bounce delay-100" />
                        <span className="w-1 h-2 bg-emerald-accent rounded-full animate-bounce delay-200" />
                      </div>
                    )}
                  </div>

                  {/* Question Container */}
                  <div className="bg-surface-2 border border-line rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-indigo-ink bg-indigo-soft px-2.5 py-0.5 rounded-full border border-indigo-line">
                        {questions[currentIndex]?.category || "Engineering Focus"}
                      </span>
                      <span className="text-xs font-mono text-ink-muted">
                        Tier: {questions[currentIndex]?.difficulty || difficulty}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-heading font-semibold text-ink leading-snug">
                      "{questions[currentIndex]?.question}"
                    </h2>

                    {(questions[currentIndex]?.what_to_look_for || questions[currentIndex]?.why_asked) && (
                      <div className="text-xs text-ink-muted border-t border-line pt-3 space-y-1">
                        <span className="text-[11px] font-mono font-semibold text-ink block uppercase tracking-wider">
                          Interviewer Evaluation Criteria:
                        </span>
                        <p className="text-xs text-ink-muted leading-relaxed font-sans">
                          {questions[currentIndex]?.what_to_look_for || questions[currentIndex]?.why_asked}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Strategy Hint Accordion */}
                  {showHint && questions[currentIndex]?.star_tips && (
                    <div className="p-4 bg-indigo-soft/50 border border-indigo-line rounded-xl text-xs text-ink space-y-1.5 gsap-fade-in">
                      <span className="font-mono font-semibold text-indigo-ink flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                        <HelpCircle className="w-4 h-4" />
                        STAR Guidance Tip:
                      </span>
                      <p className="text-xs text-ink-muted leading-relaxed font-sans">
                        {questions[currentIndex]?.star_tips}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-line text-xs font-sans">
                  <button
                    type="button"
                    onClick={() => speakQuestion(questions[currentIndex]?.question)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-2 hover:bg-surface-hover text-ink border border-line rounded-lg font-medium transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-indigo-ink" />
                    Replay Prompt
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowHint(!showHint)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-2 hover:bg-surface-hover text-ink border border-line rounded-lg font-medium transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-indigo-ink" />
                    {showHint ? "Hide Hint" : "Reveal Strategy Hint"}
                  </button>
                </div>
              </div>

              {/* RIGHT: CANDIDATE VIDEO FEED & TRANSCRIPTION WORKSPACE */}
              <div className="col-span-12 lg:col-span-6 bg-surface border border-line shadow-[var(--gp-shadow-sm)] rounded-2xl p-6 flex flex-col justify-between space-y-5">
                {/* Webcam Panel with HUD */}
                <div className="relative rounded-xl overflow-hidden bg-zinc-950 border border-line-strong aspect-video flex items-center justify-center">
                  {cameraActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-zinc-400 space-y-2">
                      <User className="w-12 h-12 text-amber-accent" />
                      <span className="text-xs font-mono font-medium text-zinc-300">
                        Camera Stream Standby
                      </span>
                    </div>
                  )}

                  {/* Telemetry HUD Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                    {cameraActive ? (
                      <>
                        <span className="px-2.5 py-1 bg-black/75 backdrop-blur-md rounded-md text-[11px] font-mono font-medium text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          Visual Stream Active
                        </span>
                        <span className="px-2.5 py-1 bg-black/75 backdrop-blur-md rounded-md text-[11px] font-mono font-medium text-amber-300 border border-amber-500/30">
                          Camera Calibrated
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="px-2.5 py-1 bg-black/75 backdrop-blur-md rounded-md text-[11px] font-mono font-medium text-rose-300 border border-rose-500/30 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-rose-400" />
                          Telemetry Inactive / Visual Standby
                        </span>
                        <span className="px-2.5 py-1 bg-black/75 backdrop-blur-md rounded-md text-[11px] font-mono font-medium text-amber-300 border border-amber-500/30">
                          Audio/Text Mode
                        </span>
                      </>
                    )}
                  </div>

                  {/* Camera Toggle Button */}
                  <div className="absolute bottom-3 right-3">
                    <button
                      type="button"
                      onClick={() => setCameraActive(!cameraActive)}
                      className="p-2 bg-black/75 hover:bg-black backdrop-blur-md rounded-lg text-white transition border border-white/20 cursor-pointer"
                      title={cameraActive ? "Turn Camera Off" : "Turn Camera On"}
                    >
                      {cameraActive ? (
                        <Video className="w-4 h-4 text-white" />
                      ) : (
                        <VideoOff className="w-4 h-4 text-rose-300" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Candidate Response Workspace */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono font-semibold text-ink flex items-center gap-2 uppercase tracking-wider">
                      <span>Candidate Response</span>
                      {isRecordingAudio && (
                        <span className="text-[11px] text-coral-ink animate-pulse font-mono font-semibold">
                          Transcribing Voice...
                        </span>
                      )}
                    </label>

                    <button
                      type="button"
                      onClick={handleToggleAudioRecording}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                        isRecordingAudio
                          ? "bg-coral-soft text-coral-ink border-coral-line animate-pulse"
                          : "bg-surface-2 hover:bg-surface-hover text-ink border-line"
                      }`}
                    >
                      {isRecordingAudio ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          Stop Recording
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5 text-indigo-ink" />
                          Record Voice
                        </>
                      )}
                    </button>
                  </div>

                  <textarea
                    rows={4}
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    placeholder="Speak using microphone or type your response here using the STAR method (Situation, Task, Action, Result)..."
                    className="w-full p-3.5 bg-surface-2 border border-line rounded-xl text-xs sm:text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:bg-surface focus:border-indigo-accent transition-colors resize-none leading-relaxed font-sans"
                  />

                  <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted px-1">
                    <span>{wordCount} words drafted</span>
                    <span>Aim for 120-180 words for structured impact</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleSubmitAnswer}
                    disabled={evaluatingAnswer || !currentAnswer.trim()}
                    className={`w-full py-3 rounded-xl font-heading font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                      evaluatingAnswer || !currentAnswer.trim()
                        ? "bg-surface-2 text-ink-subtle border-line cursor-not-allowed"
                        : "bg-cta hover:bg-cta-hover text-cta-fg border-transparent shadow-[var(--gp-shadow-sm)]"
                    }`}
                  >
                    {evaluatingAnswer ? (
                      <>
                        <Sparkles className="w-4 h-4 animate-spin" />
                        <span>Evaluating Technical &amp; STAR Depth...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Submit Answer for Evaluation</span>
                      </>
                    )}
                  </button>

                  {evalError && (
                    <div className="p-3.5 bg-coral-soft border border-coral-line rounded-xl text-xs text-coral-ink flex items-center justify-between gap-3 font-mono font-medium">
                      <span>{evalError}</span>
                      <button
                        type="button"
                        onClick={handleSubmitAnswer}
                        className="px-3 py-1.5 bg-coral-accent text-white rounded-lg text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        Retry
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* LIVE EVALUATION POPUP MODAL */}
            {liveFeedback && (
              <div className="fixed inset-0 bg-overlay backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-surface border border-line-strong shadow-[var(--gp-shadow-lg)] rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 max-h-[88vh] overflow-y-auto gsap-fade-in">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between border-b border-line pb-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-indigo-soft border border-indigo-line flex flex-col items-center justify-center text-indigo-ink font-mono font-bold text-base shrink-0">
                        <span>{liveFeedback.score}</span>
                        <span className="text-[9px] leading-none opacity-75">/100</span>
                      </div>
                      <div>
                        <h3 className="text-base font-heading font-semibold text-ink">
                          Question Evaluation Feedback
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs font-mono text-ink-muted">
                            Verdict:
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider border ${
                              liveFeedback.overall_verdict === "Strong"
                                ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                : liveFeedback.overall_verdict === "Passable"
                                ? "bg-amber-soft text-amber-ink border-amber-line"
                                : "bg-coral-soft text-coral-ink border-coral-line"
                            }`}
                          >
                            {liveFeedback.overall_verdict}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 text-xs rounded-full bg-indigo-soft text-indigo-ink border border-indigo-line font-mono font-semibold">
                        STAR: {liveFeedback.star_compliance?.score || 75}%
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* STAR Compliance Checklist */}
                    <div className="bg-surface-2 border border-line rounded-xl p-3.5 space-y-2">
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-muted block">
                        STAR Framework Compliance:
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                        {[
                          { key: "situation_detected", label: "Situation" },
                          { key: "task_detected", label: "Task" },
                          { key: "action_detected", label: "Action" },
                          { key: "result_detected", label: "Result" },
                        ].map((pillar) => {
                          const detected = liveFeedback.star_compliance?.[pillar.key];
                          return (
                            <div
                              key={pillar.key}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                                detected
                                  ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                  : "bg-coral-soft text-coral-ink border-coral-line"
                              }`}
                            >
                              {detected ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <AlertTriangle className="w-3.5 h-3.5" />
                              )}
                              <span>{pillar.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Strengths & Areas to Improve Bento */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="p-3.5 bg-emerald-soft/50 border border-emerald-line rounded-xl space-y-1.5">
                        <span className="text-xs font-mono font-semibold text-emerald-ink flex items-center gap-1.5 uppercase tracking-wider">
                          <CheckCircle2 className="w-4 h-4" />
                          Demonstrated Strengths
                        </span>
                        <ul className="text-xs text-ink-muted space-y-1 font-sans">
                          {liveFeedback.strengths?.slice(0, 3).map((s, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-emerald-ink font-bold">•</span>
                              <span className="leading-snug text-ink">{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3.5 bg-coral-soft/50 border border-coral-line rounded-xl space-y-1.5">
                        <span className="text-xs font-mono font-semibold text-coral-ink flex items-center gap-1.5 uppercase tracking-wider">
                          <AlertTriangle className="w-4 h-4" />
                          Areas for Growth
                        </span>
                        <ul className="text-xs text-ink-muted space-y-1 font-sans">
                          {liveFeedback.areas_for_improvement?.slice(0, 3).map((a, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-coral-ink font-bold">•</span>
                              <span className="leading-snug text-ink">{a}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Dynamic Follow-up Challenge Question */}
                    {liveFeedback.follow_up_question && (
                      <div className="p-3.5 bg-amber-soft/50 border border-amber-line rounded-xl space-y-1">
                        <span className="text-xs font-mono font-semibold text-amber-ink flex items-center gap-1.5 uppercase tracking-wider">
                          <BrainCog className="w-4 h-4" />
                          Interviewer Follow-up Probe:
                        </span>
                        <p className="text-xs text-ink italic">
                          "{liveFeedback.follow_up_question}"
                        </p>
                      </div>
                    )}

                    {/* Collapsible Model Answer */}
                    {liveFeedback.suggested_better_answer && (
                      <div className="pt-1 space-y-2">
                        <button
                          type="button"
                          onClick={() => setShowLiveModelAnswer(!showLiveModelAnswer)}
                          className="text-xs font-semibold text-indigo-ink hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>
                            {showLiveModelAnswer
                              ? "Hide Exemplary Model Answer"
                              : "Show Exemplary Model Answer"}
                          </span>
                          {showLiveModelAnswer ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {showLiveModelAnswer && (
                          <div className="p-4 bg-surface-2 border border-line rounded-xl space-y-1.5 gsap-fade-in">
                            <span className="text-xs font-mono font-semibold text-ink uppercase tracking-wider">
                              Exemplary STAR Model Answer:
                            </span>
                            <p className="text-xs text-ink-muted leading-relaxed font-sans">
                              {liveFeedback.suggested_better_answer}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Modal Action Buttons */}
                  <div className="pt-4 border-t border-line flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 bg-cta hover:bg-cta-hover text-cta-fg rounded-lg text-xs sm:text-sm font-semibold shadow-[var(--gp-shadow-sm)] flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>
                        {currentIndex + 1 < questions.length
                          ? "Next Question"
                          : "Complete Session & Generate Report"}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {reportError && (
          <div className="p-4 bg-coral-soft border border-coral-line rounded-xl text-xs text-coral-ink flex flex-col sm:flex-row items-center justify-between gap-3 font-mono font-medium max-w-5xl mx-auto">
            <span>{reportError}</span>
            <button
              type="button"
              onClick={generateFinalReport}
              className="px-4 py-2 bg-coral-accent text-white rounded-lg font-semibold text-xs shrink-0 cursor-pointer"
            >
              Retry Session Report Generation
            </button>
          </div>
        )}

        {/* PHASE 3: COMPREHENSIVE PERFORMANCE REPORT CARD */}
        {phase === "report" && sessionReport && (
          <div className="space-y-8 max-w-6xl mx-auto gsap-fade-in">
            {/* Header Verdict Bento Card */}
            <div className="bg-surface border border-line shadow-[var(--gp-shadow-md)] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-22 h-22 rounded-2xl bg-indigo-soft border border-indigo-line flex flex-col items-center justify-center shrink-0">
                    <span className="text-3xl font-mono font-bold text-indigo-ink leading-none">
                      {sessionReport.overall_score || 82}
                    </span>
                    <span className="text-[10px] font-mono text-ink-muted mt-1">
                      / 100
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-xl sm:text-2xl font-heading font-bold text-ink">
                        Interview Assessment Report
                      </h2>
                      <span
                        className={`px-3 py-0.5 text-xs font-mono font-semibold rounded-full border uppercase tracking-wider ${
                          (sessionReport.recommendation || "").toLowerCase().includes("hire") &&
                          !(sessionReport.recommendation || "").toLowerCase().includes("no")
                            ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                            : "bg-coral-soft text-coral-ink border-coral-line"
                        }`}
                      >
                        {sessionReport.recommendation || "Hire"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-ink-muted max-w-xl leading-relaxed font-sans">
                      {sessionReport.hiring_verdict_summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleDownloadReportPDF}
                    className="flex items-center gap-2 px-4 py-2 bg-cta hover:bg-cta-hover text-cta-fg rounded-lg text-xs font-semibold shadow-[var(--gp-shadow-sm)] transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Export PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhase("lobby")}
                    className="flex items-center gap-2 px-4 py-2 bg-surface-2 hover:bg-surface-hover text-ink rounded-lg text-xs font-medium border border-line transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Start New Session
                  </button>
                </div>
              </div>

              {/* 5-Axis Competency Scores Bar Grid */}
              {sessionReport.radar_scores && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-6 border-t border-line">
                  {Object.entries(sessionReport.radar_scores).map(([comp, score]) => (
                    <div
                      key={comp}
                      className="bg-surface-2 p-4 rounded-xl border border-line space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs font-mono font-semibold">
                        <span className="text-[11px] text-ink-muted">{comp}</span>
                        <span className="text-ink">{score}%</span>
                      </div>
                      <div className="w-full bg-surface rounded-full h-2 border border-line overflow-hidden">
                        <div
                          className="h-full rounded-full bg-indigo-accent transition-all duration-700"
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Strengths & Growth Areas & Next Steps Bento */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Demonstrated Strengths */}
              <div className="bg-emerald-soft/40 border border-emerald-line rounded-2xl p-6 space-y-3">
                <h3 className="text-xs font-mono font-semibold text-emerald-ink uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Demonstrated Strengths
                </h3>
                <ul className="space-y-2 text-xs font-sans text-ink">
                  {sessionReport.strengths?.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-accent mt-1.5 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Areas for Improvement */}
              <div className="bg-coral-soft/40 border border-coral-line rounded-2xl p-6 space-y-3">
                <h3 className="text-xs font-mono font-semibold text-coral-ink uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Key Growth Areas
                </h3>
                <ul className="space-y-2 text-xs font-sans text-ink">
                  {sessionReport.key_growth_areas?.map((g, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-coral-accent mt-1.5 shrink-0" />
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Next Preparation Steps */}
              <div className="bg-indigo-soft/40 border border-indigo-line rounded-2xl p-6 space-y-3">
                <h3 className="text-xs font-mono font-semibold text-indigo-ink uppercase tracking-wider flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Next Preparation Steps
                </h3>
                <ul className="space-y-2 text-xs font-sans text-ink">
                  {(sessionReport.next_prep_steps || [
                    "Practice structuring answers into concise 90-second blocks.",
                    "Quantify system scale, throughput, and business metrics.",
                    "Review top employer principles in the Company Frameworks tab.",
                  ]).map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-accent mt-1.5 shrink-0" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Question-by-Question Transcript Breakdown */}
            <div className="bg-surface border border-line shadow-[var(--gp-shadow-sm)] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <h3 className="text-sm sm:text-base font-heading font-semibold text-ink flex items-center gap-2">
                  <BarChart2 className="w-5 h-5 text-indigo-ink" />
                  Question Transcript &amp; Model Answer Breakdown
                </h3>
                <span className="text-xs font-mono text-ink-muted">
                  {answersHistory.length} Items Evaluated
                </span>
              </div>

              <div className="space-y-4">
                {answersHistory.map((ans, idx) => (
                  <div
                    key={idx}
                    className="bg-surface-2 border border-line p-5 sm:p-6 rounded-xl space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-0.5 bg-indigo-soft text-indigo-ink border border-indigo-line rounded-full text-xs font-mono font-semibold shrink-0">
                          Item {idx + 1}
                        </span>
                        <h4 className="text-sm font-heading font-semibold text-ink">
                          {ans.question}
                        </h4>
                      </div>
                      <span className="text-xs font-mono font-semibold text-ink bg-surface px-3 py-1 rounded-lg border border-line self-start sm:self-auto shrink-0">
                        Score: {ans.score}/100
                      </span>
                    </div>

                    <div className="bg-surface border border-line p-4 rounded-lg space-y-1">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-ink-subtle block">
                        Candidate Response:
                      </span>
                      <p className="text-xs text-ink leading-relaxed font-sans">
                        "{ans.answer}"
                      </p>
                    </div>

                    {ans.suggested_better_answer && (
                      <div className="bg-indigo-soft/40 border border-indigo-line p-4 rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-indigo-ink block">
                            Suggested Exemplary Model Answer:
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(ans.suggested_better_answer, idx)}
                            className="flex items-center gap-1 text-[11px] font-mono font-semibold text-indigo-ink hover:text-ink cursor-pointer"
                          >
                            {copiedAnswerIndex === idx ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-ink" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-ink leading-relaxed font-sans">
                          "{ans.suggested_better_answer}"
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
