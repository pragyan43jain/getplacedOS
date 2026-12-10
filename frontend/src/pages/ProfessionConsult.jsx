import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Users,
  MessageSquare,
  Video,
  Sparkles,
  Search,
  Download,
  ExternalLink,
  CheckCircle2,
  Star,
  Award,
  UserPlus,
  RefreshCw,
  ArrowRight,
  X,
  BadgeCheck,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import { isDemoSession, enterDemoSession } from "@/utils/authUtils";
import { getConsultantVisual, humanizeConsultText, formatGapTag } from "@/utils/consultUiHelpers";
import GpCard from "@/components/gp/GpCard";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";
import GpModal from "@/components/gp/GpModal";
import ConsultChatModal from "@/components/consult/ConsultChatModal";
import ConsultBookingModal from "@/components/consult/ConsultBookingModal";
import ConsultantAboutModal from "@/components/consult/ConsultantAboutModal";

const CATEGORY_OPTIONS = [
  "ALL",
  "SDE & Systems",
  "ML & AI",
  "Product & Consulting",
  "Resume & HR",
  "Higher Studies",
];

function downloadConsultationIcs(consultation) {
  const mentorName = consultation.consultantSnapshot?.name || "Industry Mentor";
  const now = new Date();
  const dtStamp = now.toISOString().replace(/-|:|\.\d+/g, "");
  const start = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const dtStart = start.toISOString().replace(/-|:|\.\d+/g, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//getPlacedOS//Profession Consult//EN",
    "BEGIN:VEVENT",
    `UID:consult-${consultation._id || Date.now()}@getplaced.ai`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    "DURATION:PT30M",
    `SUMMARY:1:1 Profession Consult with ${mentorName} (${consultation.topic || "Career Strategy"})`,
    `DESCRIPTION:Room: ${consultation.meetingUrl || "https://meet.jit.si/getplaced-consult"} | Slot: ${consultation.scheduledDate} ${consultation.timeSlot}`,
    `LOCATION:${consultation.meetingUrl || "Online Video Call"}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = window.URL.createObjectURL(blob);
  link.setAttribute("download", `getPlaced-Consult-${consultation.consultantSlug || "session"}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function ProfessionConsult() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("browse"); // "browse" | "my"
  const [consultants, setConsultants] = useState([]);
  const [myConsultations, setMyConsultations] = useState([]);
  const [quota, setQuota] = useState({ freeChatsRemaining: 1, proCredits: 0, firstChatFree: true });
  const [candidateSnapshot, setCandidateSnapshot] = useState(null);

  const [category, setCategory] = useState("ALL");
  const [modeFilter, setModeFilter] = useState("ALL");
  const [alumniOnly, setAlumniOnly] = useState(false);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const [chatConsultant, setChatConsultant] = useState(null);
  const [bookConsultant, setBookConsultant] = useState(null);
  const [initialBookSlotIdx, setInitialBookSlotIdx] = useState(0);
  const [aboutConsultant, setAboutConsultant] = useState(null);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyForm, setApplyForm] = useState({ name: "", company: "", headline: "", email: "", specialties: "" });

  const hasSession = (() => {
    try {
      return Boolean(localStorage.getItem("getplaced_token") || isDemoSession());
    } catch {
      return false;
    }
  })();

  const loadConsultData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== "ALL") params.set("category", category);
      if (modeFilter !== "ALL") params.set("mode", modeFilter);
      if (alumniOnly) params.set("alumniOnly", "true");
      if (search.trim()) params.set("search", search.trim());

      const listPromise = axios.get(`${NODE_API_URL}/api/consult/consultants?${params.toString()}`, {
        withCredentials: true,
      });
      const myPromise = hasSession
        ? axios.get(`${NODE_API_URL}/api/consult/my`, { withCredentials: true }).catch(() => null)
        : Promise.resolve(null);

      const [listRes, myRes] = await Promise.all([listPromise, myPromise]);
      setConsultants(listRes.data?.consultants || []);
      if (myRes?.data) {
        setMyConsultations(myRes.data.consultations || []);
        if (myRes.data.quota) setQuota(myRes.data.quota);
        if (myRes.data.candidateSnapshot) setCandidateSnapshot(myRes.data.candidateSnapshot);
      } else {
        if (listRes.data?.quota) setQuota(listRes.data.quota);
        if (listRes.data?.candidateSnapshot) setCandidateSnapshot(listRes.data.candidateSnapshot);
      }
    } catch (err) {
      console.warn("Could not load Profession Consult data:", err.message);
    } finally {
      setLoading(false);
    }
  }, [category, modeFilter, alumniOnly, search, hasSession]);

  useEffect(() => {
    loadConsultData();
  }, [loadConsultData]);

  const showTempNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 4500);
  };

  const ensureAuthenticatedOrDemo = () => {
    if (hasSession) return true;
    navigate(`/login?redirect=${encodeURIComponent("/app/consult")}`);
    return false;
  };

  const handleOpenChat = (consultant) => {
    if (!ensureAuthenticatedOrDemo()) return;
    setChatConsultant(consultant);
  };

  const handleOpenBook = (consultant, slotIdx = 0) => {
    if (!ensureAuthenticatedOrDemo()) return;
    setInitialBookSlotIdx(Number.isFinite(slotIdx) ? slotIdx : 0);
    setBookConsultant(consultant);
  };

  const handleLoadBrief = useCallback(async (consultantId, topic) => {
    const res = await axios.post(
      `${NODE_API_URL}/api/consult/brief-preview`,
      { consultantId, topic },
      { withCredentials: true }
    );
    return res.data;
  }, []);

  const handleSendAdvisorMessage = async (payload) => {
    setActionLoading(true);
    try {
      const res = await axios.post(`${NODE_API_URL}/api/consult/chat`, payload, { withCredentials: true });
      const updatedThread = res.data?.consultation;
      if (res.data?.quota) setQuota(res.data.quota);
      if (updatedThread) {
        setMyConsultations((prev) => {
          const exists = prev.some((c) => c._id === updatedThread._id);
          return exists ? prev.map((c) => (c._id === updatedThread._id ? updatedThread : c)) : [updatedThread, ...prev];
        });
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmBooking = async (payload) => {
    setActionLoading(true);
    try {
      const res = await axios.post(`${NODE_API_URL}/api/consult/book`, payload, { withCredentials: true });
      if (res.data?.quota) setQuota(res.data.quota);
      if (res.data?.consultation) {
        setMyConsultations((prev) => [res.data.consultation, ...prev]);
        showTempNotice(
          res.data.consultation.finalPriceInr === 0
            ? "Session booked with First-Chat-Free pass! Check My Consultations."
            : "Pro consultation session booked! Check My Consultations."
        );
        setActiveTab("my");
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (consultationId, action) => {
    setActionLoading(true);
    try {
      const res = await axios.patch(
        `${NODE_API_URL}/api/consult/${consultationId}`,
        { action },
        { withCredentials: true }
      );
      if (res.data?.consultation) {
        setMyConsultations((prev) =>
          prev.map((c) => (c._id === consultationId ? res.data.consultation : c))
        );
        showTempNotice(`Consultation updated (${action}).`);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleSyncActions = async (consultationId) => {
    setActionLoading(true);
    try {
      const res = await axios.post(
        `${NODE_API_URL}/api/consult/${consultationId}/sync-actions`,
        {},
        { withCredentials: true }
      );
      if (res.data?.consultation) {
        setMyConsultations((prev) =>
          prev.map((c) => (c._id === consultationId ? res.data.consultation : c))
        );
        showTempNotice(
          res.data.syncedCount > 0
            ? `Synced ${res.data.syncedCount} mentor action item(s) to your Progress Tracker!`
            : "All action items from this session are already synced."
        );
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleApplyMentor = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await axios.post(
        `${NODE_API_URL}/api/consult/apply-mentor`,
        {
          ...applyForm,
          specialties: applyForm.specialties
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        },
        { withCredentials: true }
      );
      showTempNotice(res.data?.message || "Mentor application submitted!");
      setApplyOpen(false);
      setApplyForm({ name: "", company: "", headline: "", email: "", specialties: "" });
    } finally {
      setActionLoading(false);
    }
  };

  const topMatch = consultants[0] || null;
  const activeThreadForSelected = chatConsultant
    ? myConsultations.find(
        (c) =>
          c.consultantSlug === chatConsultant.slug &&
          c.sessionType === "advisor_chat" &&
          c.status === "active_chat"
      )
    : null;

  return (
    <div className="min-h-screen bg-canvas gp-dot-bg text-ink p-4 sm:p-6 md:p-8 pb-24 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Hero & First-Chat-Free Quota Banner */}
        <div className="relative rounded-3xl bg-surface border border-line-strong shadow-[var(--gp-shadow-md)] p-6 md:p-8 overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-soft/50 blur-3xl" />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <GpBadge theme="indigo" size="sm">
                  <Users className="w-3.5 h-3.5" />
                  <span>Profession Consult</span>
                </GpBadge>
                {quota.firstChatFree ? (
                  <GpBadge theme="emerald" size="sm" dot>
                    1st Chat Free Pass Unlocked (₹0)
                  </GpBadge>
                ) : (
                  <GpBadge theme="amber" size="sm">
                    Free Chat Used · Pro Pass / CAMPUS100
                  </GpBadge>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-ink">
                1:1 Mentorship from Engineers Who Cleared the Bar
              </h1>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                Click any advisor card to read their full <strong className="text-ink">About</strong>, pick a time slot, or start your{" "}
                <strong className="text-ink">first chat / discovery call free (₹0)</strong> with an auto-attached Readiness Brief.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {!hasSession && (
                <GpButton
                  variant="secondary"
                  size="sm"
                  icon={false}
                  onClick={() => {
                    enterDemoSession();
                    navigate("/app/consult");
                    window.location.reload();
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-ink" />
                  <span>Try in Demo Mode</span>
                </GpButton>
              )}
              <GpButton variant="ghost" size="sm" icon={false} onClick={() => setApplyOpen(true)}>
                <UserPlus className="w-3.5 h-3.5" />
                <span>Apply as Mentor</span>
              </GpButton>
              <div className="inline-flex rounded-xl bg-surface-2 p-1 border border-line">
                <button
                  type="button"
                  onClick={() => setActiveTab("browse")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === "browse" ? "bg-surface text-ink shadow-xs" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Experts ({consultants.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("my")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === "my" ? "bg-surface text-ink shadow-xs" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  My Consultations ({myConsultations.length})
                </button>
              </div>
            </div>
          </div>

          {notice && (
            <div className="mt-4 px-4 py-2.5 rounded-xl bg-emerald-soft border border-emerald-line text-xs font-medium text-emerald-ink flex items-center justify-between">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice("")} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {activeTab === "browse" ? (
          <>
            {/* Top Readiness-Matched Mentor Spotlight */}
            {topMatch && !search && category === "ALL" && (
              <div
                onClick={() => setAboutConsultant(topMatch)}
                className="group relative rounded-2xl bg-gradient-to-r from-indigo-soft/45 via-surface to-surface border border-indigo-line/80 hover:border-indigo-accent p-5 md:p-6 transition-all cursor-pointer shadow-[var(--gp-shadow-sm)]"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`hidden sm:flex w-12 h-12 rounded-2xl bg-gradient-to-br ${getConsultantVisual(topMatch.roleCategory).avatarClass} items-center justify-center font-heading font-bold text-base shrink-0 shadow-sm`}
                    >
                      {topMatch.avatarInitials}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <GpBadge theme="indigo" size="sm">
                          <Sparkles className="w-3 h-3" />
                          <span>Top Match · {topMatch.matchScore}%</span>
                        </GpBadge>
                        {candidateSnapshot?.topGaps?.length > 0 && (
                          <span className="text-xs font-mono text-ink-muted">
                            Focus: {candidateSnapshot.topGaps.slice(0, 2).map(formatGapTag).join(" · ")}
                          </span>
                        )}
                      </div>
                      <h2 className="text-base sm:text-lg font-heading font-bold text-ink group-hover:text-indigo-ink transition-colors">
                        {topMatch.name} — {topMatch.headline} ({topMatch.company})
                      </h2>
                      <p className="text-xs text-ink-muted">
                        {humanizeConsultText(topMatch.matchReasons?.[0] || "")}
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-2.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <GpButton variant="secondary" size="sm" icon={false} onClick={() => handleOpenChat(topMatch)}>
                      <MessageSquare className="w-3.5 h-3.5 text-indigo-ink" />
                      <span>{quota.firstChatFree ? "Start Free Chat" : "Open Chat"}</span>
                    </GpButton>
                    <GpButton variant="indigo" size="sm" onClick={() => handleOpenBook(topMatch)}>
                      <span>{quota.firstChatFree ? "Book 1st Free Call" : "Book 1:1"}</span>
                    </GpButton>
                  </div>
                </div>
              </div>
            )}

            {/* Filters Bar */}
            <GpCard theme="surface" shadow="sm" className="p-4 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search company (Amazon, Google, Bain), topic (System Design, Resume), or mentor..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-surface-2 border border-line text-xs sm:text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent"
                  />
                </div>

                <select
                  value={modeFilter}
                  onChange={(e) => setModeFilter(e.target.value)}
                  className="h-10 px-3 rounded-xl bg-surface-2 border border-line text-xs font-medium text-ink focus:outline-none focus:border-indigo-accent"
                >
                  <option value="ALL">All Consult Modes</option>
                  <option value="advisor_chat">Instant Mentor Chat</option>
                  <option value="live_call">Live 1:1 Video Call</option>
                  <option value="async_review">Async 48h Portfolio Audit</option>
                </select>

                <label className="inline-flex items-center gap-2 px-3 h-10 rounded-xl bg-surface-2 border border-line text-xs font-medium text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={alumniOnly}
                    onChange={(e) => setAlumniOnly(e.target.checked)}
                    className="accent-indigo-600"
                  />
                  <span>Campus Alumni Only</span>
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
                      category === cat
                        ? "bg-indigo-soft text-indigo-ink border-indigo-line"
                        : "bg-surface-2 text-ink-muted border-line hover:text-ink"
                    }`}
                  >
                    {cat === "ALL" ? "All Domains" : cat}
                  </button>
                ))}
              </div>
            </GpCard>

            {/* Consultants Bento Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((idx) => (
                  <GpCard key={idx} theme="surface" className="p-6 h-64 animate-pulse" />
                ))}
              </div>
            ) : consultants.length === 0 ? (
              <GpCard theme="surface" className="p-10 text-center space-y-3">
                <p className="text-sm text-ink-muted">No consultants matched those filters.</p>
                <GpButton
                  variant="secondary"
                  size="sm"
                  icon={false}
                  onClick={() => {
                    setCategory("ALL");
                    setModeFilter("ALL");
                    setAlumniOnly(false);
                    setSearch("");
                  }}
                >
                  Reset Filters
                </GpButton>
              </GpCard>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {consultants.map((mentor) => {
                  const hasActiveThread = myConsultations.some(
                    (c) => c.consultantSlug === mentor.slug && c.sessionType === "advisor_chat"
                  );
                  const visual = getConsultantVisual(mentor.roleCategory);

                  return (
                    <div
                      key={mentor.slug}
                      onClick={() => setAboutConsultant(mentor)}
                      className="group relative rounded-2xl bg-surface border border-line hover:border-indigo-accent/60 hover:-translate-y-0.5 shadow-[var(--gp-shadow-sm)] hover:shadow-[var(--gp-shadow-md)] p-5 flex flex-col justify-between gap-5 transition-all duration-200 cursor-pointer overflow-hidden"
                    >
                      <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${visual.stripClass} opacity-60 group-hover:opacity-100 transition-opacity`} />

                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative shrink-0">
                              <div
                                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${visual.avatarClass} flex items-center justify-center font-heading font-bold text-sm shadow-xs`}
                              >
                                {mentor.avatarInitials}
                              </div>
                              <BadgeCheck className="w-4 h-4 text-emerald-ink bg-surface rounded-full absolute -bottom-1 -right-1" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <h3 className="font-heading font-bold text-sm sm:text-base text-ink leading-tight truncate group-hover:text-indigo-ink transition-colors">
                                  {mentor.name}
                                </h3>
                                {mentor.isAlumni && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-soft text-emerald-ink text-[10px] font-mono font-semibold shrink-0">
                                    Alumni
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-ink-muted mt-0.5 truncate">
                                <span className="text-ink font-medium">{mentor.company}</span> · {mentor.yearsExperience}+ yrs
                              </p>
                            </div>
                          </div>

                          <span className="px-2 py-0.5 rounded-full bg-indigo-soft text-indigo-ink text-[11px] font-mono font-semibold shrink-0">
                            {mentor.matchScore}%
                          </span>
                        </div>

                        <p className="text-xs sm:text-[13px] text-ink-muted leading-snug line-clamp-2">
                          {mentor.headline}
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-line/70">
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1 font-mono text-ink">
                            <Star className="w-3.5 h-3.5 text-amber-ink fill-current" />
                            <span>{mentor.rating}</span>
                            <span className="text-ink-subtle">({mentor.sessionsCompleted})</span>
                          </span>

                          <div className="flex items-center gap-2 font-mono text-xs">
                            {quota.firstChatFree || hasActiveThread ? (
                              <span className="font-semibold text-emerald-ink">
                                {hasActiveThread ? "Active Chat" : "₹0 1st Free"}
                              </span>
                            ) : (
                              <span className="text-ink-muted">From ₹{mentor.asyncAuditPriceInr}</span>
                            )}
                            <span className="text-indigo-ink/80 group-hover:text-indigo-ink font-medium">
                              About →
                            </span>
                          </div>
                        </div>

                        <div
                          className="grid grid-cols-2 gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <GpButton
                            variant="secondary"
                            size="sm"
                            icon={false}
                            fullWidth
                            onClick={() => handleOpenChat(mentor)}
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-indigo-ink" />
                            <span>{hasActiveThread ? "Continue" : quota.firstChatFree ? "Free Chat" : "Message"}</span>
                          </GpButton>
                          <GpButton
                            variant="indigo"
                            size="sm"
                            icon={false}
                            fullWidth
                            onClick={() => handleOpenBook(mentor)}
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>Book 1:1</span>
                          </GpButton>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* Tab 2: My Consultations, Active Free Chats & Action Item Sync */
          <div className="space-y-4">
            {myConsultations.length === 0 ? (
              <GpCard theme="surface" className="p-10 text-center space-y-3">
                <Award className="w-8 h-8 text-indigo-ink mx-auto" />
                <h3 className="font-heading font-bold text-base text-ink">No Consultations Yet</h3>
                <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto">
                  Start your complimentary <strong className="text-ink">1st Free Mentor Chat</strong> or schedule a 30-minute video teardown with an industry expert.
                </p>
                <GpButton variant="indigo" size="sm" onClick={() => setActiveTab("browse")}>
                  <span>Browse Experts</span>
                </GpButton>
              </GpCard>
            ) : (
              myConsultations.map((c) => {
                const isChat = c.sessionType === "advisor_chat";
                const isLive = c.sessionType === "live_call";
                const matchedMentor =
                  consultants.find((m) => m.slug === c.consultantSlug) || {
                    slug: c.consultantSlug,
                    name: c.consultantSnapshot?.name || "Industry Mentor",
                    headline: c.consultantSnapshot?.headline || "",
                    company: c.consultantSnapshot?.company || "",
                    liveCallPriceInr: c.listPriceInr || 499,
                    responseSlaHours: 12,
                    sampleStarterPrompts: [],
                  };

                const unsyncedCount = (c.actionItems || []).filter((i) => !i.syncedToRoadmap).length;

                return (
                  <GpCard key={c._id} theme="surface" shadow="sm" className="p-5 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <GpBadge
                            theme={
                              c.status === "completed"
                                ? "emerald"
                                : c.status === "cancelled"
                                  ? "coral"
                                  : "indigo"
                            }
                            size="sm"
                          >
                            {c.status.replace("_", " ").toUpperCase()}
                          </GpBadge>
                          <GpBadge theme="neutral" size="sm">
                            {isChat ? "Advisor Chat" : isLive ? "1:1 Video Call" : "Async 48h Audit"}
                          </GpBadge>
                          <span className="text-xs font-mono text-emerald-ink font-semibold">
                            {c.finalPriceInr === 0 ? "₹0 (Free / Promo)" : `₹${c.finalPriceInr} Pro`}
                          </span>
                        </div>
                        <h3 className="font-heading font-bold text-base text-ink">
                          {c.consultantSnapshot?.name} · {c.consultantSnapshot?.company} — {c.topic}
                        </h3>
                        <p className="text-xs text-ink-muted font-mono">
                          {isLive ? `${c.scheduledDate} • ${c.timeSlot}` : c.scheduledDate || "Async / Ongoing Thread"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {isChat && (
                          <GpButton
                            variant="indigo"
                            size="sm"
                            icon={false}
                            onClick={() => handleOpenChat(matchedMentor)}
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Open Thread ({c.messages?.length || 0})</span>
                          </GpButton>
                        )}
                        {isLive && c.status === "scheduled" && c.meetingUrl && (
                          <>
                            <a
                              href={c.meetingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg bg-indigo-accent hover:bg-indigo-hover text-white text-xs font-semibold transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Join Video Room</span>
                            </a>
                            <GpButton
                              variant="secondary"
                              size="sm"
                              icon={false}
                              onClick={() => downloadConsultationIcs(c)}
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>.ics Invite</span>
                            </GpButton>
                          </>
                        )}
                        {c.status !== "completed" && c.status !== "cancelled" && !isChat && (
                          <GpButton
                            variant="secondary"
                            size="sm"
                            icon={false}
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(c._id, "complete")}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-ink" />
                            <span>Complete & View Notes</span>
                          </GpButton>
                        )}
                        {c.status === "scheduled" && (
                          <GpButton
                            variant="ghost"
                            size="sm"
                            icon={false}
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(c._id, "cancel")}
                          >
                            <span>Cancel</span>
                          </GpButton>
                        )}
                      </div>
                    </div>

                    {c.mentorFeedback && (
                      <div className="p-3.5 rounded-xl bg-surface-2 border border-line text-xs text-ink leading-relaxed">
                        <span className="font-mono font-semibold text-indigo-ink block mb-1">
                          Mentor Feedback Summary
                        </span>
                        {c.mentorFeedback}
                      </div>
                    )}

                    {(c.actionItems || []).length > 0 && (
                      <div className="p-3.5 rounded-xl bg-surface-2/60 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-ink-muted font-semibold">
                            Consultation Action Items
                          </span>
                          <ul className="space-y-1">
                            {c.actionItems.map((item, idx) => (
                              <li key={idx} className="text-xs text-ink flex items-center gap-2">
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    item.syncedToRoadmap ? "text-emerald-ink" : "text-ink-subtle"
                                  }`}
                                />
                                <span>{item.title}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <GpButton
                          variant={unsyncedCount > 0 ? "emerald" : "secondary"}
                          size="sm"
                          icon={false}
                          disabled={actionLoading || unsyncedCount === 0}
                          onClick={() => handleSyncActions(c._id)}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>
                            {unsyncedCount > 0
                              ? `Sync ${unsyncedCount} to Prep Tracker`
                              : "Synced to Prep Tracker"}
                          </span>
                        </GpButton>
                      </div>
                    )}
                  </GpCard>
                );
              })
            )}
          </div>
        )}

        {/* Helpful Return Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-ink-muted">
          <span>Questions prepared with verified readiness telemetry yield stronger 1:1 reviews.</span>
          <button
            type="button"
            onClick={() => navigate(hasSession ? "/app/coach" : "/")}
            className="inline-flex items-center gap-1 font-medium text-indigo-ink hover:underline cursor-pointer"
          >
            <span>Open getPlaced AI Coach</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Modals */}
      <ConsultantAboutModal
        isOpen={Boolean(aboutConsultant)}
        onClose={() => setAboutConsultant(null)}
        consultant={aboutConsultant}
        quota={quota}
        hasActiveThread={
          Boolean(
            aboutConsultant &&
              myConsultations.some(
                (c) => c.consultantSlug === aboutConsultant.slug && c.sessionType === "advisor_chat"
              )
          )
        }
        onStartChat={handleOpenChat}
        onBookCall={handleOpenBook}
      />

      <ConsultChatModal
        isOpen={Boolean(chatConsultant)}
        onClose={() => setChatConsultant(null)}
        consultant={chatConsultant}
        existingThread={activeThreadForSelected}
        quota={quota}
        onSendMessage={handleSendAdvisorMessage}
        onBookFullCall={(m) => setBookConsultant(m)}
        sending={actionLoading}
      />

      <ConsultBookingModal
        isOpen={Boolean(bookConsultant)}
        onClose={() => setBookConsultant(null)}
        consultant={bookConsultant}
        quota={quota}
        initialSlotIdx={initialBookSlotIdx}
        onLoadBrief={handleLoadBrief}
        onConfirmBooking={handleConfirmBooking}
        submitting={actionLoading}
      />

      <GpModal
        isOpen={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="Apply as an Industry / Alumni Consultant"
        subtitle="Share 30-min sessions or async audits with placement candidates"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleApplyMentor} className="space-y-3">
          <input
            required
            type="text"
            placeholder="Full Name"
            value={applyForm.name}
            onChange={(e) => setApplyForm((p) => ({ ...p, name: e.target.value }))}
            className="w-full h-10 px-3 rounded-xl bg-surface-2 border border-line-strong text-xs sm:text-sm text-ink focus:outline-none focus:border-indigo-accent"
          />
          <input
            required
            type="text"
            placeholder="Current Company (e.g. Microsoft, Razorpay)"
            value={applyForm.company}
            onChange={(e) => setApplyForm((p) => ({ ...p, company: e.target.value }))}
            className="w-full h-10 px-3 rounded-xl bg-surface-2 border border-line-strong text-xs sm:text-sm text-ink focus:outline-none focus:border-indigo-accent"
          />
          <input
            type="text"
            placeholder="Role Headline (e.g. SDE-2 • Distributed Systems)"
            value={applyForm.headline}
            onChange={(e) => setApplyForm((p) => ({ ...p, headline: e.target.value }))}
            className="w-full h-10 px-3 rounded-xl bg-surface-2 border border-line-strong text-xs sm:text-sm text-ink focus:outline-none focus:border-indigo-accent"
          />
          <input
            required
            type="email"
            placeholder="Work or Alumni Email"
            value={applyForm.email}
            onChange={(e) => setApplyForm((p) => ({ ...p, email: e.target.value }))}
            className="w-full h-10 px-3 rounded-xl bg-surface-2 border border-line-strong text-xs sm:text-sm text-ink focus:outline-none focus:border-indigo-accent"
          />
          <input
            type="text"
            placeholder="Specialties (comma-separated: LLD, System Design, Resume)"
            value={applyForm.specialties}
            onChange={(e) => setApplyForm((p) => ({ ...p, specialties: e.target.value }))}
            className="w-full h-10 px-3 rounded-xl bg-surface-2 border border-line-strong text-xs sm:text-sm text-ink focus:outline-none focus:border-indigo-accent"
          />
          <div className="flex justify-end gap-2 pt-2">
            <GpButton variant="secondary" size="sm" icon={false} onClick={() => setApplyOpen(false)}>
              Cancel
            </GpButton>
            <GpButton type="submit" variant="indigo" size="sm" disabled={actionLoading}>
              <span>{actionLoading ? "Submitting..." : "Submit Mentor Application"}</span>
            </GpButton>
          </div>
        </form>
      </GpModal>
    </div>
  );
}
