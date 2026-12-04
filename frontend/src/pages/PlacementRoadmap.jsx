import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Target,
  Building2,
  Calendar,
  Clock,
  TrendingUp,
  CheckCircle2,
  Circle,
  ArrowRight,
  Sparkles,
  Layers,
  Code2,
  FileText,
  BrainCog,
  RefreshCw,
  Sliders,
  X,
  Compass,
  Check,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import GpBadge from "@/components/gp/GpBadge";
import GpButton, { GpArrow } from "@/components/gp/GpButton";
import GpCard from "@/components/gp/GpCard";

const TASK_TYPE_ICONS = {
  dsa: Code2,
  resume: FileText,
  project: Layers,
  academics: Target,
  interview: BrainCog,
  core_cs: Layers,
};

const PHASE_THEMES = [
  { bg: "bg-emerald-soft", border: "border-emerald-line", accentText: "text-emerald-ink", badge: "mint", name: "Foundation" },
  { bg: "bg-amber-soft", border: "border-amber-line", accentText: "text-amber-ink", badge: "yellow", name: "Acceleration" },
  { bg: "bg-indigo-soft", border: "border-indigo-line", accentText: "text-indigo-ink", badge: "light-purple", name: "Mastery" },
  { bg: "bg-blue-soft", border: "border-blue-line", accentText: "text-blue-ink", badge: "blue", name: "Final Sprint" },
];

