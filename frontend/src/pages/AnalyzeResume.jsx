import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  FileText,
  UploadCloud,
  Sparkles,
  Zap,
  AlertTriangle,
  History,
  Edit3,
  RefreshCw,
  Award,
} from "lucide-react";
import { PY_API_URL, NODE_API_URL } from "@/config/api";
import GpBadge from "@/components/gp/GpBadge";
import ResumeActionCenter from "@/components/resume/ResumeActionCenter";
import ResumeReportOverview from "@/components/resume/ResumeReportOverview";
import ResumeVersionHistory from "@/components/resume/ResumeVersionHistory";
import ResumeBuilderEditor, { DEFAULT_BUILDER_DATA } from "@/components/resume/ResumeBuilderEditor";

const getUserStorageKey = (userId) => {
  return userId ? `getplaced_resume_versions_${userId}` : "getplaced_resume_versions_anon";
};

export default function AnalyzeResume() {
  const containerRef = useRef(null);
  const [searchParams] = useSearchParams();
  const targetRoleFromUrl = searchParams.get("targetRole") || searchParams.get("target_role") || "";
  const companyFromUrl = searchParams.get("company") || "";
  const jdFromUrl = searchParams.get("jd") || searchParams.get("jobDescription") || "";

  const [activeTab, setActiveTab] = useState("actions"); // 'actions' | 'overview' | 'builder' | 'history'

  // Input state
  const [file, setFile] = useState(null);
  const [rawText, setRawText] = useState("");
  const [inputMode, setInputMode] = useState("pdf"); // 'pdf' | 'text'
  const [jobDescription, setJobDescription] = useState(jdFromUrl || "");
  const [targetRole, setTargetRole] = useState(targetRoleFromUrl || "Software Engineer");
  const [showJdInput, setShowJdInput] = useState(Boolean(jdFromUrl || companyFromUrl));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Evaluation & Actions State
  const [evaluation, setEvaluation] = useState(null);
  const [previousEvaluation, setPreviousEvaluation] = useState(null);
  const [actions, setActions] = useState([]);
  const [builderData, setBuilderData] = useState(DEFAULT_BUILDER_DATA);

  // Version History State
  const [versions, setVersions] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isProfileLinked, setIsProfileLinked] = useState(false);

  const recordVersionSnapshot = (evalData, resumeTextVal, filename = "resume.pdf", activeUserId = null) => {
    if (!evalData || (evalData.ats_score === undefined && evalData.atsScore === undefined)) return;
    const ats = evalData.ats_score ?? evalData.atsScore ?? 0;
    const tier = evalData.score_tier || evalData.scoreTier || evalData.tier || "Competitive (Tier 2)";
    const catScores = evalData.category_scores || evalData.categoryScores || {};

    const newVersion = {
      id: `ver-${Date.now()}`,
      name: filename || "resume.pdf",
      filename: filename || "resume.pdf",
      timestamp: new Date().toISOString(),
      targetRole: targetRole || "Software Engineer",
      atsScore: ats,
      ats_score: ats,
      scoreTier: tier,
      tier: tier,
      categoryScores: catScores,
      category_scores: catScores,
      matchedKeywords: (evalData.matched_keywords || evalData.matchedKeywords || []).map((k) => (typeof k === "string" ? k : k.keyword || "")),
      missingKeywords: (evalData.missing_keywords || evalData.missingKeywords || []).map((k) => (typeof k === "string" ? k : k.keyword || "")),
      summaryCritique: evalData.summary_critique || evalData.summaryCritique || "",
      fullEvaluation: {
        ...evalData,
        ats_score: ats,
        atsScore: ats,
        score_tier: tier,
        scoreTier: tier,
        category_scores: catScores,
        categoryScores: catScores,
      },
      resumeText: resumeTextVal || rawText,
    };

    setVersions((prev) => {
      const updated = [newVersion, ...prev.filter((v) => v.id !== newVersion.id)].slice(0, 25);
      const targetUid = activeUserId || currentUserId;
      const userKey = getUserStorageKey(targetUid);
      try {
        localStorage.setItem(userKey, JSON.stringify(updated));
        localStorage.setItem("getplaced_resume_versions_anon", JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  useEffect(() => {
    const initResumeIntelligence = async () => {
      let resolvedUserId = null;
      try {
        const rawUser = localStorage.getItem("getplaced_user");
        if (rawUser) {
          resolvedUserId = JSON.parse(rawUser)?._id;
        }
      } catch {
        // ignore storage errors
      }

      try {
        const [profileRes, coachRes] = await Promise.allSettled([
          axios.get(`${NODE_API_URL}/api/users/profile`, { withCredentials: true }),
          axios.get(`${NODE_API_URL}/api/coach/session`, { withCredentials: true }),
        ]);

        const profileData = profileRes.status === "fulfilled" ? profileRes.value?.data : null;
        const coachData = coachRes.status === "fulfilled" ? coachRes.value?.data : null;

        if (profileData?._id) {
          resolvedUserId = profileData._id;
        }
        if (resolvedUserId) {
          setCurrentUserId(resolvedUserId);
        }

        // Load per-user versions from database profile, fallback to user-scoped local storage
        let userVersions = [];
        if (profileData?.resumeVersions && Array.isArray(profileData.resumeVersions) && profileData.resumeVersions.length > 0) {
          userVersions = profileData.resumeVersions;
        } else {
          try {
            const userKey = getUserStorageKey(resolvedUserId);
            const saved = localStorage.getItem(userKey);
            if (saved) {
              const parsed = JSON.parse(saved);
              if (Array.isArray(parsed)) {
                userVersions = parsed;
              }
            }
          } catch (e) {
            console.warn("Could not read user resume history:", e);
          }
        }
        setVersions(userVersions);

        const liveAnalysis =
          profileData?.resumeAnalysis ||
          coachData?.connectedProfiles?.resume?.analysis ||
          coachData?.extractedProfile?.resumeAnalysis;
        const liveText = profileData?.resumeText || coachData?.extractedProfile?.resumeText;
        const userTargetRole = profileData?.targetJobRole || coachData?.extractedProfile?.targetJobRole;

        if (userTargetRole) {
          setTargetRole(userTargetRole);
        }

        if (liveAnalysis && (liveAnalysis.ats_score !== undefined || liveAnalysis.atsScore !== undefined)) {
          setEvaluation(liveAnalysis);
          setActions(liveAnalysis.structured_actions || []);
          if (liveText) setRawText(liveText);
          setIsProfileLinked(true);
        } else {
          setEvaluation(null);
          setActions([]);
          setRawText(liveText || "");
          setIsProfileLinked(false);
        }
      } catch (err) {
        console.warn("Could not sync profile resume:", err);
      }
    };

    initResumeIntelligence();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError("");
    }
  };

  const handleAnalyze = async () => {
    if (!file && !rawText.trim()) {
      setError("Please provide a PDF resume or enter plaintext content to analyze.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let evalData = null;
      let extractedResumeText = rawText;

      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("job_description", jobDescription);
        formData.append("target_role", targetRole);

        const res = await axios.post(`${PY_API_URL}/api/resume/analyze-upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        evalData = res.data.evaluation;
        if (res.data.extracted_text) {
          extractedResumeText = res.data.extracted_text;
          setRawText(res.data.extracted_text);
        }
      } else {
        const res = await axios.post(`${PY_API_URL}/api/resume/analyze-text`, {
          resume_text: rawText,
          job_description: jobDescription,
          target_role: targetRole,
        });
        evalData = res.data.evaluation;
      }

      setPreviousEvaluation(evaluation);
      setEvaluation(evalData);
      const actionItems = evalData.structured_actions || [];
      setActions(actionItems);
      setActiveTab("actions");

      // Record snapshot to history
      recordVersionSnapshot(evalData, extractedResumeText, file ? file.name : "resume.pdf");

      // Save to history & backend profile
      try {
        await axios.post(
          `${NODE_API_URL}/api/coach/save-resume-analysis`,
          {
            resumeScore: evalData.ats_score,
            resumeText: extractedResumeText,
            resumeAnalysis: evalData,
            filename: file ? file.name : "resume.pdf",
          },
          { withCredentials: true }
        );
      } catch (saveErr) {
        console.warn("Could not persist analysis to user profile:", saveErr);
      }
    } catch (err) {
      console.error("Resume analysis error:", err);
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Could not analyze resume. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluationUpdated = (newEval, updatedResumeText) => {
    setPreviousEvaluation(evaluation);
    if (newEval) {
      setEvaluation(newEval);
      if (newEval.structured_actions) {
        setActions(newEval.structured_actions);
      }
      if (newEval.ats_score !== undefined) {
        recordVersionSnapshot(newEval, updatedResumeText || rawText, "action_optimized_resume.txt");
      }
    }
    if (updatedResumeText) {
      setRawText(updatedResumeText);
    }
  };

  const handleEvaluateATSFromBuilder = async (compiledText) => {
    if (!compiledText?.trim()) return;
    setRawText(compiledText);
    setInputMode("text");
    setLoading(true);
    setError("");

    try {
      const res = await axios.post(`${PY_API_URL}/api/resume/analyze-text`, {
        resume_text: compiledText,
        job_description: jobDescription,
        target_role: targetRole,
      });
      const evalData = res.data.evaluation;
      setPreviousEvaluation(evaluation);
      setEvaluation(evalData);
      const actionItems = evalData.structured_actions || [];
      setActions(actionItems);
      setActiveTab("overview");

      recordVersionSnapshot(evalData, compiledText, "builder_resume.txt");

      try {
        await axios.post(
          `${NODE_API_URL}/api/coach/save-resume-analysis`,
          {
            resumeScore: evalData.ats_score,
            resumeText: compiledText,
            resumeAnalysis: evalData,
            filename: "builder_resume.txt",
          },
          { withCredentials: true }
        );
      } catch (saveErr) {
        console.warn("Could not persist builder analysis to profile:", saveErr);
      }
    } catch (err) {
      console.error("Builder ATS evaluation error:", err);
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Could not evaluate resume ATS. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="space-y-6 pb-20 text-ink">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink tracking-tight flex items-center gap-2.5 flex-wrap">
            <FileText className="w-6 h-6 text-indigo-ink" />
            <span>AI Resume ATS Optimizer</span>
            {isProfileLinked && (
              <GpBadge theme="emerald" size="sm" dot>
                Profile Linked
              </GpBadge>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Audit your resume against applicant tracking systems, identify missing keywords, and apply 1-click XYZ impact rewrites.
          </p>
        </div>

        {evaluation && (
          <div className="flex items-center gap-2 self-start sm:self-center">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface border border-line shadow-[var(--gp-shadow-sm)]">
              <span className="text-xs text-ink-muted">Current ATS:</span>
              <span className="text-sm font-mono font-bold text-ink">
                {evaluation.ats_score} / 100
              </span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-coral-soft border border-coral-line text-coral-ink text-xs font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Guided 3-Step Upload & Configuration Workflow */}
      <div className="bg-surface border border-line rounded-2xl p-5 shadow-[var(--gp-shadow-sm)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
            Resume Analysis Setup
          </span>

          <div className="inline-flex items-center p-0.5 bg-surface-2 border border-line rounded-lg text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setInputMode("pdf")}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                inputMode === "pdf" ? "bg-surface text-ink shadow-[var(--gp-shadow-sm)] font-semibold" : "text-ink-muted hover:text-ink"
              }`}
            >
              Upload PDF
            </button>
            <button
              type="button"
              onClick={() => setInputMode("text")}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                inputMode === "text" ? "bg-surface text-ink shadow-[var(--gp-shadow-sm)] font-semibold" : "text-ink-muted hover:text-ink"
              }`}
            >
              Paste Text
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1: File / Text */}
          <div className="md:col-span-2 space-y-2">
            {inputMode === "pdf" ? (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-line-strong hover:border-indigo-accent rounded-xl p-6 bg-surface-2/60 hover:bg-indigo-soft/40 transition-all cursor-pointer text-center group">
                <UploadCloud className="w-8 h-8 text-ink-muted group-hover:text-indigo-ink transition-colors mb-2" />
                <span className="text-xs font-semibold text-ink">
                  {file ? file.name : "Choose PDF resume or drag & drop"}
                </span>
                <span className="text-[11px] text-ink-muted mt-0.5">
                  Standard 1-2 page PDF format supported
                </span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste your plaintext resume here..."
                rows={4}
                className="w-full bg-surface-2 border border-line rounded-xl p-3 text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-all"
              />
            )}
          </div>

          {/* Step 2: Role & JD */}
          <div className="space-y-3 flex flex-col justify-between">
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. SDE, Frontend, Data Scientist"
                className="w-full bg-surface-2 border border-line rounded-lg px-3 py-1.5 text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-all"
              />
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowJdInput(!showJdInput)}
                className="text-[11px] text-indigo-ink hover:underline font-medium flex items-center gap-1 cursor-pointer"
              >
                <span>{showJdInput ? "- Hide Job Description" : "+ Add Job Description"}</span>
              </button>
              {showJdInput && (
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste target job spec..."
                  rows={2}
                  className="w-full mt-1 bg-surface-2 border border-line rounded-lg p-2 text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-all"
                />
              )}
            </div>

            {/* Step 3: Action Button */}
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-all shadow-[var(--gp-shadow-sm)] cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Auditing Resume...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Run ATS Audit</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Analysis Workspace & Sub-Tabs */}
      {evaluation && (
        <div className="space-y-4">
          {/* Sub-Tab Navigation */}
          <div className="inline-flex flex-wrap items-center p-1 bg-surface border border-line rounded-xl shadow-[var(--gp-shadow-sm)] text-xs font-medium gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("actions")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === "actions"
                  ? "bg-cta text-cta-fg shadow-[var(--gp-shadow-sm)] font-semibold"
                  : "text-ink-muted hover:text-ink hover:bg-surface-2"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>
                Action Center{actions && actions.length > 0 ? ` (${actions.filter((a) => a.status === "pending" || a.status === "OPEN").length})` : ""}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === "overview"
                  ? "bg-cta text-cta-fg shadow-[var(--gp-shadow-sm)] font-semibold"
                  : "text-ink-muted hover:text-ink hover:bg-surface-2"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>ATS Breakdown</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("builder")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === "builder"
                  ? "bg-cta text-cta-fg shadow-[var(--gp-shadow-sm)] font-semibold"
                  : "text-ink-muted hover:text-ink hover:bg-surface-2"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Interactive Editor</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === "history"
                  ? "bg-cta text-cta-fg shadow-[var(--gp-shadow-sm)] font-semibold"
                  : "text-ink-muted hover:text-ink hover:bg-surface-2"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Version History</span>
            </button>
          </div>

          {/* Tab 1: Action Center */}
          {activeTab === "actions" && (
            <ResumeActionCenter
              actions={actions}
              onUpdateActions={setActions}
              rawResumeText={rawText}
              targetRole={targetRole}
              jobDescription={jobDescription}
              currentEvaluation={evaluation}
              onEvaluationUpdated={handleEvaluationUpdated}
              onRevertEvaluation={() => {
                if (previousEvaluation) {
                  setEvaluation(previousEvaluation);
                  if (previousEvaluation?.structured_actions) {
                    setActions(previousEvaluation.structured_actions);
                  }
                }
              }}
              previousEvaluation={previousEvaluation}
            />
          )}

          {/* Tab 2: Overview Report */}
          {activeTab === "overview" && (
            <ResumeReportOverview
              evaluation={evaluation}
              targetRole={targetRole}
              jobDescription={jobDescription}
              onNavigateToActionCenter={() => setActiveTab("actions")}
            />
          )}

          {/* Tab 3: Interactive Editor */}
          {activeTab === "builder" && (
            <ResumeBuilderEditor
              builderData={builderData}
              setBuilderData={setBuilderData}
              onEvaluateATS={handleEvaluateATSFromBuilder}
              targetRole={targetRole}
              jobDescription={jobDescription}
            />
          )}

          {/* Tab 4: Version History */}
          {activeTab === "history" && (
            <ResumeVersionHistory
              versions={versions}
              currentEvaluation={evaluation}
              onSelectVersion={(ver) => {
                const targetEval = ver?.fullEvaluation || ver;
                if (targetEval) {
                  const normalizedEval = {
                    ...targetEval,
                    ats_score: targetEval.ats_score ?? targetEval.atsScore ?? ver.atsScore ?? 0,
                    atsScore: targetEval.ats_score ?? targetEval.atsScore ?? ver.atsScore ?? 0,
                  };
                  setEvaluation(normalizedEval);
                  if (targetEval.structured_actions) setActions(targetEval.structured_actions);
                  if (ver?.resumeText) setRawText(ver.resumeText);
                  setActiveTab("overview");
                }
              }}
              onRevertVersion={(ver) => {
                const targetEval = ver?.fullEvaluation || ver;
                if (targetEval) {
                  setPreviousEvaluation(evaluation);
                  const normalizedEval = {
                    ...targetEval,
                    ats_score: targetEval.ats_score ?? targetEval.atsScore ?? ver.atsScore ?? 0,
                    atsScore: targetEval.ats_score ?? targetEval.atsScore ?? ver.atsScore ?? 0,
                  };
                  setEvaluation(normalizedEval);
                  if (targetEval.structured_actions) setActions(targetEval.structured_actions);
                  if (ver?.resumeText) setRawText(ver.resumeText);
                  setActiveTab("overview");
                  recordVersionSnapshot(normalizedEval, ver?.resumeText || rawText, `restored_${ver.name || "snapshot.pdf"}`);
                }
              }}
              onRestoreVersion={(ver) => {
                const targetEval = ver?.fullEvaluation || ver;
                if (targetEval) {
                  setPreviousEvaluation(evaluation);
                  const normalizedEval = {
                    ...targetEval,
                    ats_score: targetEval.ats_score ?? targetEval.atsScore ?? ver.atsScore ?? 0,
                    atsScore: targetEval.ats_score ?? targetEval.atsScore ?? ver.atsScore ?? 0,
                  };
                  setEvaluation(normalizedEval);
                  if (targetEval.structured_actions) setActions(targetEval.structured_actions);
                  if (ver?.resumeText) setRawText(ver.resumeText);
                  setActiveTab("overview");
                  recordVersionSnapshot(normalizedEval, ver?.resumeText || rawText, `restored_${ver.name || "snapshot.pdf"}`);
                }
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
