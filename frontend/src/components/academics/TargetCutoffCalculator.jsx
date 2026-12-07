import React, { useState, useEffect, useRef } from "react";
import {
  Calculator,
  Target,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  GraduationCap,
} from "lucide-react";
import GpCard from "@/components/gp/GpCard";
import GpBadge from "@/components/gp/GpBadge";

export default function TargetCutoffCalculator({
  currentCgpa = 8.0,
  completedSemesters = 5,
  totalSemesters = 8,
  targetCgpa = 8.5,
  onTargetChange,
}) {
  const [currCgpa, setCurrCgpa] = useState(currentCgpa ?? 8.0);
  const [completed, setCompleted] = useState(completedSemesters ?? 5);
  const [total, setTotal] = useState(totalSemesters ?? 8);
  const [target, setTarget] = useState(targetCgpa ?? 8.5);
  const [analysis, setAnalysis] = useState(null);
  const onTargetChangeRef = useRef(onTargetChange);
  onTargetChangeRef.current = onTargetChange;

  useEffect(() => {
    setCurrCgpa(currentCgpa ?? 8.0);
    setCompleted(completedSemesters ?? 5);
    setTotal(totalSemesters ?? 8);
    setTarget(targetCgpa ?? 8.5);
  }, [currentCgpa, completedSemesters, totalSemesters, targetCgpa]);

  useEffect(() => {
    const currNum = currCgpa === "" || isNaN(Number(currCgpa)) ? 0 : Number(currCgpa);
    const targetNum = target === "" || isNaN(Number(target)) ? 0 : Number(target);
    const totalNum = total === "" || isNaN(Number(total)) ? 8 : Math.max(1, Number(total));
    const completedNum = completed === "" || isNaN(Number(completed)) ? 0 : Math.max(0, Math.min(Number(completed), totalNum));
    const remaining = Math.max(0, totalNum - completedNum);

    if (remaining <= 0) {
      const isAchieved = currNum >= targetNum;
      setAnalysis({
        achievable: isAchieved,
        requiredSgpaPerSem: 0,
        remainingSemesters: 0,
        maxPossibleCgpa: currNum,
        difficultyLevel: isAchieved ? "Already Achieved" : "No Semesters Remaining",
        statusMessage:
          isAchieved
            ? "Target already satisfied based on current transcript."
            : "No remaining semesters to adjust cumulative CGPA.",
      });
      return;
    }

    const required = Number(((targetNum * totalNum - currNum * completedNum) / remaining).toFixed(2));
    const maxPossible = Number(((currNum * completedNum + 10.0 * remaining) / totalNum).toFixed(2));
    const isAchievable = required <= 10.0;

    let difficulty = "Moderate";
    let message = "Maintain consistent grades across remaining semesters.";

    if (!isAchievable) {
      difficulty = "Impossible";
      message = `Target ${targetNum} is mathematically impossible. Maximum reachable CGPA with straight 10.0s is ${maxPossible}.`;
    } else if (required > 9.2) {
      difficulty = "Extreme (9.2+ SGPA Needed)";
      message = `Requires near-perfect academic performance (average ${required} SGPA) across all ${remaining} remaining semesters.`;
    } else if (required > 8.5) {
      difficulty = "Challenging (8.5 - 9.2 SGPA)";
      message = `Target is attainable with dedicated semester effort (average ${required} SGPA).`;
    } else if (required > 7.5) {
      difficulty = "Moderate (7.5 - 8.5 SGPA)";
      message = `Comfortably within reach: maintain average ${required} SGPA.`;
    } else {
      difficulty = "Comfortable (<7.5 SGPA)";
      message = `Easily attainable: maintain ${required} SGPA across remaining semesters.`;
    }

    setAnalysis({
      achievable: isAchievable,
      requiredSgpaPerSem: isAchievable ? Math.max(0, required) : null,
      remainingSemesters: remaining,
      maxPossibleCgpa: maxPossible,
      difficultyLevel: difficulty,
      statusMessage: message,
    });

    if (onTargetChangeRef.current) {
      onTargetChangeRef.current(targetNum);
    }
  }, [currCgpa, completed, total, target]);

  return (
    <GpCard
      theme="surface"
      shadow="default"
      className="p-6 md:p-8 space-y-6"
    >
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <GpBadge theme="amber" size="sm">
                Target CGPA Engine
              </GpBadge>
            </div>
            <h3 className="text-lg sm:text-xl font-heading font-bold text-ink tracking-tight mt-1">
              Placement Target CGPA Cutoff Calculator
            </h3>
            <p className="text-xs text-ink-muted font-sans mt-0.5">
              Calculate exact SGPA requirements in upcoming semesters to clear tier-1 company cutoffs
            </p>
          </div>
        </div>
      </div>

      {/* ── 3 Input Parameter Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Current CGPA */}
        <div className="p-5 rounded-xl border border-line bg-surface-2 space-y-2">
          <label className="text-[11px] text-ink-muted font-mono font-semibold uppercase tracking-wider block">
            Current Cumulative CGPA
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="10"
            value={currCgpa}
            onChange={(e) => {
              const val = e.target.value;
              setCurrCgpa(val === "" ? "" : parseFloat(val) || 0);
            }}
            className="w-full bg-surface text-ink text-2xl sm:text-3xl font-mono font-bold rounded-lg px-4 py-2 border border-line-strong focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 focus:outline-none transition-all"
          />
          <span className="text-[11px] text-ink-subtle font-mono block pt-1">
            Across {completed === "" ? 0 : completed} completed semesters
          </span>
        </div>

        {/* Semesters Completed */}
        <div className="p-5 rounded-xl border border-line bg-surface-2 space-y-2">
          <label className="text-[11px] text-ink-muted font-mono font-semibold uppercase tracking-wider block">
            Semesters Completed
          </label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="0"
              max={total}
              value={completed}
              onChange={(e) => {
                const val = e.target.value;
                setCompleted(val === "" ? "" : Math.max(0, parseInt(val, 10) || 0));
              }}
              className="w-full bg-surface text-ink text-2xl sm:text-3xl font-mono font-bold rounded-lg px-4 py-2 border border-line-strong focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 focus:outline-none transition-all"
            />
            <span className="text-ink-muted text-xl font-mono font-semibold">/ {total}</span>
          </div>
          <span className="text-[11px] text-ink-subtle font-mono block pt-1">
            {Math.max(0, (Number(total) || 8) - (completed === "" ? 0 : Number(completed)))} semesters remaining
          </span>
        </div>

        {/* Target CGPA */}
        <div className="p-5 rounded-xl border border-indigo-line bg-indigo-soft/40 space-y-2">
          <label className="text-[11px] text-indigo-ink font-mono font-semibold uppercase tracking-wider block">
            Target CGPA Goal
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="10"
            value={target}
            onChange={(e) => {
              const val = e.target.value;
              setTarget(val === "" ? "" : parseFloat(val) || 0);
            }}
            className="w-full bg-surface text-ink text-2xl sm:text-3xl font-mono font-bold rounded-lg px-4 py-2 border border-line-strong focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 focus:outline-none transition-all"
          />
          <span className="text-[11px] text-ink-subtle font-mono block pt-1">
            Desired final degree aggregate
          </span>
        </div>
      </div>

      {/* ── Result Bento Card ── */}
      {analysis && (
        <div
          className={`p-6 rounded-xl border transition-all ${
            analysis.achievable
              ? "bg-emerald-soft border-emerald-line text-ink"
              : "bg-coral-soft border-coral-line text-ink"
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 bg-surface ${
                  analysis.achievable
                    ? "border-emerald-line text-emerald-ink"
                    : "border-coral-line text-coral-ink"
                }`}
              >
                {analysis.achievable ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <ShieldAlert className="w-5 h-5" />
                )}
              </div>

              <div>
                <div className="text-[11px] text-ink-muted font-mono font-semibold uppercase tracking-wider">
                  {analysis.achievable
                    ? `Required Average SGPA (Next ${analysis.remainingSemesters} Semesters)`
                    : "Target Attainability Matrix"}
                </div>
                <div className="text-2xl sm:text-3xl font-heading font-bold text-ink mt-1 flex flex-wrap items-center gap-3">
                  {analysis.achievable ? (
                    <>
                      <span className="font-mono">{analysis.requiredSgpaPerSem} SGPA</span>
                      <GpBadge
                        theme={
                          analysis.difficultyLevel.startsWith("Comfortable")
                            ? "emerald"
                            : analysis.difficultyLevel.startsWith("Moderate")
                            ? "amber"
                            : "coral"
                        }
                      >
                        {analysis.difficultyLevel}
                      </GpBadge>
                    </>
                  ) : (
                    <span className="text-coral-ink text-xl sm:text-2xl">
                      Mathematically Impossible
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-left md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-line">
              <div className="text-[11px] text-ink-muted font-mono uppercase font-semibold">
                Max Reachable CGPA
              </div>
              <div className="text-2xl sm:text-3xl font-mono font-bold text-ink mt-0.5">
                {analysis.maxPossibleCgpa}
              </div>
            </div>
          </div>

          <p className="text-xs text-ink-muted font-medium mt-4 border-t border-line pt-3 leading-relaxed font-sans">
            {analysis.statusMessage}
          </p>
        </div>
      )}
    </GpCard>
  );
}
