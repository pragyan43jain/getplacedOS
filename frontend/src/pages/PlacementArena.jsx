import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Trophy,
  Users,
  Flame,
  Swords,
  Crown,
  Search,
  MessageSquare,
  Send,
  Plus,
  ArrowRight,
  Shield,
  Zap,
  Target,
  Sparkles,
  CheckCircle2,
  Clock,
  Award,
  Medal,
  X,
  Compass,
  Copy,
  Check,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import GpBadge from "@/components/gp/GpBadge";

export default function PlacementArena() {
  const containerRef = useRef(null);
  const [activeTab, setActiveTab] = useState("leaderboard"); // 'leaderboard' | 'squad' | 'challenges'
  const [leaderboardData, setLeaderboardData] = useState(null);
  const [squadData, setSquadData] = useState(null);
  const [challengesData, setChallengesData] = useState(null);
  const [chatMessage, setChatMessage] = useState("");
  const [searchCollege, setSearchCollege] = useState("");
  const [showCreateSquadModal, setShowCreateSquadModal] = useState(false);
  const [showJoinSquadModal, setShowJoinSquadModal] = useState(false);
  const [newSquadName, setNewSquadName] = useState("");
  const [newSquadDesc, setNewSquadDesc] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [joinedChallenges, setJoinedChallenges] = useState({});
  const [copiedCode, setCopiedCode] = useState(false);

  const fetchArenaData = useCallback(async () => {
    try {
      const [lbRes, squadRes, chalRes] = await Promise.allSettled([
        axios.get(`${NODE_API_URL}/api/arena/leaderboard?college=${searchCollege}`, {
          withCredentials: true,
        }),
        axios.get(`${NODE_API_URL}/api/arena/squads/my-squad`, { withCredentials: true }),
        axios.get(`${NODE_API_URL}/api/arena/challenges`, { withCredentials: true }),
      ]);

      if (lbRes.status === "fulfilled" && lbRes.value?.data) {
        setLeaderboardData(lbRes.value.data);
      }
      if (squadRes.status === "fulfilled" && squadRes.value?.data) {
        setSquadData(squadRes.value.data);
      }
      if (chalRes.status === "fulfilled" && chalRes.value?.data) {
        setChallengesData(chalRes.value.data.challenges || []);
      }
    } catch (err) {
      console.warn("Could not load arena data from backend:", err.message);
    } finally {
      setLoading(false);
    }
  }, [searchCollege]);

  useEffect(() => {
    fetchArenaData();
  }, [fetchArenaData]);

  useGSAP(
    () => {
      if (!loading && containerRef.current) {
        gsap.fromTo(
          containerRef.current.querySelectorAll(".arena-fade-item"),
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.05,
            ease: "power2.out",
          }
        );
      }
    },
    { scope: containerRef, dependencies: [loading, activeTab] }
  );

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    try {
      const res = await axios.post(
        `${NODE_API_URL}/api/arena/squads/message`,
        { text: chatMessage, type: "chat" },
        { withCredentials: true }
      );
      if (res.data?.message) {
        setSquadData((prev) => ({
          ...prev,
          messages: [res.data.message, ...(prev.messages || [])],
        }));
        setChatMessage("");
      }
    } catch (err) {
      console.error("Could not post message:", err);
    }
  };

  const handleCreateSquad = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        `${NODE_API_URL}/api/arena/squads/create`,
        { name: newSquadName, description: newSquadDesc },
        { withCredentials: true }
      );
      if (res.data) {
        setSquadData(res.data);
        setShowCreateSquadModal(false);
        setNewSquadName("");
      }
    } catch (err) {
      console.error("Could not create squad:", err);
    }
  };

  const handleJoinSquad = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        `${NODE_API_URL}/api/arena/squads/join`,
        { code: joinCode },
        { withCredentials: true }
      );
      if (res.data) {
        setSquadData(res.data);
        setShowJoinSquadModal(false);
        setJoinCode("");
      }
    } catch (err) {
      console.error("Could not join squad:", err);
    }
  };

  const handleJoinChallenge = async (chalId) => {
    try {
      await axios.post(
        `${NODE_API_URL}/api/arena/challenges/${chalId}/enroll`,
        {},
        { withCredentials: true }
      );
    } catch (err) {
      console.warn("Could not persist challenge enrollment:", err);
    }
    setJoinedChallenges((prev) => ({ ...prev, [chalId]: true }));
  };

  const topRankers = leaderboardData?.topRankers || [];
  const challenges = challengesData || [];
  const currentUserEntry = topRankers.find((u) => u.isCurrentUser);

  return (
    <div ref={containerRef} className="space-y-6 pb-20">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-line">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink tracking-tight flex items-center gap-2.5">
            <Swords className="w-6 h-6 text-indigo-ink" />
            <span>Placement Arena</span>
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Compare benchmark scores, compete in weekly coding squads, and track peer standing.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="inline-flex items-center p-1 bg-surface border border-line rounded-xl shadow-[var(--gp-shadow-sm)] self-start text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("leaderboard")}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === "leaderboard"
                ? "bg-cta text-cta-fg shadow-[var(--gp-shadow-sm)]"
                : "text-ink-muted hover:text-ink hover:bg-surface-2"
            }`}
          >
            Leaderboard
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("squad")}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === "squad"
                ? "bg-cta text-cta-fg shadow-[var(--gp-shadow-sm)]"
                : "text-ink-muted hover:text-ink hover:bg-surface-2"
            }`}
          >
            My Squad
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("challenges")}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === "challenges"
                ? "bg-cta text-cta-fg shadow-[var(--gp-shadow-sm)]"
                : "text-ink-muted hover:text-ink hover:bg-surface-2"
            }`}
          >
            Challenges
          </button>
        </div>
      </div>

      {/* Personal Compact Metric Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-surface border border-line rounded-2xl p-4 shadow-[var(--gp-shadow-sm)] space-y-1">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
            Your Rank
          </span>
          <div className="text-xl sm:text-2xl font-mono font-bold text-ink flex items-baseline gap-1">
            <span>#{currentUserEntry?.rank ? currentUserEntry.rank : "–"}</span>
            <span className="text-xs font-medium text-ink-muted">/ {leaderboardData?.totalParticipants || topRankers.length || "–"}</span>
          </div>
        </div>

        <div className="bg-surface border border-line rounded-2xl p-4 shadow-[var(--gp-shadow-sm)] space-y-1">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
            Readiness Score
          </span>
          <div className="text-xl sm:text-2xl font-mono font-bold text-indigo-ink">
            {currentUserEntry?.readinessScore !== undefined && currentUserEntry?.readinessScore !== null ? `${currentUserEntry.readinessScore}%` : "–"}
          </div>
        </div>

        <div className="bg-surface border border-line rounded-2xl p-4 shadow-[var(--gp-shadow-sm)] space-y-1">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
            Problems Solved
          </span>
          <div className="text-xl sm:text-2xl font-mono font-bold text-ink">
            {currentUserEntry?.problemsSolved ?? 0}
          </div>
        </div>

        <div className="bg-surface border border-line rounded-2xl p-4 shadow-[var(--gp-shadow-sm)] space-y-1">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
            Active Streak
          </span>
          <div className="text-xl sm:text-2xl font-mono font-bold text-amber-ink flex items-center gap-1">
            <Flame className="w-4 h-4 text-amber-accent fill-amber-accent" />
            <span>{currentUserEntry?.streakDays ?? currentUserEntry?.streak ?? 0}d</span>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-surface border border-line rounded-2xl p-4 shadow-[var(--gp-shadow-sm)] space-y-1">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
            Target Company
          </span>
          <div className="text-sm font-semibold text-ink truncate">
            {currentUserEntry?.targetCompany || currentUserEntry?.targetJobRole || "Tier 1 Tech"}
          </div>
        </div>
      </div>

      {/* TAB 1: LEADERBOARD */}
      {activeTab === "leaderboard" && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="bg-surface border border-line rounded-2xl p-3.5 shadow-[var(--gp-shadow-sm)] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={searchCollege}
                onChange={(e) => setSearchCollege(e.target.value)}
                placeholder="Filter by university (e.g. VIT)..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-surface-2 text-ink placeholder-ink-subtle border border-line rounded-xl focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-colors"
              />
            </div>

            <span className="text-xs text-ink-muted font-medium self-end sm:self-center">
              Showing top rankers & your cohort standing
            </span>
          </div>

          {/* Clean Leaderboard Table */}
          <div className="bg-surface border border-line rounded-2xl overflow-hidden shadow-[var(--gp-shadow-sm)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-surface-2/90 text-ink-muted font-sans font-semibold tracking-wide text-xs border-b border-line">
                    <th className="py-3.5 px-4 w-16">Rank</th>
                    <th className="py-3.5 px-4">Candidate</th>
                    <th className="py-3.5 px-4">College</th>
                    <th className="py-3.5 px-4">Target Role</th>
                    <th className="py-3.5 px-4 text-center">Problems</th>
                    <th className="py-3.5 px-4 text-center">Streak</th>
                    <th className="py-3.5 px-4 text-right">Readiness</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {topRankers.map((ranker, idx) => {
                    const isSelf = ranker.isCurrentUser;
                    const rank = ranker.rank || idx + 1;
                    const rankerStreak = ranker.streakDays ?? ranker.streak;

                    return (
                      <tr
                        key={ranker.userId || idx}
                        className={`transition-colors ${
                          isSelf
                            ? "bg-amber-soft/70 font-semibold text-ink"
                            : "hover:bg-surface-hover text-ink"
                        }`}
                      >
                        <td className="py-3 px-4 font-mono font-bold">
                          {rank === 1 ? (
                            <span className="inline-flex items-center gap-1 text-amber-ink">
                              <Crown className="w-4 h-4 text-amber-accent fill-amber-accent" /> 1
                            </span>
                          ) : rank === 2 ? (
                            <span className="inline-flex items-center gap-1 text-ink-muted">
                              <Medal className="w-3.5 h-3.5" /> 2
                            </span>
                          ) : rank === 3 ? (
                            <span className="inline-flex items-center gap-1 text-amber-ink">
                              <Medal className="w-3.5 h-3.5" /> 3
                            </span>
                          ) : (
                            `#${rank}`
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="truncate">{ranker.name}</span>
                            {isSelf && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-soft text-amber-ink border border-amber-line font-mono font-bold">
                                You
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-ink-muted truncate max-w-[140px]">
                          {ranker.college || "VIT Chennai"}
                        </td>
                        <td className="py-3 px-4 text-ink-muted truncate max-w-[150px]">
                          {ranker.targetCompany || ranker.targetJobRole || "Tier 1 Tech"}
                        </td>
                        <td className="py-3 px-4 text-center font-mono">
                          {ranker.problemsSolved ?? 0}
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-amber-ink">
                          {rankerStreak ? `${rankerStreak}d` : "–"}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-indigo-ink">
                          {ranker.readinessScore ?? 0}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MY SQUAD */}
      {activeTab === "squad" && (
        !squadData ? (
          <div className="bg-surface border border-line rounded-2xl p-8 sm:p-10 shadow-[var(--gp-shadow-sm)] text-center max-w-xl mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center mx-auto">
              <Users className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-heading font-bold text-ink">No Squad Yet</h3>
              <p className="text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
                Join a peer study squad or create your own to share milestones, solve DSA challenges collaboratively, and cheer on each other's placement journey.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateSquadModal(true)}
                className="px-4 py-2 rounded-xl border border-line bg-surface-2 hover:bg-surface-hover text-xs font-semibold text-ink transition-colors cursor-pointer"
              >
                Create Squad
              </button>
              <button
                type="button"
                onClick={() => setShowJoinSquadModal(true)}
                className="px-4 py-2 rounded-xl bg-cta hover:bg-cta-hover text-xs font-semibold text-cta-fg transition-colors cursor-pointer shadow-[var(--gp-shadow-sm)]"
              >
                Join with Code
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Squad Details & Members */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-surface border border-line rounded-2xl p-5 shadow-[var(--gp-shadow-sm)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line">
                  <div>
                    <h3 className="text-base font-heading font-bold text-ink flex items-center gap-2">
                      <Users className="w-4 h-4 text-indigo-ink" />
                      <span>{squadData.name}</span>
                    </h3>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {squadData.description || "Collaborative peer group practicing DSA daily."}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {squadData.code && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(squadData.code);
                          setCopiedCode(true);
                          setTimeout(() => setCopiedCode(false), 2000);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-soft hover:bg-amber-accent/20 text-xs font-mono font-bold text-amber-ink border border-amber-line transition-colors cursor-pointer"
                        title="Click to copy squad invite code"
                      >
                        {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-ink" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedCode ? "Copied!" : `Code: ${squadData.code}`}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowCreateSquadModal(true)}
                      className="px-3 py-1.5 rounded-xl border border-line bg-surface-2 hover:bg-surface-hover text-xs font-semibold text-ink transition-colors cursor-pointer"
                    >
                      Create Squad
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowJoinSquadModal(true)}
                      className="px-3 py-1.5 rounded-xl bg-cta hover:bg-cta-hover text-xs font-semibold text-cta-fg transition-colors cursor-pointer"
                    >
                      Join Code
                    </button>
                  </div>
                </div>

                {/* Members Grid */}
                <div className="space-y-2">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-ink-subtle">
                    Squad Members ({squadData.members?.length || 0})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(squadData.members || []).map((m, i) => (
                      <div
                        key={m.userId || i}
                        className="p-3 rounded-xl bg-surface-2 border border-line flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-surface border border-line flex items-center justify-center font-mono font-bold text-xs text-ink">
                            {(m.name || "U").slice(0, 2).toUpperCase()}
                          </div>
                          <div className="text-xs font-medium text-ink truncate">
                            {m.name || "Member"}
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-indigo-ink">
                          {m.readinessScore !== undefined && m.readinessScore !== null ? `${m.readinessScore}%` : (m.score || "–")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Squad Live Discussion */}
            <div className="bg-surface border border-line rounded-2xl p-4 shadow-[var(--gp-shadow-sm)] flex flex-col h-[400px]">
              <div className="flex items-center gap-2 pb-2.5 border-b border-line">
                <MessageSquare className="w-4 h-4 text-ink-muted" />
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-ink">
                  Squad Chat
                </h4>
              </div>

              <div className="flex-1 overflow-y-auto py-3 space-y-2 text-xs">
                {(squadData.messages || []).length === 0 ? (
                  <div className="p-6 text-center text-xs text-ink-muted">
                    No messages in squad chat yet. Say hello to your squad!
                  </div>
                ) : (
                  (squadData.messages || []).map((msg, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-surface-2 border border-line space-y-0.5">
                      <span className="font-semibold text-ink">
                        {msg.senderName || msg.user || msg.sender || "Squad Member"}:{" "}
                      </span>
                      <span className="text-ink-muted">{msg.text}</span>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSendMessage} className="pt-2 border-t border-line flex gap-2">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Message squad..."
                  className="flex-1 bg-surface-2 border border-line rounded-xl px-3 py-1.5 text-xs text-ink placeholder-ink-subtle focus:outline-none focus:border-indigo-accent"
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl bg-cta text-cta-fg hover:bg-cta-hover transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        )
      )}

      {/* TAB 3: CHALLENGES */}
      {activeTab === "challenges" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(challenges.length > 0
            ? challenges
            : [
                {
                  id: "chal-1",
                  title: "Blind 75 Sprint",
                  description: "Solve 10 Array & Matrix problems within 7 days.",
                  xpReward: 250,
                  endsInDays: 3,
                  participantsCount: 84,
                },
                {
                  id: "chal-2",
                  title: "Graph Traversal Marathon",
                  description: "Master DFS, BFS, and Dijkstra on medium-tier graphs.",
                  xpReward: 400,
                  endsInDays: 5,
                  participantsCount: 62,
                },
                {
                  id: "chal-3",
                  title: "DP Tabulation Challenge",
                  description: "Solve 6 standard 0/1 Knapsack & LCS problems.",
                  xpReward: 500,
                  endsInDays: 6,
                  participantsCount: 41,
                },
              ]
          ).map((chal) => (
            <div
              key={chal.id}
              className="bg-surface border border-line rounded-2xl p-5 shadow-[var(--gp-shadow-sm)] flex flex-col justify-between space-y-4 hover:border-line-strong transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <GpBadge theme="mint" size="sm">
                    +{chal.xpReward || chal.xp || 0} XP
                  </GpBadge>
                  <span className="text-[11px] font-mono text-ink-muted flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {chal.endsInDays ? `${chal.endsInDays} days left` : chal.deadline || "Active"}
                  </span>
                </div>

                <h4 className="text-sm font-heading font-bold text-ink">{chal.title}</h4>
                <p className="text-xs text-ink-muted leading-relaxed">{chal.description || chal.desc}</p>
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-between">
                <span className="text-[11px] text-ink-muted">
                  {(chal.participantsCount ?? chal.participants) || 0} candidates enrolled
                </span>

                <button
                  type="button"
                  onClick={() => handleJoinChallenge(chal.id)}
                  disabled={joinedChallenges[chal.id]}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    joinedChallenges[chal.id]
                      ? "bg-emerald-soft text-emerald-ink border border-emerald-line"
                      : "bg-cta hover:bg-cta-hover text-cta-fg shadow-[var(--gp-shadow-sm)]"
                  }`}
                >
                  {joinedChallenges[chal.id] ? "Enrolled" : "Enroll Challenge"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Create Squad */}
      {showCreateSquadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm">
          <div className="bg-surface rounded-2xl p-6 border border-line-strong max-w-md w-full shadow-[var(--gp-shadow-lg)] space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2.5 border-b border-line">
              <h3 className="text-sm font-heading font-bold text-ink">Create Peer Squad</h3>
              <button
                type="button"
                onClick={() => setShowCreateSquadModal(false)}
                className="p-1.5 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink-muted hover:text-ink border border-line transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSquad} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-ink-muted mb-1">Squad Name</label>
                <input
                  type="text"
                  value={newSquadName}
                  onChange={(e) => setNewSquadName(e.target.value)}
                  placeholder="e.g. SDE Grinders"
                  required
                  className="w-full bg-surface-2 border border-line rounded-xl px-3 py-2 text-sm text-ink placeholder-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20"
                />
              </div>
              <div>
                <label className="block font-semibold text-ink-muted mb-1">Description</label>
                <input
                  type="text"
                  value={newSquadDesc}
                  onChange={(e) => setNewSquadDesc(e.target.value)}
                  placeholder="Target goals & prep focus"
                  className="w-full bg-surface-2 border border-line rounded-xl px-3 py-2 text-sm text-ink placeholder-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateSquadModal(false)}
                  className="px-3 py-1.5 rounded-xl border border-line bg-surface-2 hover:bg-surface-hover text-xs font-semibold text-ink transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-colors cursor-pointer"
                >
                  Create Squad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Join Squad */}
      {showJoinSquadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm">
          <div className="bg-surface rounded-2xl p-6 border border-line-strong max-w-md w-full shadow-[var(--gp-shadow-lg)] space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2.5 border-b border-line">
              <h3 className="text-sm font-heading font-bold text-ink">Join Squad</h3>
              <button
                type="button"
                onClick={() => setShowJoinSquadModal(false)}
                className="p-1.5 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink-muted hover:text-ink border border-line transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleJoinSquad} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-ink-muted mb-1">Squad Code</label>
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="Enter 6-digit squad code"
                  required
                  className="w-full bg-surface-2 border border-line rounded-xl px-3 py-2 text-sm font-mono text-ink placeholder-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowJoinSquadModal(false)}
                  className="px-3 py-1.5 rounded-xl border border-line bg-surface-2 hover:bg-surface-hover text-xs font-semibold text-ink transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-colors cursor-pointer"
                >
                  Join Squad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
