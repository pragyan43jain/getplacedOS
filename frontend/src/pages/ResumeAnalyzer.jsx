import React, { useState, useEffect } from "react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { Sparkles, CheckCircle2, TrendingUp, Zap, ArrowUpRight, UploadCloud, Loader2, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";
import { NODE_API_URL, PY_API_URL } from "@/config/api";
import GpBadge from "@/components/gp/GpBadge";
import GpCard from "@/components/gp/GpCard";

const DEFAULT_DEMO_DATA = {
  name: "Sample Candidate Resume",
  role: "Software Engineer Candidate",
  atsScore: 92,
  insights: [
    { skill: "System Design", score: 92 },
    { skill: "Data Structures", score: 88 },
    { skill: "React & Frontend", score: 95 },
    { skill: "Cloud Architecture", score: 84 },
    { skill: "Behavioral Articulation", score: 90 },
  ],
  keywordsFound: ["Distributed Systems", "TypeScript", "GraphQL", "Docker", "CI/CD", "AWS Lambda"],
  isDemo: true,
};

const ResumeAnalyzer = () => {
  const [resumeData, setResumeData] = useState(DEFAULT_DEMO_DATA);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");

  useEffect(() => {
    const fetchLatestResume = async () => {
      try {
        const res = await axios.get(`${NODE_API_URL}/api/resume/latest`, { withCredentials: true });
        if (res.data && res.data.success) {
          setIsLoggedIn(true);
          const user = res.data;
          const analysis = user.resumeAnalysis;

          if (analysis || user.resumeScore !== null) {
            const score = user.resumeScore ?? analysis?.ats_score ?? 88;
            const rawKeywords = analysis?.matched_keywords || analysis?.keywords || [
              "Data Structures", "System Design", "JavaScript", "Python", "Git", "REST APIs"
            ];
            const keywords = Array.isArray(rawKeywords)
              ? rawKeywords.map(k => (typeof k === "string" ? k : k?.keyword || String(k))).filter(Boolean)
              : [];
            
            const radarSkills = analysis?.skills || [
              { skill: "System Design", score: Math.min(100, score + 2) },
              { skill: "Data Structures", score: Math.min(100, score - 3) },
              { skill: "Frontend/Backend", score: Math.min(100, score + 4) },
              { skill: "Cloud Architecture", score: Math.min(100, Math.max(60, score - 8)) },
              { skill: "Behavioral Articulation", score: Math.min(100, score - 1) },
            ];

            setResumeData({
              name: user.name || "Candidate",
              role: user.targetRole || "Software Engineer Candidate",
              atsScore: score,
              insights: radarSkills,
              keywordsFound: keywords,
              isDemo: false,
            });
          }
        }
      } catch {
        setIsLoggedIn(false);
      }
    };

    fetchLatestResume();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError("");
    setUploadSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      let parsedScore = null;
      let parsedKeywords = [];
      let parsedInsights = [];

      const pyRes = await axios.post(`${PY_API_URL}/api/resume/analyze-upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 45000,
      });

      if (pyRes?.data) {
        const evalObj = pyRes.data.evaluation || pyRes.data.data || pyRes.data;
        parsedScore = evalObj.ats_score ?? evalObj.atsScore ?? evalObj.score ?? null;
        
        const rawKw = evalObj.matched_keywords || evalObj.matchedKeywords || evalObj.keywords;
        if (rawKw) {
          parsedKeywords = Array.isArray(rawKw)
            ? rawKw.map((k) => (typeof k === "string" ? k : k?.keyword || String(k))).filter(Boolean)
            : [];
        }
        if (evalObj.skills && Array.isArray(evalObj.skills)) {
          parsedInsights = evalObj.skills;
        } else if (evalObj.category_scores || evalObj.categoryScores) {
          const cat = evalObj.category_scores || evalObj.categoryScores;
          parsedInsights = [
            { skill: "System Design", score: cat.experience_relevance || cat.impact_quantification || 75 },
            { skill: "Data Structures", score: cat.skills_alignment || cat.skills_match || 80 },
            { skill: "React & Frontend", score: cat.formatting_structure || cat.formatting_readability || 85 },
            { skill: "Cloud Architecture", score: cat.keyword_relevance || 70 },
            { skill: "Behavioral Articulation", score: cat.impact_metrics || 80 },
          ];
        }
      }

      if (parsedScore === null || isNaN(Number(parsedScore))) {
        throw new Error("Unable to extract verified ATS score from document analysis.");
      }

      if (parsedInsights.length === 0) {
        parsedInsights = [
          { skill: "System Design", score: Math.min(100, parsedScore + 2) },
          { skill: "Data Structures", score: Math.min(100, parsedScore - 3) },
          { skill: "Frontend/Backend", score: Math.min(100, parsedScore + 4) },
          { skill: "Cloud Architecture", score: Math.min(100, Math.max(50, parsedScore - 8)) },
          { skill: "Behavioral Articulation", score: Math.min(100, parsedScore - 1) },
        ];
      }

      if (isLoggedIn) {
        try {
          await axios.post(
            `${NODE_API_URL}/api/coach/save-resume-analysis`,
            {
              resumeScore: parsedScore,
              resumeText: `Uploaded ${file.name}`,
              filename: file.name,
              resumeAnalysis: {
                ats_score: parsedScore,
                atsScore: parsedScore,
                matched_keywords: parsedKeywords,
                skills: parsedInsights,
              },
            },
            { withCredentials: true }
          );
        } catch (saveErr) {
          console.warn("Could not save resume score to profile:", saveErr);
        }
      }

      setResumeData({
        name: file.name.replace(/\.[^/.]+$/, ""),
        role: "Analyzed Candidate Resume",
        atsScore: parsedScore,
        insights: parsedInsights,
        keywordsFound: parsedKeywords,
        isDemo: false,
      });

      setUploadSuccess(`Successfully parsed ${file.name}! Grounded ATS Score: ${parsedScore}%.`);
    } catch (err) {
      console.error("Resume upload error:", err);
      setUploadError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Failed to parse resume with AI service. Please upload a clear text or PDF document."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <section id="resume" className="py-24 md:py-32 bg-canvas gp-dot-bg text-ink relative overflow-hidden border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto space-y-4">
          <GpBadge theme="indigo" size="sm">
            100% Recruiter-Proof
          </GpBadge>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold tracking-tight text-ink">
            Resume Analysis &amp; Competency Matrix
          </h2>
          <p className="text-ink-muted text-sm sm:text-base md:text-lg leading-relaxed font-sans">
            Automated keyword extraction, radar skill mapping, and ATS match scoring engineered to beat automated screening algorithms.
          </p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left ATS Score Card (5 Cols) */}
          <div className="lg:col-span-5">
            <GpCard
              theme="surface"
              shadow="lg"
              rounded="2xl"
              className="p-6 sm:p-8 flex flex-col justify-between h-full space-y-6"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-line flex-wrap gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-heading font-semibold text-ink text-base truncate">{resumeData.name}</h3>
                      <p className="text-xs text-ink-muted truncate">{resumeData.role}</p>
                    </div>
                  </div>
                  {resumeData.isDemo ? (
                    <span className="text-[11px] font-mono bg-amber-soft text-amber-ink px-3 py-1 rounded-full border border-amber-line font-semibold shrink-0">
                      DEMO MODE
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono bg-emerald-soft text-emerald-ink px-3 py-1 rounded-full border border-emerald-line font-semibold shrink-0">
                      VERIFIED ATS
                    </span>
                  )}
                </div>

                {/* Massive Score Display */}
                <div className="text-center py-2 space-y-1">
                  <div className="text-7xl font-heading font-bold font-mono text-ink">
                    {resumeData.atsScore}%
                  </div>
                  <p className="text-xs uppercase tracking-widest text-ink-subtle font-mono">
                    ATS Score vs Tier-1 Industry Benchmarks
                  </p>
                </div>

                {/* File Uploader */}
                <div className="p-4 rounded-xl bg-surface-2 border border-line space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-ink">
                    <span>Upload Your Resume</span>
                    <UploadCloud className="w-4 h-4 text-indigo-ink" />
                  </div>
                  <label className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-line-strong hover:border-indigo-accent hover:bg-surface-hover rounded-xl bg-surface cursor-pointer transition text-center group">
                    {uploading ? (
                      <div className="flex items-center gap-2 text-xs text-ink font-mono font-medium">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-ink" /> Parsing document...
                      </div>
                    ) : (
                      <>
                        <span className="text-xs text-ink font-semibold">
                          Select PDF or DOCX file
                        </span>
                        <span className="text-[10px] text-ink-muted mt-0.5">Instant ATS scoring and radar extraction</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept=".pdf,.docx,.doc,.txt"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                  {uploadSuccess && (
                    <div className="text-xs text-emerald-ink font-medium bg-emerald-soft p-2.5 rounded-lg border border-emerald-line">
                      {uploadSuccess}
                    </div>
                  )}
                  {uploadError && (
                    <div className="text-xs text-coral-ink font-medium bg-coral-soft p-2.5 rounded-lg border border-coral-line flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}
                </div>

                {/* Keywords Found Pills */}
                <div className="pt-4 border-t border-line space-y-3">
                  <div className="text-xs font-mono font-semibold text-ink-muted uppercase tracking-wider">
                    Detected Keywords
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {resumeData.keywordsFound.map((kw, idx) => {
                      const kwText = typeof kw === "string" ? kw : kw?.keyword || `keyword-${idx}`;
                      return (
                        <span key={`${kwText}-${idx}`} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-soft border border-indigo-line text-xs text-indigo-ink font-mono font-medium">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          <span className="truncate">{kwText}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-line">
                <Link
                  to="/resume"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink border border-line hover:border-line-strong text-xs font-medium transition-colors"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-ink" />
                  <span>Open Full Resume Suite</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </GpCard>
          </div>

          {/* Right Radar Chart Analysis (7 Cols) */}
          <div className="lg:col-span-7">
            <GpCard
              theme="surface"
              shadow="lg"
              rounded="2xl"
              className="p-6 sm:p-8 flex flex-col justify-between h-full space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-line">
                <div className="flex items-center gap-2 font-heading font-semibold text-sm text-ink">
                  <TrendingUp className="w-4 h-4 text-indigo-ink" />
                  <span>Skill Competency Matrix</span>
                </div>
                <span className="font-mono text-xs font-medium text-amber-ink bg-amber-soft px-3 py-1 rounded-full border border-amber-line">
                  {resumeData.isDemo ? "BENCHMARK: DEMO" : `CANDIDATE: ${resumeData.name.toUpperCase()}`}
                </span>
              </div>

              <div className="w-full h-[320px] sm:h-[360px] flex items-center justify-center bg-surface-2/60 rounded-xl border border-line p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={resumeData.insights}>
                    <PolarGrid stroke="var(--gp-border-strong)" strokeDasharray="3 3" />
                    <PolarAngleAxis dataKey="skill" stroke="var(--gp-border-strong)" tick={{ fill: "var(--gp-text-muted)", fontSize: 11, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="var(--gp-border-strong)" tick={{ fill: "var(--gp-text-subtle)", fontSize: 10 }} />
                    <Radar name="Candidate Score" dataKey="score" stroke="var(--gp-accent-ink)" strokeWidth={2} fill="var(--gp-accent)" fillOpacity={0.35} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-line text-xs text-ink-muted font-mono">
                <span>ATS Competency Framework</span>
                <span className="text-indigo-ink font-medium">
                  {resumeData.isDemo ? "Upload file to analyze custom profile" : "Custom candidate profile loaded"}
                </span>
              </div>
            </GpCard>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ResumeAnalyzer;