export default function PlacementRoadmap() {
  const containerRef = useRef(null);
  const [roadmap, setRoadmap] = useState(null);
  const [selectedPhaseIdx, setSelectedPhaseIdx] = useState(0);
  const [selectedWeekIdx, setSelectedWeekIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [timelineWeeks, setTimelineWeeks] = useState(8);
  const [targetCompany, setTargetCompany] = useState("Microsoft");
  const [targetRole, setTargetRole] = useState("Software Development Engineer");

  const fetchRoadmap = async () => {
    try {
      const res = await axios.get(`${NODE_API_URL}/api/roadmap`, {
        withCredentials: true,
      });
      if (res.data) {
        setRoadmap(res.data);
        setTimelineWeeks(res.data.timelineWeeks || 8);
        setTargetCompany(res.data.targetCompany || "Microsoft");
        setTargetRole(res.data.targetRole || "Software Development Engineer");
      }
    } catch (err) {
      console.warn("Could not load roadmap from backend, fallback:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  useGSAP(
    () => {
      if (!loading) {
        gsap.fromTo(
          ".gsap-fade-item",
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.06,
            ease: "power3.out",
          }
        );
      }
    },
    { scope: containerRef, dependencies: [loading, selectedPhaseIdx, selectedWeekIdx] }
  );

  const handleToggleTask = async (taskId) => {
    try {
      const res = await axios.patch(
        `${NODE_API_URL}/api/roadmap/toggle-task`,
        { taskId },
        { withCredentials: true }
      );
      if (res.data?.task) {
        setRoadmap((prev) => {
          const updated = JSON.parse(JSON.stringify(prev));
          for (const p of updated.phases) {
            for (const w of p.weeks) {
              for (const t of w.tasks) {
                if (t.id === taskId) {
                  t.completed = res.data.task.completed;
                }
              }
            }
          }
          updated.overallProgress = res.data.overallProgress;
          return updated;
        });
      }
    } catch (err) {
      console.error("Could not toggle roadmap task:", err);
    }
  };

  const handleRegenerateRoadmap = async () => {
    try {
      const res = await axios.post(
        `${NODE_API_URL}/api/roadmap/generate`,
        {
          targetCompany,
          targetRole,
          timelineWeeks,
        },
        { withCredentials: true }
      );
      if (res.data) {
        setRoadmap(res.data);
        setShowConfigModal(false);
        setSelectedPhaseIdx(0);
        setSelectedWeekIdx(0);
      }
    } catch (err) {
      console.error("Could not regenerate roadmap:", err);
    }
  };

  const phases = roadmap?.phases || [];
  const currentPhase = phases[selectedPhaseIdx] || phases[0];
  const weeks = currentPhase?.weeks || [];
  const currentWeek = weeks[selectedWeekIdx] || weeks[0];
  const tasks = currentWeek?.tasks || [];

  return (
    <div ref={containerRef} className="space-y-6 pb-20 text-ink font-sans">
      {/* Editorial Header */}
      <header className="gsap-fade-item flex flex-col md:flex-row md:items-end justify-between gap-6 pb-5 border-b border-line">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex items-center gap-2 flex-wrap">
            <GpBadge theme="light-purple">
              <Compass className="w-3.5 h-3.5 mr-1" />
              Preparation Trajectory
            </GpBadge>
            <GpBadge theme="mint">
              {roadmap?.timelineWeeks || 8} Weeks Plan
            </GpBadge>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold tracking-tight text-ink">
            Placement Roadmap
          </h1>

          <p className="text-xs sm:text-sm text-ink-muted max-w-2xl leading-relaxed">
            Multi-phase milestone trajectory calibrated for{" "}
            <span className="font-semibold text-ink underline decoration-indigo-accent decoration-2 underline-offset-4">
              {roadmap?.targetCompany || "Target Company"}
            </span>{" "}
            ({roadmap?.targetRole || "Software Development Engineer"}).
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <GpButton
            onClick={() => setShowConfigModal(true)}
            variant="stacked"
            size="md"
          >
            Adjust Timeline
          </GpButton>
        </div>
      </header>

      {/* Completion Progress Card */}
      <section className="gsap-fade-item rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-[var(--gp-shadow-sm)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted font-mono block mb-1">
              Roadmap Completion Status
            </span>
            <div className="text-3xl sm:text-4xl font-mono font-bold text-ink tracking-tight">
              {roadmap?.overallProgress !== undefined && roadmap?.overallProgress !== null
                ? `${roadmap.overallProgress}%`
                : "0%"}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs font-semibold">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-line bg-emerald-soft text-emerald-ink">
              <Calendar className="w-3.5 h-3.5" />
              <span>Timeline: {roadmap?.timelineWeeks || 8} Weeks</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-line bg-indigo-soft text-indigo-ink">
              <Building2 className="w-3.5 h-3.5" />
              <span>{roadmap?.targetCompany || "Microsoft"}</span>
            </div>
          </div>
        </div>

        <div className="w-full bg-surface-2 rounded-full h-2.5 overflow-hidden border border-line">
          <div
            className="bg-indigo-accent h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, roadmap?.overallProgress || 0))}%` }}
          />
        </div>
      </section>

      {/* Phase Selector Grid */}
      <section className="gsap-fade-item space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading font-bold text-lg text-ink">
            Phase Progression
          </h2>
          <span className="text-xs font-semibold font-mono text-ink-muted uppercase">
            {phases.length} Major Milestones
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {phases.map((p, idx) => {
            const theme = PHASE_THEMES[idx % PHASE_THEMES.length];
            const isSelected = selectedPhaseIdx === idx;

            return (
              <button
                key={p.phaseNumber}
                type="button"
                onClick={() => {
                  setSelectedPhaseIdx(idx);
                  setSelectedWeekIdx(0);
                }}
                className={`p-5 rounded-2xl border text-left transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? `${theme.bg} ${theme.border} shadow-[var(--gp-shadow-md)]`
                    : "bg-surface border-line hover:bg-surface-hover hover:border-line-strong shadow-[var(--gp-shadow-sm)]"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[11px] font-mono font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      isSelected
                        ? `bg-surface/80 ${theme.border} ${theme.accentText}`
                        : "border-line bg-surface-2 text-ink-muted"
                    }`}
                  >
                    Phase 0{p.phaseNumber}
                  </span>
                  <span className="text-xs font-mono font-medium text-ink-muted">
                    {p.durationWeeks} Weeks
                  </span>
                </div>

                <h3 className="font-heading font-bold text-base text-ink mt-1 line-clamp-1">
                  {p.title}
                </h3>

                <p className="text-xs text-ink-muted mt-1.5 line-clamp-2 leading-relaxed font-sans">
                  {p.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Current Week Subtabs */}
      {weeks.length > 0 && (
        <div className="gsap-fade-item flex items-center gap-2 overflow-x-auto pb-2 font-mono text-xs pt-1">
          {weeks.map((w, idx) => {
            const isSelected = selectedWeekIdx === idx;
            return (
              <button
                key={w.weekNumber}
                type="button"
                onClick={() => setSelectedWeekIdx(idx)}
                className={`px-4 py-2 rounded-xl font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-cta text-cta-fg border-transparent shadow-[var(--gp-shadow-sm)]"
                    : "bg-surface text-ink-muted border-line hover:bg-surface-hover hover:text-ink hover:border-line-strong"
                }`}
              >
                Week {w.weekNumber}: {w.title}
              </button>
            );
          })}
        </div>
      )}

      {/* Tasks & Milestones List */}
      <section className="gsap-fade-item rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-[var(--gp-shadow-sm)] space-y-5">
        <div className="border-b border-line pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-mono font-semibold uppercase px-2.5 py-0.5 rounded-full bg-indigo-soft border border-indigo-line text-indigo-ink">
                Weekly Sprint
              </span>
              <h3 className="text-lg sm:text-xl font-heading font-bold text-ink">
                Week {currentWeek?.weekNumber}: {currentWeek?.title}
              </h3>
            </div>
            <p className="text-xs text-ink-muted mt-1.5">{currentWeek?.objective}</p>
          </div>

          <div className="text-xs font-mono font-semibold text-ink bg-surface-2 px-3 py-1.5 rounded-xl border border-line self-start sm:self-auto">
            {tasks.filter((t) => t.completed).length} / {tasks.length} Completed
          </div>
        </div>

        <div className="space-y-3">
          {tasks.map((task) => {
            const IconComp = TASK_TYPE_ICONS[task.type] || Target;

            return (
              <div
                key={task.id}
                className={`p-4 sm:p-5 rounded-xl border transition-all duration-150 ${
                  task.completed
                    ? "bg-emerald-soft/45 border-emerald-line"
                    : "bg-surface-2/60 hover:bg-surface-hover border-line hover:border-line-strong"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task.id)}
                    className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      task.completed
                        ? "bg-emerald-accent border-emerald-accent text-white"
                        : "bg-surface border-line-strong hover:border-indigo-accent"
                    }`}
                  >
                    {task.completed ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : null}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold uppercase px-2 py-0.5 rounded-md bg-surface border border-line text-ink-muted">
                        <IconComp className="w-3 h-3 text-indigo-ink" />
                        <span>{task.type}</span>
                      </span>

                      <div className="flex items-center gap-1 text-xs text-ink-muted font-mono">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{task.estimatedMinutes} mins</span>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-amber-ink font-mono font-semibold bg-amber-soft px-2.5 py-0.5 rounded-full border border-amber-line ml-auto">
                        <TrendingUp className="w-3 h-3" />
                        <span>+{task.impactScore}% Impact</span>
                      </div>
                    </div>

                    <h4
                      className={`text-sm sm:text-base font-semibold font-heading ${
                        task.completed ? "text-ink-subtle line-through" : "text-ink"
                      }`}
                    >
                      {task.title}
                    </h4>

                    <p className="text-xs text-ink-muted mt-1 leading-relaxed font-sans">
                      {task.description}
                    </p>

                    <div className="mt-3.5 pt-2.5 border-t border-line flex items-center justify-between">
                      <Link
                        to={task.actionUrl || "/app/coding"}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold font-mono text-indigo-ink hover:underline"
                      >
                        <span>Execute Milestone</span>
                        <GpArrow className="w-3.5 h-3.5" />
                      </Link>

                      {task.completed && (
                        <span className="text-[11px] font-mono font-semibold text-emerald-ink flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal: Customize Timeline */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-sm p-4">
          <div className="bg-surface border border-line-strong rounded-2xl p-6 sm:p-7 max-w-md w-full shadow-[var(--gp-shadow-lg)] space-y-5 relative">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-ink" />
                <h3 className="text-base sm:text-lg font-heading font-bold text-ink">
                  Adjust Timeline
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="w-8 h-8 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover flex items-center justify-center text-ink-muted hover:text-ink transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted font-mono block mb-1.5">
                  Target Company
                </label>
                <input
                  type="text"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  className="w-full bg-surface-2 text-ink text-xs font-mono font-medium rounded-xl px-4 py-2.5 border border-line focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 focus:bg-surface transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted font-mono block mb-1.5">
                  Target Role
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-surface-2 text-ink text-xs font-mono font-medium rounded-xl px-4 py-2.5 border border-line focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 focus:bg-surface transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted font-mono block mb-1.5">
                  Sprint Timeline Duration
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[4, 8, 12].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setTimelineWeeks(w)}
                      className={`py-2.5 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
                        timelineWeeks === w
                          ? "bg-indigo-soft text-indigo-ink border-indigo-line"
                          : "bg-surface-2 text-ink-muted border-line hover:bg-surface-hover hover:text-ink"
                      }`}
                    >
                      {w} Weeks
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-2 hover:bg-surface-hover border border-line text-xs font-semibold text-ink transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <GpButton
                onClick={handleRegenerateRoadmap}
                variant="stacked"
                size="md"
              >
                Recalibrate
              </GpButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
