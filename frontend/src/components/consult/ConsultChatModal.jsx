import React, { useState, useEffect } from "react";
import { Send, Sparkles, Lock, Unlock, CheckCircle2, Briefcase } from "lucide-react";
import GpModal from "@/components/gp/GpModal";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";

/**
 * Interactive Advisor Chat drawer/modal enforcing First-Chat-Free quota & Pro/Promo unlock.
 */
export default function ConsultChatModal({
  isOpen,
  onClose,
  consultant,
  existingThread,
  quota,
  onSendMessage,
  onBookFullCall,
  sending,
}) {
  const [message, setMessage] = useState("");
  const [topic, setTopic] = useState("Career Strategy");
  const [promoCode, setPromoCode] = useState("");
  const [upgradePrompt, setUpgradePrompt] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isOpen) {
      setMessage("");
      setUpgradePrompt(null);
      setErrorMsg("");
      setPromoCode("");
      if (existingThread?.topic) {
        setTopic(existingThread.topic);
      }
    }
  }, [isOpen, existingThread, consultant?.slug]);

  if (!consultant) return null;

  const messages = existingThread?.messages || [];
  const isExistingThread = Boolean(existingThread);
  const isFreeEligible = isExistingThread || Boolean(quota?.firstChatFree);

  const handleSubmit = async (e, options = {}) => {
    if (e) e.preventDefault();
    const textToSend = (options.overrideMessage || message).trim();
    if (!textToSend) return;

    setErrorMsg("");
    try {
      await onSendMessage({
        consultantId: consultant._id || consultant.slug,
        message: textToSend,
        topic,
        promoCode: options.promoCode ?? promoCode,
        confirmProPass: Boolean(options.confirmProPass),
      });
      setMessage("");
      setUpgradePrompt(null);
    } catch (err) {
      const data = err?.response?.data;
      if (err?.response?.status === 402 || data?.requiresUpgrade) {
        setUpgradePrompt({
          pendingMessage: textToSend,
          listPriceInr: data?.listPriceInr || consultant.liveCallPriceInr || 499,
          promoHint: data?.promoHint || "CAMPUS100",
        });
      } else {
        setErrorMsg(data?.message || err.message || "Could not send message.");
      }
    }
  };

  return (
    <GpModal
      isOpen={isOpen}
      onClose={onClose}
      title={`Consult Chat · ${consultant.name}`}
      subtitle={`${consultant.headline} • ${consultant.company}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Quota & Readiness Brief Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-surface-2 border border-line">
          <div className="flex items-center gap-2">
            {isFreeEligible ? (
              <GpBadge theme="emerald" size="sm" dot>
                {isExistingThread ? "Active Free Thread" : "1st Chat Free Pass Applied (₹0)"}
              </GpBadge>
            ) : (
              <GpBadge theme="amber" size="sm">
                Free Quota Used • ₹{consultant.liveCallPriceInr || 499} Pro Chat
              </GpBadge>
            )}
            <span className="text-xs text-ink-muted font-mono">
              SLA ~{consultant.responseSlaHours || 12}h
            </span>
          </div>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={isExistingThread}
            className="text-xs font-mono bg-surface text-ink border border-line rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-accent"
          >
            <option value="Career Strategy">Career Strategy</option>
            <option value="Resume & ATS Audit">Resume & ATS Audit</option>
            <option value="Mock System Design / Code Review">System Design / Code Review</option>
            <option value="HR & Offer Negotiation">HR & Offer Negotiation</option>
            <option value="Placement vs Masters">Placement vs Masters</option>
          </select>
        </div>

        {/* Starter Prompts when empty */}
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-ink" />
              <span>Your Readiness Telemetry Will Be Auto-Shared • Quick Starters:</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {(consultant.sampleStarterPrompts || []).slice(0, 3).map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(prompt)}
                  className="text-left text-xs px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-hover border border-line text-ink transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Chat History */}
        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="p-5 rounded-xl bg-surface-2/60 border border-dashed border-line text-center text-xs text-ink-muted">
              Start your discovery chat with <span className="text-ink font-semibold">{consultant.name}</span>. Your first new advisor thread is completely free (`₹0`).
            </div>
          ) : (
            messages.map((msg, i) => {
              const isStudent = msg.sender === "student";
              return (
                <div
                  key={i}
                  className={`p-3.5 rounded-xl text-xs sm:text-sm leading-relaxed border ${
                    isStudent
                      ? "bg-indigo-soft/60 border-indigo-line text-ink ml-6"
                      : "bg-surface-2 border-line text-ink mr-6"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1 text-[11px] font-mono text-ink-muted">
                    <span className="font-semibold text-ink">
                      {isStudent ? "You (with Readiness Brief)" : `${consultant.name} • ${consultant.company}`}
                    </span>
                    {!isStudent && (
                      <span className="inline-flex items-center gap-1 text-emerald-ink">
                        <CheckCircle2 className="w-3 h-3" /> Verified Mentor
                      </span>
                    )}
                  </div>
                  <div className="whitespace-pre-line">{msg.content}</div>
                </div>
              );
            })
          )}
        </div>

        {/* Upgrade / Paywall Prompt when 1st Free Chat was already spent elsewhere */}
        {upgradePrompt && (
          <div className="p-4 rounded-xl bg-amber-soft/40 border border-amber-line space-y-3">
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-amber-ink shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-heading font-semibold text-ink">
                  First Free Chat Already Used — Unlock This New Mentor Thread
                </h4>
                <p className="text-xs text-ink-muted">
                  Your complimentary discovery chat was already used on an earlier advisor. Continue with a Pro Pass (`₹{upgradePrompt.listPriceInr}`) or enter campus promo code <span className="font-mono font-semibold text-ink">{upgradePrompt.promoHint}</span>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder={`Promo (try ${upgradePrompt.promoHint})`}
                className="flex-1 min-w-[160px] h-9 px-3 rounded-lg bg-surface border border-line-strong text-xs font-mono text-ink focus:outline-none focus:border-indigo-accent"
              />
              <GpButton
                size="sm"
                variant="emerald"
                icon={false}
                disabled={sending}
                onClick={() =>
                  handleSubmit(null, {
                    overrideMessage: upgradePrompt.pendingMessage,
                    promoCode: promoCode || upgradePrompt.promoHint,
                  })
                }
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Apply Promo (₹0)</span>
              </GpButton>
              <GpButton
                size="sm"
                variant="indigo"
                icon={false}
                disabled={sending}
                onClick={() =>
                  handleSubmit(null, {
                    overrideMessage: upgradePrompt.pendingMessage,
                    confirmProPass: true,
                  })
                }
              >
                <span>Unlock Pro Pass (₹{upgradePrompt.listPriceInr})</span>
              </GpButton>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="text-xs text-coral-ink bg-coral-soft border border-coral-line rounded-lg px-3 py-2">
            {errorMsg}
          </div>
        )}

        {/* Composer */}
        <form onSubmit={(e) => handleSubmit(e)} className="space-y-2.5 pt-2 border-t border-line">
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Ask ${consultant.name} about role prep, projects, resume impact, or interview strategy...`}
            className="w-full rounded-xl bg-surface-2 border border-line-strong px-3.5 py-2.5 text-xs sm:text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent resize-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookFullCall(consultant);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-ink hover:underline cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Need a 30-min Video Call or Async Audit instead?</span>
            </button>

            <GpButton type="submit" variant="indigo" size="sm" icon={false} disabled={sending || !message.trim()}>
              <Send className="w-3.5 h-3.5" />
              <span>{sending ? "Sending..." : isFreeEligible ? "Send Free Message" : "Send Message"}</span>
            </GpButton>
          </div>
        </form>
      </div>
    </GpModal>
  );
}
