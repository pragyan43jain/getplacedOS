import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Clock,
  Code2,
  FileText,
  FolderGit2,
  GraduationCap,
  BrainCog,
  PlayCircle,
  Target,
  Zap,
  Flame,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import GpBadge from "@/components/gp/GpBadge";
import { isDemoSession } from "@/utils/authUtils";

const CATEGORY_ICONS = {
  dsa: Code2,
  resume: FileText,
  projects: FolderGit2,
  academics: GraduationCap,
  interview: BrainCog,
  study: PlayCircle,
  roadmap: Target,
};

export default function WhatToDoNext({ userProfile }) {
  const [recommendations, setRecommendations] = useState([]);
  const [streakDays, setStreakDays] = useState(0);
  const [completedTaskIds, setCompletedTaskIds] = useState(new Set());

  useEffect(() => {
    if (isDemoSession()) {
      setRecommendations([]);
      setStreakDays(6);
      return;
    }

    const fetchRecommendations = async () => {
      try {
        const res = await axios.get(`${NODE_API_URL}/api/recommendations/next-actions`, {
          withCredentials: true,
        });
        if (res.data) {
          setRecommendations(res.data.recommendations || []);
          setStreakDays(res.data.streakDays || 0);
        }
      } catch (err) {
        console.warn("Could not fetch recommendations:", err.message);
        setRecommendations([]);
        setStreakDays(0);
      }
    };

    fetchRecommendations();
  }, [userProfile]);

  const handleToggleComplete = async (taskId) => {
    const nextSet = new Set(completedTaskIds);
    if (nextSet.has(taskId)) {
      nextSet.delete(taskId);
    } else {
      nextSet.add(taskId);
      if (!isDemoSession()) {
        try {
          await axios.post(
            `${NODE_API_URL}/api/recommendations/complete-task`,
            { taskId },
            { withCredentials: true }
          );
        } catch (err) {
          console.warn("Could not record task completion:", err);
        }
      }
    }
    setCompletedTaskIds(nextSet);
  };

  const tasksToDisplay =
    recommendations.length > 0
      ? recommendations
      : [
          {
            id: "task-1",
            title: "Solve 2 Binary Search / Graph Problems",
            category: "dsa",
            categoryLabel: "DSA & Problem Solving",
            badgeLabel: "High Impact",
            description: "Target company benchmark algorithms practice.",
            estimatedMinutes: 25,
            estimatedTime: "25 mins",
            actionUrl: "/app/coding",
            actionLabel: "Start Solving",
          },
          {
            id: "task-2",
            title: "Optimize 3 Action Bullets on Resume",
            category: "resume",
            categoryLabel: "Resume & ATS Optimization",
            badgeLabel: "ATS Boost",
            description: "Apply XYZ formula to boost ATS score to 85+.",
            estimatedMinutes: 10,
            estimatedTime: "10 mins",
            actionUrl: "/app/resume",
            actionLabel: "Audit Resume",
          },
          {
            id: "task-3",
            title: "Review Super Dream Cutoffs",
            category: "academics",
            categoryLabel: "Academics & Eligibility",
            badgeLabel: "Academics",
            description: "Verify standing cutoffs for 35+ Tier-1 companies.",
            estimatedMinutes: 5,
            estimatedTime: "5 mins",
            actionUrl: "/app/academics",
            actionLabel: "Check Cutoffs",
          },
        ];

  return (
    <div className="bg-surface border border-line rounded-2xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-ink" />
          <h3 className="text-sm font-semibold text-ink">
            Today&apos;s High-Yield Next Actions
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 font-mono font-medium text-amber-ink bg-amber-soft px-2.5 py-1 rounded-full border border-amber-line">
            <Flame className="w-3.5 h-3.5 text-amber-ink" />
            <span>
              {streakDays > 0 ? `${streakDays} Day Prep Streak` : "Start Prep Streak"}
            </span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {tasksToDisplay.map((task) => {
          const isDone = completedTaskIds.has(task.id);
          const badgeText = task.badgeLabel || task.categoryLabel || "Next Step";
          const timeText =
            task.estimatedTime || (task.estimatedMinutes ? `${task.estimatedMinutes} mins` : "15 mins");
          const Icon = CATEGORY_ICONS[task.category] || Target;

          return (
            <div
              key={task.id}
              className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 transition-all ${
                isDone
                  ? "bg-surface-2/50 border-line opacity-70"
                  : "bg-surface-2/70 border-line hover:border-line-strong hover:bg-surface-hover"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <GpBadge theme="indigo" size="sm">
                    {badgeText}
                  </GpBadge>
                  <span className="text-[11px] text-ink-subtle font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {timeText}
                  </span>
                </div>

                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(task.id)}
                    aria-label={isDone ? "Mark incomplete" : "Mark complete"}
                    className="mt-0.5 shrink-0 text-ink-subtle hover:text-indigo-ink cursor-pointer transition-colors"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-ink" />
                    ) : (
                      <Circle className="w-4 h-4 text-line-strong hover:text-indigo-ink" />
                    )}
                  </button>
                  <div className="space-y-1 min-w-0">
                    <h4
                      className={`text-xs font-semibold ${
                        isDone ? "line-through text-ink-subtle" : "text-ink"
                      }`}
                    >
                      {task.title}
                    </h4>
                    <p className="text-[11px] text-ink-muted leading-relaxed line-clamp-2">
                      {task.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-line flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-ink-subtle inline-flex items-center gap-1">
                  <Icon className="w-3 h-3" />
                  <span>Priority Action</span>
                </span>

                <Link
                  to={task.actionUrl || "/app/coding"}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-ink hover:underline"
                >
                  <span>{task.actionLabel || "Start"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
