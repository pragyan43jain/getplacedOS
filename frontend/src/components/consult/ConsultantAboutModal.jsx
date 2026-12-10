import React from "react";
import {
  Star,
  Clock,
  GraduationCap,
  CheckCircle2,
  MessageSquare,
  Video,
  Sparkles,
  Globe,
  Building2,
} from "lucide-react";
import GpModal from "@/components/gp/GpModal";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";

/**
 * Detailed "About" modal opened when clicking any consultant card, displaying full bio,
 * credentials, match rationale, specialties, slots, and direct booking/chat CTAs.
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
  if (!consultant) return null;

  return (
    <GpModal
      isOpen={isOpen}
      onClose={onClose}
      title={`About ${consultant.name}`}
      subtitle={`${consultant.headline} • ${consultant.company}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Identity & Quick Metrics Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-surface-2 border border-line">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-indigo-soft border border-indigo-line flex items-center justify-center font-heading font-bold text-base text-indigo-ink shrink-0">
              {consultant.avatarInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-heading font-bold text-base text-ink">{consultant.name}</span>
                {consultant.isAlumni && (
                  <GpBadge theme="emerald" size="sm">
                    Alumni
                  </GpBadge>
                )}
                <GpBadge theme="indigo" size="sm">
                  {consultant.matchScore}% Match
                </GpBadge>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted mt-1 font-mono">
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {consultant.company} ({consultant.yearsExperience}+ yrs)
                </span>
                <span className="inline-flex items-center gap-1 text-ink">
                  <Star className="w-3.5 h-3.5 text-amber-ink fill-current" />
                  {consultant.rating} ({consultant.sessionsCompleted} sessions)
                </span>
              </div>
            </div>
          </div>

          <div className="text-right font-mono">
            {quota?.firstChatFree || hasActiveThread ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="line-through text-ink-subtle">₹{consultant.liveCallPriceInr}</span>
                <GpBadge theme="emerald" size="sm">
                  {hasActiveThread ? "Active Free Thread" : "1st Chat Free (₹0)"}
                </GpBadge>
              </div>
            ) : (
              <div className="text-xs font-semibold text-ink">
                ₹{consultant.asyncAuditPriceInr} Audit · ₹{consultant.liveCallPriceInr} Live
              </div>
            )}
          </div>
        </div>

        {/* About Section */}
        <div className="space-y-2">
          <h4 className="text-xs font-mono uppercase tracking-wider text-ink-muted font-semibold">
            About the Professional
          </h4>
          <p className="text-xs sm:text-sm text-ink leading-relaxed bg-surface-2/50 border border-line rounded-xl p-4">
            {consultant.bio}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-1">
            {consultant.almaMater && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-2 border border-line text-ink-muted">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-ink shrink-0" />
                <span className="truncate text-ink">{consultant.almaMater}</span>
              </div>
            )}
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-2 border border-line text-ink-muted">
              <Clock className="w-3.5 h-3.5 text-emerald-ink shrink-0" />
              <span className="text-ink">Replies in ~{consultant.responseSlaHours || 12}h</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-2 border border-line text-ink-muted">
              <Globe className="w-3.5 h-3.5 text-indigo-ink shrink-0" />
              <span className="truncate text-ink">
                {(consultant.languages || ["English"]).join(", ")}
              </span>
            </div>
          </div>
        </div>

        {/* Readiness Match Rationale */}
        {consultant.matchReasons?.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-ink-muted font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-ink" />
              <span>Why Recommended For Your Profile</span>
            </h4>
            <div className="space-y-1.5">
              {consultant.matchReasons.map((reason, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 text-xs text-emerald-ink bg-emerald-soft/50 border border-emerald-line/70 rounded-lg px-3 py-2"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Specialties & Upcoming Slots */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-ink-muted font-semibold">
              Specialties & Topics
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {(consultant.specialties || []).map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-md bg-surface-2 border border-line text-xs font-mono text-ink"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-ink-muted font-semibold">
              Next Available Slots (IST)
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {(consultant.availableSlots || []).map((slot, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-md bg-surface-2 border border-line text-xs font-mono text-ink-muted"
                >
                  {slot.dayLabel} · {slot.timeSlot}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Direct Action Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-line">
          <GpButton variant="secondary" size="sm" icon={false} onClick={onClose}>
            Close
          </GpButton>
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
            <span>{hasActiveThread ? "Continue Chat" : quota?.firstChatFree ? "Start Free Chat (₹0)" : "Message Mentor"}</span>
          </GpButton>
          <GpButton
            variant="indigo"
            size="md"
            icon={false}
            onClick={() => {
              onClose();
              onBookCall(consultant);
            }}
          >
            <Video className="w-4 h-4" />
            <span>{quota?.firstChatFree ? "Book 1st Free 1:1" : "Book 1:1 / Audit"}</span>
          </GpButton>
        </div>
      </div>
    </GpModal>
  );
}
