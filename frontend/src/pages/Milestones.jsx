import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Award,
  Medal,
  Crown,
  Sparkles,
  Shield,
  Code2,
  Terminal,
  Cpu,
  FileCheck,
  FileText,
  GraduationCap,
  Flame,
  Zap,
  Users,
  CheckCircle2,
  Lock,
  Gift,
  Check,
  TrendingUp,
  Target,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import GpButton from "@/components/gp/GpButton";
import GpBadge from "@/components/gp/GpBadge";
import GpCard from "@/components/gp/GpCard";

const ICON_MAP = {
  Shield,
  Award,
  Medal,
  Crown,
  Sparkles,
  Code2,
  Terminal,
  Cpu,
  FileCheck,
  FileText,
  GraduationCap,
  Flame,
  Zap,
  Users,
};

const TIER_THEMES = {
  Bronze: "coral",
  Silver: "neutral",
  Gold: "yellow",
  Platinum: "mint",
  Diamond: "light-purple",
};

export default function Milestones() {
  const containerRef = useRef(null);
  const [milestonesData, setMilestonesData] = useState(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState(null);
  const [recentlyClaimed, setRecentlyClaimed] = useState({});

  const fetchMilestones = async () => {
    try {
      const res = await axios.get(`${NODE_API_URL}/api/milestones`, {
        withCredentials: true,
      });
      if (res.data) {
        setMilestonesData(res.data);
      }
    } catch (err) {
      console.warn("Could not fetch milestones, using defaults:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMilestones();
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

  const handleClaimReward = async (e, milestoneId) => {
    e.stopPropagation();
    setClaimingId(milestoneId);
    try {
      const res = await axios.post(
        `${NODE_API_URL}/api/milestones/claim/${milestoneId}`,
        {},
        { withCredentials: true }
      );
      if (res.data?.success) {
        setRecentlyClaimed((prev) => ({ ...prev, [milestoneId]: true }));
        fetchMilestones();
      }
    } catch (err) {
      console.error("Could not claim milestone:", err);
    } finally {
      setClaimingId(null);
    }
  };

  const unlocked = milestonesData?.unlockedMilestones || [];
  const inProgress = milestonesData?.inProgressMilestones || [];
  const allMilestones = [...unlocked, ...inProgress];

  const filteredMilestones = allMilestones.filter((m) => {
    if (activeCategory === "all") return true;
    if (activeCategory === "unlocked") return m.isUnlocked;
    if (activeCategory === "inProgress") return !m.isUnlocked;
    return m.category === activeCategory;
  });

  const currentTier = milestonesData?.currentTier || "Unassessed";
  const totalXp = milestonesData?.totalXp || 0;

  return (
    <div ref={containerRef} className="space-y-6 pb-20 text-ink font-sans">
      {/* ── Editorial Header ── */}
      <header className="gsap-fade-item flex flex-col md:flex-row md:items-end justify-between gap-6 pb-5 border-b border-line">
        <div className="space-y-2.5 max-w-3xl">
          <GpBadge theme="yellow">
            <Award className="w-3.5 h-3.5 mr-1" />
            Verified Competency Badges
          </GpBadge>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold tracking-tight text-ink leading-tight">
            Readiness Milestones & Skill Accreditations
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted max-w-3xl leading-relaxed">
            Objective proof-of-work achievements spanning Algorithmic Mastery, System Architecture, Resume Benchmarks, and Practice Consistency.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-amber-soft border border-amber-line text-xs flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-ink" />
            <span className="text-ink-muted font-heading font-semibold">Accumulated XP:</span>
            <span className="text-amber-ink font-mono font-bold text-sm">{totalXp} XP</span>
          </div>
        </div>
      </header>

      {/* ── Sub-nav Quick Links ── */}
      <nav className="gsap-fade-item flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {[
          { to: "/app/milestones", label: "Milestones & Badges", icon: Award, active: true },
          { to: "/app/progress", label: "Progress Velocity", icon: TrendingUp, active: false },
          { to: "/app/roadmap", label: "Placement Roadmap", icon: Target, active: false },
          { to: "/app/academics", label: "Academics Transcript", icon: GraduationCap, active: false },
          { to: "/app/coding", label: "Coding Arena", icon: Code2, active: false },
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

      {/* ── Candidate Tier Progression Track ── */}
      <GpCard
        theme="white"
        shadow="default"
        className="gsap-fade-item p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-ink-muted block mb-1">
              Candidate Certification Standing
            </span>
            <div className="text-xl sm:text-2xl font-heading font-bold text-ink flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-soft border border-amber-line flex items-center justify-center text-amber-ink">
                <Crown className="w-5 h-5" />
              </div>
              <span>{currentTier} Candidate Standing</span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-ink-muted font-mono font-semibold">Milestone Completion Ratio</span>
            <div className="text-xl sm:text-2xl font-mono font-bold text-ink mt-0.5">
              {milestonesData?.unlockedCount || 0} / {milestonesData?.totalMilestonesCount || 0}{" "}
              Badges ({milestonesData?.completionRatePct || 0}%)
            </div>
          </div>
        </div>

        {/* Tier Step Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
          {["Bronze", "Silver", "Gold", "Platinum", "Diamond"].map((tier, idx) => {
            const tiers = ["Bronze", "Silver", "Gold", "Platinum", "Diamond"];
            const currentIdx = tiers.indexOf(currentTier);
            const isPassed = idx <= currentIdx;
            const isCurrent = tier === currentTier;

            return (
              <div
                key={tier}
                className={`p-4 rounded-xl border text-center transition-all flex flex-col justify-between ${
                  isCurrent
                    ? "bg-amber-soft border-amber-line text-amber-ink font-heading font-bold shadow-[var(--gp-shadow-sm)]"
                    : isPassed
                    ? "bg-emerald-soft border-emerald-line text-emerald-ink font-heading font-semibold"
                    : "bg-surface-2 border-line text-ink-subtle"
                }`}
              >
                <div className="text-sm font-heading font-bold tracking-tight">{tier}</div>
                <div className="text-[11px] font-mono font-medium mt-1 opacity-85">
                  {idx === 0
                    ? "0 - 39%"
                    : idx === 1
                    ? "40 - 59%"
                    : idx === 2
                    ? "60 - 74%"
                    : idx === 3
                    ? "75 - 89%"
                    : "90%+"}
                </div>
              </div>
            );
          })}
        </div>
      </GpCard>

      {/* ── Filter Navigation Bar ── */}
      <div className="gsap-fade-item flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { key: "all", label: "All Accreditations" },
          { key: "unlocked", label: "Unlocked" },
          { key: "inProgress", label: "In Progress" },
          { key: "tier", label: "Tier Milestones" },
          { key: "dsa", label: "DSA Competency" },
          { key: "resume", label: "ATS Resume" },
          { key: "academics", label: "Academics" },
          { key: "streak", label: "Consistency" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveCategory(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer ${
              activeCategory === tab.key
                ? "bg-cta text-cta-fg border-transparent shadow-[var(--gp-shadow-sm)]"
                : "bg-surface text-ink-muted border-line hover:bg-surface-hover hover:text-ink hover:border-line-strong"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Badges Gallery Grid ── */}
      <section className="gsap-fade-item grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMilestones.map((item) => {
          const IconComp = ICON_MAP[item.icon] || Award;
          const tierTheme = TIER_THEMES[item.tier] || "yellow";
          const isClaimed = item.isClaimed || recentlyClaimed[item.id];

          return (
            <GpCard
              key={item.id}
              theme={item.isUnlocked ? "white" : "elevated"}
              shadow="default"
              hoverEffect={item.isUnlocked}
              className={`p-5 sm:p-6 flex flex-col justify-between ${
                item.isUnlocked ? "" : "opacity-85"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                      item.isUnlocked
                        ? "bg-indigo-soft border-indigo-line text-indigo-ink"
                        : "bg-surface border-line text-ink-muted"
                    }`}
                  >
                    <IconComp className="w-5 h-5" />
                  </div>

                  <GpBadge theme={tierTheme} size="sm">
                    {item.tier}
                  </GpBadge>
                </div>

                <h3 className="text-base font-heading font-bold text-ink mb-1.5 flex items-center gap-2 tracking-tight">
                  <span>{item.title}</span>
                  {item.isUnlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-ink shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-ink-subtle shrink-0" />
                  )}
                </h3>

                <p className="text-xs text-ink-muted leading-relaxed mb-6 font-sans">
                  {item.description}
                </p>
              </div>

              {/* Progress or Claim Action Footer */}
              <div className="pt-4 border-t border-line">
                {item.isUnlocked ? (
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-mono font-bold text-indigo-ink">
                      +{item.xp} XP
                    </div>

                    {isClaimed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-ink bg-emerald-soft px-3 py-1.5 rounded-lg border border-emerald-line">
                        <Check className="w-3.5 h-3.5" /> Reward Claimed
                      </span>
                    ) : (
                      <GpButton
                        variant="stacked"
                        size="sm"
                        icon={false}
                        disabled={claimingId === item.id}
                        onClick={(e) => handleClaimReward(e, item.id)}
                      >
                        <span className="flex items-center gap-1 font-semibold text-xs">
                          <Gift className="w-3.5 h-3.5" />
                          {claimingId === item.id ? "Claiming..." : "Claim Reward"}
                        </span>
                      </GpButton>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-ink-muted font-mono font-semibold">
                      <span>Readiness Goal</span>
                      <span className="font-bold text-ink">{item.progressPct}%</span>
                    </div>
                    <div className="w-full bg-surface rounded-full h-2 overflow-hidden border border-line">
                      <div
                        className="bg-amber-accent h-full rounded-full transition-all duration-500"
                        style={{ width: `${item.progressPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </GpCard>
          );
        })}
      </section>
    </div>
  );
}
