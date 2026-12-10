import React, { useState, useEffect } from "react";
import {
  X,
  Star,
  Clock,
  GraduationCap,
  CheckCircle2,
  MessageSquare,
  Video,
  Sparkles,
  Globe,
  Calendar,
  ArrowRight,
  BadgeCheck,
} from "lucide-react";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";
import { getConsultantVisual, humanizeConsultText } from "@/utils/consultUiHelpers";

/**
 * Editorial-grade Consultant Profile & Quick-Slot modal opened on card click.
 */
export default function ConsultantAboutModal({
  isOpen,
  onClose,
  consultant,
  quota,
  hasActiveThread,
  onStartChat,
  onBookCall,
}) {
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      setSelectedSlotIdx(0);
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose, consultant?.slug]);

  if (!isOpen || !consultant) return null;

  const visual = getConsultantVisual(consultant.roleCategory);
  const slots = consultant.availableSlots?.length
    ? consultant.availableSlots
    : [{ dayLabel: "Tomorrow", timeSlot: "07:30 PM IST", timezone: "IST" }];
  const freeEligible = Boolean(quota?.firstChatFree || hasActiveThread);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-surface text-ink border border-line-strong rounded-3xl shadow-[var(--gp-shadow-lg)] overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
      >
        {/* Top Accent Header Band (no nested border boxes) */}
        <div className="relative px-6 pt-6 pb-5 bg-gradient-to-br from-indigo-soft/45 via-surface to-surface border-b border-line">
          <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${visual.stripClass}`} />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 p-2 rounded-full bg-surface/80 hover:bg-surface-hover border border-line text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pr-8">
            <div className="relative shrink-0">
              <div
                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${visual.avatarClass} flex items-center justify-center font-heading font-bold text-xl shadow-md`}
              >
                {consultant.avatarInitials}
              </div>
              <span
                title="Verified Industry Mentor"
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-surface border border-line flex items-center justify-center shadow-xs"
              >
                <BadgeCheck className="w-4 h-4 text-emerald-ink" />
              </span>
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-heading font-bold text-xl text-ink tracking-tight">
                  {consultant.name}
                </h3>
                {consultant.isAlumni && (
                  <GpBadge theme="emerald" size="sm">
                    Alumni
                  </GpBadge>
                )}
                <GpBadge theme="indigo" size="sm">
                  {consultant.matchScore}% Match
                </GpBadge>
              </div>

              <p className="text-xs sm:text-sm font-medium text-ink-muted leading-snug">
                {consultant.headline} · <span className="text-ink font-semibold">{consultant.company}</span>
              </p>

              {/* Clean inline credentials strip */}
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-ink-muted pt-0.5">
                <span className="inline-flex items-center gap-1 text-ink font-medium">
                  <Star className="w-3.5 h-3.5 text-amber-ink fill-current" />
                  {consultant.rating} ({consultant.sessionsCompleted} sessions)
                </span>
                {consultant.almaMater && (
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-indigo-ink" />
                    {consultant.almaMater}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-ink" />
                  Replies ~{consultant.responseSlaHours || 12}h
                </span>
                <span className="inline-flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" />
                  {(consultant.languages || ["English"]).join(", ")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="px-6 py-5 overflow-y-auto flex-1 space-y-6">
          {/* About Narrative */}
          <section className="space-y-2">
            <h4 className="text-[11px] font-mono uppercase tracking-widest text-ink-subtle font-semibold">
              About
            </h4>
            <p className="text-sm text-ink leading-relaxed">{consultant.bio}</p>
          </section>

          {/* Match Rationale Pills (Clean, airy inline items) */}
          {consultant.matchReasons?.length > 0 && (
            <section className="space-y-2.5">
              <h4 className="text-[11px] font-mono uppercase tracking-widest text-ink-subtle font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-ink" />
                <span>Why Recommended For You</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {consultant.matchReasons.map((reason, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-soft/60 text-emerald-ink text-xs font-medium"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{humanizeConsultText(reason)}</span>
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Focus Areas */}
          <section className="space-y-2.5">
            <h4 className="text-[11px] font-mono uppercase tracking-widest text-ink-subtle font-semibold">
              Focus Areas
            </h4>
            <div className="flex flex-wrap gap-2">
              {(consultant.specialties || []).map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-lg bg-surface-2 text-xs font-medium text-ink"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>

          {/* Interactive Slot Selection */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-mono uppercase tracking-widest text-ink-subtle font-semibold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-ink" />
                <span>Select a 1:1 Time Slot (IST)</span>
              </h4>
              <span className="text-[11px] font-mono text-ink-muted">
                {consultant.sessionDurationMins || 30} min call
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {slots.map((slot, idx) => {
                const selected = idx === selectedSlotIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedSlotIdx(idx)}
                    className={`px-3.5 py-2.5 rounded-xl text-left transition-all cursor-pointer border ${
                      selected
                        ? "bg-indigo-soft/70 border-indigo-accent text-ink shadow-xs"
                        : "bg-surface-2/70 border-line hover:border-line-strong text-ink-muted hover:text-ink"
                    }`}
                  >
                    <div className="text-xs font-heading font-semibold text-ink">
                      {slot.dayLabel}
                    </div>
                    <div className="text-[11px] font-mono mt-0.5">{slot.timeSlot}</div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sticky Conversion Footer */}
        <div className="px-6 py-4 bg-surface-2/60 border-t border-line flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <div className="text-[11px] font-mono text-ink-muted uppercase tracking-wider">
              {hasActiveThread ? "Active Discovery Thread" : freeEligible ? "1st Chat Free Pass" : "Session Rate"}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              {freeEligible ? (
                <>
                  <span className="text-base font-heading font-bold text-emerald-ink">₹0 Free</span>
                  <span className="text-xs font-mono line-through text-ink-subtle">
                    ₹{consultant.liveCallPriceInr}
                  </span>
                </>
              ) : (
                <span className="text-sm font-heading font-bold text-ink">
                  ₹{consultant.asyncAuditPriceInr} Audit · ₹{consultant.liveCallPriceInr} Live
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <GpButton
              variant="secondary"
              size="md"
              icon={false}
              onClick={() => {
                onClose();
                onStartChat(consultant);
              }}
            >
              <MessageSquare className="w-4 h-4 text-indigo-ink" />
              <span>{hasActiveThread ? "Open Chat" : quota?.firstChatFree ? "Start Free Chat" : "Message"}</span>
            </GpButton>
            <GpButton
              variant="indigo"
              size="md"
              icon={false}
              onClick={() => {
                onClose();
                onBookCall(consultant, selectedSlotIdx);
              }}
            >
              <Video className="w-4 h-4" />
              <span>{quota?.firstChatFree ? "Book Free 1:1" : "Book 1:1 Call"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </GpButton>
          </div>
        </div>
      </div>
    </div>
  );
}
