import React, { useState, useEffect } from "react";
import { Video, FileCheck2, ShieldCheck, Calendar, Sparkles, Tag, Lock } from "lucide-react";
import GpModal from "@/components/gp/GpModal";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";

/**
 * 1:1 Video Consult & Async Portfolio Audit booking modal with Readiness Brief preview
 * and First-Chat-Free / Pro Pass pricing transparency.
 */
export default function ConsultBookingModal({
  isOpen,
  onClose,
  consultant,
  quota,
  initialSlotIdx = 0,
  onLoadBrief,
  onConfirmBooking,
  submitting,
}) {
  const [sessionType, setSessionType] = useState("live_call");
  const [topic, setTopic] = useState("Career Strategy");
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);
  const [artifactUrl, setArtifactUrl] = useState("");
  const [studentNotes, setStudentNotes] = useState("");
  const [attachBrief, setAttachBrief] = useState(true);
  const [briefPreview, setBriefPreview] = useState(null);
  const [briefLoading, setBriefLoading] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [confirmProPass, setConfirmProPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen || !consultant) return;
    setSessionType("live_call");
    setTopic("Career Strategy");
    setSelectedSlotIdx(initialSlotIdx || 0);
    setArtifactUrl("");
    setStudentNotes("");
    setAttachBrief(true);
    setPromoCode("");
    setConfirmProPass(false);
    setErrorMsg("");

    let active = true;
    const load = async () => {
      if (!onLoadBrief) return;
      setBriefLoading(true);
      try {
        const brief = await onLoadBrief(consultant._id || consultant.slug, "Career Strategy");
        if (active) setBriefPreview(brief);
      } catch {
        // Non-fatal preview error
      } finally {
        if (active) setBriefLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isOpen, consultant, initialSlotIdx, onLoadBrief]);

  if (!consultant) return null;

  const slots = consultant.availableSlots?.length
    ? consultant.availableSlots
    : [{ dayLabel: "Tomorrow", timeSlot: "07:30 PM IST", timezone: "IST" }];
  const chosenSlot = slots[selectedSlotIdx] || slots[0];

  const listPrice =
    sessionType === "async_review"
      ? Number(consultant.asyncAuditPriceInr ?? 299)
      : Number(consultant.liveCallPriceInr ?? 499);
  const freeAvailable = Boolean(quota?.firstChatFree);
  const promoValid = promoCode.trim().toUpperCase() === "CAMPUS100";
  const finalPrice = freeAvailable || promoValid ? 0 : listPrice;

  const handleBook = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!freeAvailable && !promoValid && !confirmProPass) {
      setErrorMsg("Select Pro Pass confirmation or apply campus promo code CAMPUS100.");
      return;
    }

    try {
      await onConfirmBooking({
        consultantId: consultant._id || consultant.slug,
        sessionType,
        topic,
        scheduledDate: chosenSlot.dayLabel,
        timeSlot: chosenSlot.timeSlot,
        artifactUrl,
        studentNotes,
        agendaQuestions: briefPreview?.suggestedQuestions || [],
        attachReadinessBrief: attachBrief,
        promoCode: promoCode.trim(),
        confirmProPass: freeAvailable || promoValid ? false : confirmProPass,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err.message || "Could not complete booking.");
    }
  };

  return (
    <GpModal
      isOpen={isOpen}
      onClose={onClose}
      title={`Book Consult · ${consultant.name}`}
      subtitle={`${consultant.headline} • ${consultant.company}`}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleBook} className="space-y-4">
        {/* Session Mode Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSessionType("live_call")}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              sessionType === "live_call"
                ? "bg-indigo-soft/60 border-indigo-accent text-ink"
                : "bg-surface-2 border-line text-ink-muted hover:text-ink"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="inline-flex items-center gap-1.5 font-heading font-semibold text-xs sm:text-sm text-ink">
                <Video className="w-4 h-4 text-indigo-ink" />
                Live 1:1 Video Consult
              </span>
              <span className="font-mono text-xs font-semibold text-ink">
                {freeAvailable ? "₹0 Free" : `₹${consultant.liveCallPriceInr || 499}`}
              </span>
            </div>
            <p className="text-[11px] text-ink-muted">
              {consultant.sessionDurationMins || 30} min Jitsi Meet room + iCal invite + action plan
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSessionType("async_review")}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              sessionType === "async_review"
                ? "bg-indigo-soft/60 border-indigo-accent text-ink"
                : "bg-surface-2 border-line text-ink-muted hover:text-ink"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="inline-flex items-center gap-1.5 font-heading font-semibold text-xs sm:text-sm text-ink">
                <FileCheck2 className="w-4 h-4 text-emerald-ink" />
                Async 48h Portfolio Audit
              </span>
              <span className="font-mono text-xs font-semibold text-ink">
                {freeAvailable ? "₹0 Free" : `₹${consultant.asyncAuditPriceInr || 299}`}
              </span>
            </div>
            <p className="text-[11px] text-ink-muted">
              Drop resume / GitHub / blocker for a structured written teardown
            </p>
          </button>
        </div>

        {/* Topic + Slot / Artifact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-semibold text-ink-muted">Consult Focus</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-surface-2 border border-line-strong text-xs sm:text-sm text-ink focus:outline-none focus:border-indigo-accent"
            >
              <option value="Career Strategy">Career Strategy</option>
              <option value="Resume & ATS Audit">Resume & ATS Audit</option>
              <option value="Mock System Design / Code Review">System Design / Code Review</option>
              <option value="HR & Offer Negotiation">HR & Offer Negotiation</option>
              <option value="Placement vs Masters">Placement vs Masters</option>
            </select>
          </div>

          {sessionType === "live_call" ? (
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-ink-muted flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Available Slot (IST)
              </label>
              <select
                value={selectedSlotIdx}
                onChange={(e) => setSelectedSlotIdx(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl bg-surface-2 border border-line-strong text-xs sm:text-sm text-ink focus:outline-none focus:border-indigo-accent"
              >
                {slots.map((s, idx) => (
                  <option key={idx} value={idx}>
                    {s.dayLabel} · {s.timeSlot}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-semibold text-ink-muted">
                GitHub / Resume / Portfolio URL
              </label>
              <input
                type="url"
                value={artifactUrl}
                onChange={(e) => setArtifactUrl(e.target.value)}
                placeholder="https://github.com/you/project or Drive PDF"
                className="w-full h-10 px-3 rounded-xl bg-surface-2 border border-line-strong text-xs sm:text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent"
              />
            </div>
          )}
        </div>

        {/* Auto-Attach Readiness Brief */}
        <div className="p-3.5 rounded-xl bg-surface-2 border border-line space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-heading font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={attachBrief}
                onChange={(e) => setAttachBrief(e.target.checked)}
                className="rounded border-line-strong accent-indigo-600"
              />
              <span>Auto-Attach My getPlaced Readiness Brief</span>
            </label>
            <GpBadge theme="indigo" size="sm">
              <Sparkles className="w-3 h-3" /> Saves 10 mins
            </GpBadge>
          </div>

          {attachBrief && (
            <div className="text-xs text-ink-muted space-y-1.5 pt-1 border-t border-line/70">
              {briefLoading ? (
                <span>Compiling your readiness snapshot...</span>
              ) : briefPreview?.readinessSnapshot ? (
                <>
                  <div className="flex flex-wrap gap-2 font-mono text-[11px] text-ink">
                    <span className="px-2 py-0.5 rounded bg-surface border border-line">
                      Target: {briefPreview.readinessSnapshot.targetRole}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-surface border border-line">
                      Readiness: {briefPreview.readinessSnapshot.overallReadinessScore}/100
                    </span>
                    <span className="px-2 py-0.5 rounded bg-surface border border-line">
                      LC: {briefPreview.readinessSnapshot.leetcodeSolved}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-surface border border-line">
                      GitHub: {briefPreview.readinessSnapshot.githubRepos} repos
                    </span>
                  </div>
                  {briefPreview.suggestedQuestions?.[0] && (
                    <p className="text-[11px] italic text-ink-muted">
                      Suggested Agenda: “{briefPreview.suggestedQuestions[0]}”
                    </p>
                  )}
                </>
              ) : (
                <span>Your verified CGPA, ATS Resume Score, and DSA gaps will be attached.</span>
              )}
            </div>
          )}
        </div>

        {/* Student Notes */}
        <div className="space-y-1.5">
          <label className="text-xs font-mono font-semibold text-ink-muted">
            Specific Blocker or Agenda Notes
          </label>
          <textarea
            rows={2}
            value={studentNotes}
            onChange={(e) => setStudentNotes(e.target.value)}
            placeholder="Share target company timelines, resume worries, or system design concepts you want reviewed..."
            className="w-full rounded-xl bg-surface-2 border border-line-strong px-3.5 py-2 text-xs sm:text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent resize-none"
          />
        </div>

        {/* Pricing Breakdown & Free / Promo Checkout */}
        <div className="p-4 rounded-xl bg-surface-2/80 border border-line-strong space-y-2.5">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Session Fee</span>
            <span className="font-mono text-ink">₹{listPrice}</span>
          </div>
          {freeAvailable ? (
            <div className="flex items-center justify-between text-xs text-emerald-ink font-medium">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> First Consult Free Pass Applied
              </span>
              <span className="font-mono">-₹{listPrice}</span>
            </div>
          ) : (
            <div className="space-y-2 pt-1 border-t border-line">
              <div className="flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-amber-ink shrink-0" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Optional campus promo (try CAMPUS100)"
                  className="flex-1 h-8 px-2.5 rounded-lg bg-surface border border-line text-xs font-mono text-ink focus:outline-none focus:border-indigo-accent"
                />
              </div>
              {!promoValid && (
                <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmProPass}
                    onChange={(e) => setConfirmProPass(e.target.checked)}
                    className="accent-indigo-600"
                  />
                  <span className="inline-flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-ink" /> Confirm Simulated Pro Session Pass (₹{listPrice}, no card billed in sandbox)
                  </span>
                </label>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-line text-sm font-heading font-bold text-ink">
            <span>Total Due Today</span>
            <span className="font-mono text-base text-emerald-ink">
              {finalPrice === 0 ? "₹0 (FREE)" : `₹${finalPrice}`}
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="text-xs text-coral-ink bg-coral-soft border border-coral-line rounded-lg px-3 py-2">
            {errorMsg}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <GpButton variant="secondary" size="sm" icon={false} onClick={onClose}>
            Cancel
          </GpButton>
          <GpButton type="submit" variant="indigo" size="md" disabled={submitting}>
            <span>
              {submitting
                ? "Confirming..."
                : finalPrice === 0
                  ? "Confirm Free Booking"
                  : `Book Pro Session (₹${finalPrice})`}
            </span>
          </GpButton>
        </div>
      </form>
    </GpModal>
  );
}
