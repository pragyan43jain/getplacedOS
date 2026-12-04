import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  TrendingUp,
  Flame,
  Code2,
  Clock,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  Zap,
  ArrowUpRight,
  Shield,
  Plus,
  Activity,
  Award,
  Target,
  X,
  GraduationCap,
  Briefcase,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { NODE_API_URL } from "@/config/api";
import { getProgressTrackerMentorCopy } from "@/utils/dynamicCopy";
import GpButton from "@/components/gp/GpButton";
import GpBadge from "@/components/gp/GpBadge";
import GpCard from "@/components/gp/GpCard";

const DIMENSIONS = [
  { key: "overallScore", label: "Overall Readiness", color: "#6366F1" },
  { key: "dsaScore", label: "DSA Proficiency", color: "#3B82F6" },
  { key: "projectScore", label: "Projects & GitHub", color: "#10B981" },
  { key: "resumeScore", label: "ATS Resume", color: "#F59E0B" },
  { key: "interviewScore", label: "Mock Interviews", color: "#F43F5E" },
];

export default function ProgressTracker() {
  const containerRef = useRef(null);
  const [progressData, setProgressData] = useState(null);
  const [timeRange, setTimeRange] = useState("30d");
  const [activeDimension, setActiveDimension] = useState("overallScore");
  const [loading, setLoading] = useState(true);
  const [showLogModal, setShowLogModal] = useState(false);
  const [activityTitle, setActivityTitle] = useState("");
  const [activityType, setActivityType] = useState("dsa_solved");
  const [activityMinutes, setActivityMinutes] = useState(45);
  const [activityXp, setActivityXp] = useState(25);
  const [loggingInProgress, setLoggingInProgress] = useState(false);

  const fetchProgress = async () => {
    try {
      const res = await axios.get(`${NODE_API_URL}/api/progress/analytics`, {
        withCredentials: true,
      });
      if (res.data) {
        setProgressData(res.data);
      }
    } catch (err) {
      console.warn("Could not load progress data from backend, using defaults:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  useGSAP(
    () => {
      if (!loading && containerRef.current) {
        gsap.fromTo(
          containerRef.current.querySelectorAll(".gsap-fade-item"),
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.07,
            ease: "power3.out",
          }
        );
      }
    },
    { scope: containerRef, dependencies: [loading] }
  );

  const handleLogActivitySubmit = async (e) => {
    e.preventDefault();
    if (!activityTitle.trim()) return;

    setLoggingInProgress(true);
    try {
      const res = await axios.post(
        `${NODE_API_URL}/api/progress/log-activity`,
        {
          type: activityType,
          title: activityTitle,
          xp: Number(activityXp) || 20,
          studyMinutes: Number(activityMinutes) || 30,
        },
        { withCredentials: true }
      );

      if (res.data?.success) {
        setShowLogModal(false);
        setActivityTitle("");
        fetchProgress();
      }
    } catch (err) {
      console.error("Could not log activity:", err);
    } finally {
      setLoggingInProgress(false);
    }
  };

  const filteredSnapshots = useMemo(() => {
    const snapshots = progressData?.snapshots || [];
    if (!snapshots.length) return [];
    if (timeRange === "all") return snapshots;
    const days = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const filtered = snapshots.filter((s) => {
      if (!s.date) return false;
      return new Date(s.date) >= cutoffDate;
    });
    return filtered.length > 0 ? filtered : snapshots.slice(-days);
  }, [progressData?.snapshots, timeRange]);

  const selectedDim = DIMENSIONS.find((d) => d.key === activeDimension) || DIMENSIONS[0];

  const trackerMentor = getProgressTrackerMentorCopy({
    overallScore: progressData?.overallScore,
    velocity: progressData?.weeklyVelocityPct ? `+${progressData.weeklyVelocityPct}%/week` : "+4%/week",
  });

  return (
    <div ref={containerRef} className="space-y-6 pb-20 text-ink font-sans">
      {/* ── Editorial Header ── */}
      <header className="gsap-fade-item flex flex-col md:flex-row md:items-end justify-between gap-6 pb-5 border-b border-line">
        <div className="space-y-2.5 max-w-3xl">
          <GpBadge theme="light-purple">
            <Activity className="w-3.5 h-3.5 mr-1" />
            Velocity & Trajectory Analytics
          </GpBadge>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold tracking-tight text-ink leading-tight">
            {trackerMentor.heading}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted max-w-3xl leading-relaxed">
            {trackerMentor.subtitle} {trackerMentor.velocityInsight}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <GpButton
            variant="stacked"
            size="md"
            icon={false}
            onClick={() => setShowLogModal(true)}
          >
            <span className="flex items-center gap-1.5 font-semibold">
              <Plus className="w-4 h-4" /> Log Practice Sprint
            </span>
          </GpButton>
        </div>
      </header>

      {/* ── Sub-nav Quick Links ── */}
      <nav className="gsap-fade-item flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {[
          { to: "/app/progress", label: "Progress Velocity", icon: TrendingUp, active: true },
          { to: "/app/milestones", label: "Milestones & Badges", icon: Award, active: false },
          { to: "/app/roadmap", label: "Placement Roadmap", icon: Target, active: false },
          { to: "/app/academics", label: "Academics Transcript", icon: GraduationCap, active: false },
          { to: "/app/can-i-apply", label: "Eligibility Checker", icon: Shield, active: false },
        ].map((navItem) => {
          const IconComp = navItem.icon;
          return (
            <Link
              key={navItem.to}
              to={navItem.to}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold font-sans transition-all flex items-center gap-2 border ${
                navItem.active
                  ? "bg-cta text-cta-fg border-transparent shadow-[var(--gp-shadow-sm)]"
                  : "bg-surface text-ink-muted border-line hover:bg-surface-hover hover:text-ink hover:border-line-strong"
              }`}
            >
              <IconComp className="w-3.5 h-3.5" />
              <span>{navItem.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* ── Gapless Bento Metrics Grid ── */}
      <section className="gsap-fade-item grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Weekly Velocity Bento Card */}
        <GpCard
          theme="pale-lime"
          shadow="default"
          hoverEffect={true}
          className="p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-3">
              <span className="uppercase tracking-wider">Readiness Velocity</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-surface border border-line text-ink-muted">
                7-Day Trajectory
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-mono font-bold text-ink tracking-tight">
              {progressData?.weeklyVelocityPct !== undefined && progressData?.weeklyVelocityPct !== null
                ? `+${progressData.weeklyVelocityPct}%`
                : "0%"}
            </div>
          </div>
          <div className="text-xs text-ink-muted mt-4 pt-3 border-t border-line flex items-center gap-1.5 font-medium font-sans">
            <Zap className="w-4 h-4 text-emerald-ink shrink-0" />
            <span>
              {progressData?.projectedWeeksToPlacementReady
                ? `Target reached in ~${progressData.projectedWeeksToPlacementReady} weeks`
                : "Target projection active"}
            </span>
          </div>
        </GpCard>

        {/* Daily Streak Bento Card */}
        <GpCard
          theme="light-yellow"
          shadow="default"
          hoverEffect={true}
          className="p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-3">
              <span className="uppercase tracking-wider">Practice Consistency</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-surface border border-line text-ink-muted">
                Best: {progressData?.longestStreak || 0}d
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-mono font-bold text-ink tracking-tight flex items-center gap-2">
              <Flame className="w-7 h-7 text-coral-ink shrink-0" />
              <span>{progressData?.dailyStreak || 0} Days</span>
            </div>
          </div>
          <div className="text-xs text-ink-muted mt-4 pt-3 border-t border-line flex items-center gap-1.5 font-medium font-sans">
            <CheckCircle2 className="w-4 h-4 text-amber-ink shrink-0" />
            <span>Consistency multiplier active</span>
          </div>
        </GpCard>

        {/* Solved Problems Bento Card */}
        <GpCard
          theme="light-purple"
          shadow="default"
          hoverEffect={true}
          className="p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-3">
              <span className="uppercase tracking-wider">Solved Problems</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-surface border border-line text-ink-muted">
                LeetCode & Arena
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-mono font-bold text-ink tracking-tight flex items-center gap-2">
              <Code2 className="w-7 h-7 text-indigo-ink shrink-0" />
              <span>{progressData?.totalProblemsSolved || 0}</span>
            </div>
          </div>
          <div className="text-xs text-ink-muted mt-4 pt-3 border-t border-line flex items-center gap-1.5 font-medium font-sans">
            <Target className="w-4 h-4 text-indigo-ink shrink-0" />
            <span>Balanced across Arrays, Trees, DP</span>
          </div>
        </GpCard>

        {/* Dedicated Study Time Bento Card */}
        <GpCard
          theme="light-blue"
          shadow="default"
          hoverEffect={true}
          className="p-5 sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-3">
              <span className="uppercase tracking-wider">Dedicated Study Time</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-surface border border-line text-ink-muted">
                Sessions & Labs
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-mono font-bold text-ink tracking-tight flex items-center gap-2">
              <Clock className="w-7 h-7 text-blue-ink shrink-0" />
              <span>{progressData?.totalStudyHours || 0}h</span>
            </div>
          </div>
          <div className="text-xs text-ink-muted mt-4 pt-3 border-t border-line flex items-center gap-1.5 font-medium font-sans">
            <Award className="w-4 h-4 text-blue-ink shrink-0" />
            <span>{progressData?.totalTasksCompleted || 0} tasks mastered</span>
          </div>
        </GpCard>
      </section>

      {/* ── Historical Multi-Dimensional Trend Graphs ── */}
      <GpCard
        theme="white"
        shadow="default"
        className="gsap-fade-item p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
          <div className="space-y-1">
            <h3 className="text-lg sm:text-xl font-heading font-bold text-ink tracking-tight">
              Readiness Trajectory Timeline
            </h3>
            <p className="text-xs text-ink-muted font-sans">
              Progression metrics over time across Algorithmic DSA, Projects, ATS Resume, and Interviews
            </p>
          </div>

          {/* Time Range Tabs */}
          <div className="flex items-center gap-1 bg-surface-2 p-1 rounded-xl border border-line self-start sm:self-auto">
            {["7d", "30d", "90d", "all"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTimeRange(t)}
                className={`px-3 py-1 text-xs font-mono font-semibold rounded-lg uppercase transition-all cursor-pointer ${
                  timeRange === t
                    ? "bg-cta text-cta-fg shadow-[var(--gp-shadow-sm)]"
                    : "text-ink-muted hover:text-ink hover:bg-surface-hover"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Dimension Toggles */}
        <div className="flex flex-wrap gap-2 pt-1">
          {DIMENSIONS.map((dim) => (
            <button
              key={dim.key}
              type="button"
              onClick={() => setActiveDimension(dim.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                activeDimension === dim.key
                  ? "bg-indigo-soft text-indigo-ink border-indigo-line"
                  : "bg-surface-2 text-ink-muted border-line hover:bg-surface-hover hover:text-ink"
              }`}
            >
              <span
                className="inline-block w-2.5 h-2.5 rounded-full mr-2"
                style={{
                  backgroundColor: dim.color,
                }}
              />
              {dim.label}
            </button>
          ))}
        </div>

        {/* Recharts Area Chart */}
        <div className="h-80 w-full pt-4 rounded-xl bg-surface-2/40 border border-line p-4">
          {filteredSnapshots.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredSnapshots} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorActiveDim" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={selectedDim.color} stopOpacity={0.55} />
                    <stop offset="95%" stopColor={selectedDim.color} stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--gp-border)" />
                <XAxis
                  dataKey="date"
                  stroke="var(--gp-border-strong)"
                  tick={{ fill: "var(--gp-text-muted)", fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  stroke="var(--gp-border-strong)"
                  tick={{ fill: "var(--gp-text-muted)", fontSize: 11 }}
                  domain={[0, 100]}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--gp-surface)",
                    borderColor: "var(--gp-border-strong)",
                    color: "var(--gp-text)",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={activeDimension}
                  stroke={selectedDim.color}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorActiveDim)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
              <Activity className="w-8 h-8 text-ink-subtle" />
              <p className="text-sm font-heading font-bold text-ink">
                No Trajectory Snapshots Recorded Yet
              </p>
              <p className="text-xs text-ink-muted max-w-sm">
                Log your practice sessions or connect your LeetCode and GitHub profiles to generate historical progress velocity curves.
              </p>
            </div>
          )}
        </div>
      </GpCard>

      {/* ── Activity Telemetry Feed ── */}
      <GpCard
        theme="white"
        shadow="default"
        className="gsap-fade-item p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div>
            <h3 className="text-lg sm:text-xl font-heading font-bold text-ink tracking-tight">
              Practice Session Telemetry
            </h3>
            <p className="text-xs text-ink-muted mt-0.5 font-sans">
              Verified training log and XP attribution history
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {(progressData?.activityLog || []).map((act, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-4 rounded-xl bg-surface-2 border border-line hover:bg-surface-hover hover:border-line-strong transition-all"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-heading font-semibold text-ink tracking-tight">
                    {act.title}
                  </div>
                  <div className="text-[11px] text-ink-muted font-mono mt-0.5">
                    {new Date(act.timestamp).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>

              <span className="text-xs font-mono font-semibold text-emerald-ink bg-emerald-soft px-3 py-1 rounded-full border border-emerald-line">
                +{act.xp} XP
              </span>
            </div>
          ))}
        </div>
      </GpCard>

      {/* ── Log Activity Modal ── */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-surface border border-line-strong rounded-2xl p-6 sm:p-7 max-w-md w-full shadow-[var(--gp-shadow-lg)] space-y-5 text-ink">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="text-base sm:text-lg font-heading font-bold text-ink tracking-tight">
                Log Learning Practice Sprint
              </h3>
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                className="p-1.5 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover text-ink-muted hover:text-ink transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLogActivitySubmit} className="space-y-4">
              <div>
                <label className="text-xs font-mono font-semibold uppercase text-ink-muted block mb-1.5">
                  Activity Type
                </label>
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value)}
                  className="w-full bg-surface-2 text-ink font-medium text-xs rounded-xl px-3.5 py-2.5 border border-line focus:outline-none focus:bg-surface focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20"
                >
                  <option value="dsa_solved" className="bg-surface text-ink">DSA Coding Problem</option>
                  <option value="study_session" className="bg-surface text-ink">Video Lecture / Core CS Review</option>
                  <option value="resume_analyzed" className="bg-surface text-ink">Resume ATS Optimization</option>
                  <option value="interview_sprint" className="bg-surface text-ink">Mock Interview Drill</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-mono font-semibold uppercase text-ink-muted block mb-1.5">
                  Activity Title / Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Solved Hard: Word Break II on LeetCode"
                  value={activityTitle}
                  onChange={(e) => setActivityTitle(e.target.value)}
                  required
                  className="w-full bg-surface-2 text-ink placeholder-ink-subtle font-medium text-xs rounded-xl px-3.5 py-2.5 border border-line focus:outline-none focus:bg-surface focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono font-semibold uppercase text-ink-muted block mb-1.5">
                    Minutes Studied
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="300"
                    value={activityMinutes}
                    onChange={(e) => setActivityMinutes(e.target.value)}
                    className="w-full bg-surface-2 text-ink font-mono font-medium text-xs rounded-xl px-3.5 py-2.5 border border-line focus:outline-none focus:bg-surface focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono font-semibold uppercase text-ink-muted block mb-1.5">
                    XP Reward
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={activityXp}
                    onChange={(e) => setActivityXp(e.target.value)}
                    className="w-full bg-surface-2 text-ink font-mono font-medium text-xs rounded-xl px-3.5 py-2.5 border border-line focus:outline-none focus:bg-surface focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="px-4 py-2 rounded-lg bg-surface-2 hover:bg-surface-hover border border-line text-xs font-semibold text-ink transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <GpButton
                  type="submit"
                  variant="stacked"
                  size="md"
                  disabled={loggingInProgress}
                  icon={false}
                >
                  <span className="font-semibold">
                    {loggingInProgress ? "Logging..." : "Record Activity"}
                  </span>
                </GpButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
