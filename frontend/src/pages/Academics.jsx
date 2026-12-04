import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  GraduationCap,
  Building2,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Save,
  Plus,
  ArrowRight,
  Calculator,
  ShieldCheck,
  Award,
  BookOpen,
  Layers,
  Sparkles,
  Database,
  ExternalLink,
  Target,
  FileSpreadsheet,
  Flame,
  Check,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import GpBadge from "@/components/gp/GpBadge";
import TargetCutoffCalculator from "@/components/academics/TargetCutoffCalculator";
import CompanyEligibilityFilter from "@/components/academics/CompanyEligibilityFilter";

const DEFAULT_SEMESTERS = [
  { semesterNumber: 1, sgpa: null, credits: 20, isCompleted: false },
  { semesterNumber: 2, sgpa: null, credits: 20, isCompleted: false },
  { semesterNumber: 3, sgpa: null, credits: 20, isCompleted: false },
  { semesterNumber: 4, sgpa: null, credits: 20, isCompleted: false },
  { semesterNumber: 5, sgpa: null, credits: 20, isCompleted: false },
  { semesterNumber: 6, sgpa: null, credits: 20, isCompleted: false },
  { semesterNumber: 7, sgpa: null, credits: 20, isCompleted: false },
  { semesterNumber: 8, sgpa: null, credits: 20, isCompleted: false },
];

export default function Academics() {
  const containerRef = useRef(null);
  const [academicData, setAcademicData] = useState(null);
  const [_loading, setLoading] = useState(true);
  const [semesters, setSemesters] = useState(DEFAULT_SEMESTERS);
  const [tenthPct, setTenthPct] = useState(null);
  const [twelfthPct, setTwelfthPct] = useState(null);
  const [activeBacklogs, setActiveBacklogs] = useState(0);
  const [branch, setBranch] = useState("");
  const [targetCgpa, setTargetCgpa] = useState(8.5);
  const [isEditingSemesters, setIsEditingSemesters] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${NODE_API_URL}/api/academics/profile`, {
          withCredentials: true,
        });
        if (res.data?.academic) {
          setAcademicData(res.data.academic);
          const sems =
            res.data.academic.semesters && res.data.academic.semesters.length > 0
              ? res.data.academic.semesters
              : DEFAULT_SEMESTERS;
          setSemesters(sems);
          setTenthPct(res.data.academic.tenthPercentage ?? null);
          setTwelfthPct(res.data.academic.twelfthPercentage ?? null);
          setActiveBacklogs(res.data.academic.activeBacklogs || 0);
          setBranch(res.data.academic.branch || "");
          if (res.data.academic.targetCgpa !== null && res.data.academic.targetCgpa !== undefined) {
            setTargetCgpa(res.data.academic.targetCgpa);
          }
        } else {
          setSemesters(DEFAULT_SEMESTERS);
        }
      } catch (err) {
        console.warn("Could not load academic profile from backend:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSgpaChange = (idx, value) => {
    const baseList = semesters.length > 0 ? semesters : DEFAULT_SEMESTERS;
    const next = baseList.map((s, i) => {
      if (i === idx) {
        const parsed = value === "" ? null : parseFloat(value);
        return {
          ...s,
          semesterNumber: s.semesterNumber || i + 1,
          sgpa: parsed !== null && !isNaN(parsed) ? parsed : null,
          credits: Number(s.credits) || 20,
          isCompleted: parsed !== null && !isNaN(parsed),
        };
      }
      return { ...s, semesterNumber: s.semesterNumber || i + 1, credits: Number(s.credits) || 20 };
    });
    setSemesters(next);
  };

  const handleSaveAcademicChanges = async () => {
    try {
      const currentList = semesters.length > 0 ? semesters : DEFAULT_SEMESTERS;
      const completedSems = currentList.filter(
        (s) => s.isCompleted && s.sgpa !== null && !isNaN(s.sgpa)
      );

      let computedCgpa = null;
      if (completedSems.length > 0) {
        const totalGradedCredits = completedSems.reduce(
          (acc, s) => acc + (Number(s.credits) || 20),
          0
        );
        const totalWeightedPoints = completedSems.reduce(
          (acc, s) => acc + Number(s.sgpa) * (Number(s.credits) || 20),
          0
        );
        computedCgpa =
          totalGradedCredits > 0
            ? Number((totalWeightedPoints / totalGradedCredits).toFixed(2))
            : null;
      }

      const res = await axios.put(
        `${NODE_API_URL}/api/academics/profile`,
        {
          semesters: currentList,
          currentCgpa: computedCgpa,
          targetCgpa: targetCgpa !== null && targetCgpa !== undefined && !isNaN(Number(targetCgpa)) ? Number(targetCgpa) : null,
          tenthPercentage: tenthPct,
          twelfthPercentage: twelfthPct,
          activeBacklogs,
          branch,
        },
        { withCredentials: true }
      );

      if (res.data?.academic) {
        setAcademicData(res.data.academic);
        setSemesters(
          res.data.academic.semesters && res.data.academic.semesters.length > 0
            ? res.data.academic.semesters
            : currentList
        );
        setIsEditingSemesters(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3500);
      }
    } catch (err) {
      console.error("Could not save academic updates:", err);
    }
  };

  const completedSems = semesters.filter(
    (s) => s.isCompleted && s.sgpa !== null && !isNaN(s.sgpa)
  );

  let derivedCgpa = null;
  if (completedSems.length > 0) {
    const totalGradedCredits = completedSems.reduce(
      (acc, s) => acc + (Number(s.credits) || 20),
      0
    );
    const totalWeightedPoints = completedSems.reduce(
      (acc, s) => acc + Number(s.sgpa) * (Number(s.credits) || 20),
      0
    );
    derivedCgpa =
      totalGradedCredits > 0
        ? Number((totalWeightedPoints / totalGradedCredits).toFixed(2))
        : null;
  }

  const currentCgpa = academicData?.currentCgpa ?? derivedCgpa;
  const completedCount = completedSems.length;

  return (
    <div ref={containerRef} className="space-y-6 pb-20">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink tracking-tight flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-indigo-ink" />
            <span>Academic Performance &amp; Cutoffs</span>
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Long-term CGPA tracking, semester SGPA progression, target calculator, and company eligibility cutoffs.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <Link
            to="/app/vtop"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover text-xs font-medium text-ink transition-colors"
          >
            <Database className="w-3.5 h-3.5 text-indigo-ink" />
            <span>VTOP Live Sync</span>
          </Link>

          <button
            onClick={() => {
              if (isEditingSemesters) {
                handleSaveAcademicChanges();
              } else {
                setIsEditingSemesters(true);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-all shadow-[var(--gp-shadow-sm)] cursor-pointer"
          >
            {isEditingSemesters ? <Save className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
            <span>{isEditingSemesters ? "Save Transcript" : "Edit Semesters"}</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 rounded-xl bg-emerald-soft border border-emerald-line text-emerald-ink text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Academic transcript successfully saved and synced!</span>
        </div>
      )}

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-line rounded-xl p-4 sm:p-5 shadow-[var(--gp-shadow-sm)] space-y-1">
          <span className="text-[11px] font-mono font-medium uppercase tracking-wider text-ink-muted">
            Current CGPA
          </span>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-ink">
            {currentCgpa !== null && !isNaN(currentCgpa) ? Number(currentCgpa).toFixed(2) : "—"}
          </div>
          <p className="text-[11px] text-emerald-ink font-medium flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{currentCgpa && currentCgpa >= 8.0 ? "Top Tier-1 Eligible" : currentCgpa ? "Review Cutoffs" : "Grades Unassessed"}</span>
          </p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-4 sm:p-5 shadow-[var(--gp-shadow-sm)] space-y-1">
          <span className="text-[11px] font-mono font-medium uppercase tracking-wider text-ink-muted">
            Target CGPA
          </span>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-indigo-ink">
            {Number(targetCgpa).toFixed(2)}
          </div>
          <p className="text-[11px] text-ink-muted">
            {currentCgpa !== null
              ? `Delta: +${Math.max(0, targetCgpa - currentCgpa).toFixed(2)} needed`
              : "Target Benchmark"}
          </p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-4 sm:p-5 shadow-[var(--gp-shadow-sm)] space-y-1">
          <span className="text-[11px] font-mono font-medium uppercase tracking-wider text-ink-muted">
            Completed Semesters
          </span>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-ink">
            {completedCount} / 8
          </div>
          <p className="text-[11px] text-ink-muted">
            {8 - completedCount} semesters remaining
          </p>
        </div>

        <div className="bg-surface border border-line rounded-xl p-4 sm:p-5 shadow-[var(--gp-shadow-sm)] space-y-1">
          <span className="text-[11px] font-mono font-medium uppercase tracking-wider text-ink-muted">
            Active Backlogs
          </span>
          <div className="text-2xl sm:text-3xl font-mono font-bold text-ink">
            {activeBacklogs}
          </div>
          <p className={`text-[11px] font-medium ${activeBacklogs === 0 ? "text-emerald-ink" : "text-coral-ink"}`}>
            {activeBacklogs === 0 ? "Zero Standing Arrears" : "Review Backlogs"}
          </p>
        </div>
      </div>

      {/* Visual Semester SGPA Progression Chart / Bars */}
      <div className="bg-surface border border-line rounded-2xl p-5 shadow-[var(--gp-shadow-sm)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div>
            <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-ink" />
              <span>Semester SGPA Progression</span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Visual breakdown of academic grades across all 8 semesters.
            </p>
          </div>

          <span className="text-xs font-mono font-semibold text-indigo-ink">
            Avg: {currentCgpa !== null && !isNaN(currentCgpa) ? Number(currentCgpa).toFixed(2) : "—"}
          </span>
        </div>

        {/* Visual Bar Chart */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 pt-2">
          {(semesters.length > 0 ? semesters : DEFAULT_SEMESTERS).map((sem, idx) => {
            const val = sem.sgpa;
            const pct = val ? (val / 10) * 100 : 0;
            const isDone = sem.isCompleted && val !== null;

            return (
              <div
                key={sem.semesterNumber || idx + 1}
                className={`p-3 rounded-xl border flex flex-col justify-between space-y-2.5 transition-all ${
                  isDone
                    ? "bg-surface-2 border-line"
                    : "bg-surface-2/40 border-dashed border-line"
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-ink-muted">Sem {sem.semesterNumber || idx + 1}</span>
                  {isDone && <Check className="w-3 h-3 text-emerald-ink" />}
                </div>

                {isEditingSemesters ? (
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={sem.sgpa ?? ""}
                    onChange={(e) => handleSgpaChange(idx, e.target.value)}
                    placeholder="SGPA"
                    className="w-full bg-surface border border-line-strong rounded-lg px-2 py-1 text-xs font-mono font-semibold text-ink focus:outline-none focus:border-indigo-accent"
                  />
                ) : (
                  <div className="text-base font-bold text-ink font-mono">
                    {val ? Number(val).toFixed(2) : "—"}
                  </div>
                )}

                {/* Vertical Bar representation */}
                <div className="w-full h-1.5 rounded-full bg-surface border border-line overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      val >= 9.0
                        ? "bg-indigo-accent"
                        : val >= 8.0
                        ? "bg-emerald-accent"
                        : "bg-amber-accent"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Target Cutoff Calculator */}
      <TargetCutoffCalculator
        currentCgpa={currentCgpa}
        completedSemesters={completedCount}
        totalSemesters={8}
        targetCgpa={targetCgpa}
        onTargetChange={setTargetCgpa}
      />

      {/* 35+ Company Eligibility Matrix */}
      <CompanyEligibilityFilter
        academicData={academicData}
        currentCgpa={currentCgpa}
        tenthPercentage={tenthPct}
        twelfthPercentage={twelfthPct}
        activeBacklogs={activeBacklogs}
      />
    </div>
  );
}
