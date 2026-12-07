import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { Activity, RefreshCw, CheckCircle2, AlertTriangle, Cpu, ShieldCheck } from "lucide-react";
import { NODE_API_URL } from "@/config/api";

export default function SystemHealthPill() {
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("services"); // "services" | "architecture"
  const containerRef = useRef(null);

  const checkHealth = useCallback(async () => {
    setChecking(true);
    const start = performance.now();
    try {
      const res = await axios.get(`${NODE_API_URL}/api/health`, { timeout: 2500 });
      setHealth({
        nodeOk: true,
        nodeLatencyMs: Math.round(performance.now() - start),
        mongoOk: Boolean(res.data?.mongodb?.connected),
        pyOk: Boolean(res.data?.pythonEngine?.reachable),
        pyLatencyMs: res.data?.pythonEngine?.latencyMs ?? null,
        checkedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
    } catch {
      setHealth({
        nodeOk: false,
        nodeLatencyMs: null,
        mongoOk: false,
        pyOk: false,
        pyLatencyMs: null,
        checkedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    const id = setInterval(checkHealth, 60000);
    return () => clearInterval(id);
  }, [checkHealth]);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const upCount = health
    ? [health.nodeOk, health.mongoOk, health.pyOk].filter(Boolean).length
    : 0;
  const allUp = health && upCount === 3;

  return (
    <div ref={containerRef} className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="System Connectivity & Service Health"
        aria-expanded={open}
        className="gp-icon-pill inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full border border-line bg-surface-2 hover:border-line-strong text-[11px] font-mono font-medium text-ink-muted hover:text-ink cursor-pointer"
      >
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            !health
              ? "bg-ink-subtle animate-pulse"
              : allUp
                ? "bg-emerald-accent"
                : upCount > 0
                  ? "bg-amber-accent"
                  : "bg-coral-accent"
          }`}
        />
        <span className="relative z-10">{health ? `${upCount}/3` : "..."}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-xl bg-surface border border-line-strong shadow-[var(--gp-shadow-lg)] p-3.5 z-50 space-y-3">
          <div className="flex items-center justify-between border-b border-line pb-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <Activity className="w-3.5 h-3.5 text-indigo-ink" />
              <span>getPlacedOS Telemetry</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={checkHealth}
                disabled={checking}
                className="p-1 rounded-md hover:bg-surface-hover text-ink-muted hover:text-ink cursor-pointer"
                title="Re-check services"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-surface-2 border border-line">
            <button
              type="button"
              onClick={() => setActiveTab("services")}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                activeTab === "services"
                  ? "bg-surface text-ink shadow-xs border border-line"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Services ({upCount}/3)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("architecture")}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                activeTab === "architecture"
                  ? "bg-surface text-ink shadow-xs border border-line"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <Cpu className="w-3 h-3" />
              <span>Specs & Eval</span>
            </button>
          </div>

          {activeTab === "services" ? (
            <>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Node.js API (:3000)</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    {health?.nodeOk ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-ink" />
                        <span className="text-emerald-ink">{health.nodeLatencyMs}ms</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 text-coral-ink" />
                        <span className="text-coral-ink">Offline</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">MongoDB (:27017)</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    {health?.mongoOk ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-ink" />
                        <span className="text-emerald-ink">Connected</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 text-coral-ink" />
                        <span className="text-coral-ink">Disconnected</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Python FastAPI (:8000)</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    {health?.pyOk ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-ink" />
                        <span className="text-emerald-ink">
                          {health.pyLatencyMs !== null ? `${health.pyLatencyMs}ms` : "Online"}
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 text-coral-ink" />
                        <span className="text-coral-ink">Offline</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {health?.checkedAt && (
                <div className="pt-1.5 border-t border-line text-[10px] font-mono text-ink-subtle flex justify-between">
                  <span>Last health probe</span>
                  <span>{health.checkedAt}</span>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2 text-[11px]">
              <div className="p-2 rounded-lg bg-surface-2 border border-line space-y-1">
                <div className="flex items-center justify-between font-medium text-ink">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-ink" />
                    AI Coach Resilience
                  </span>
                  <span className="font-mono text-emerald-ink">18 Tools · 5 Tiers</span>
                </div>
                <p className="text-ink-muted leading-snug">
                  Cascade failover preserves 100% completion when upstream LLM endpoints return 503.
                </p>
              </div>

              <div className="p-2 rounded-lg bg-surface-2 border border-line space-y-1">
                <div className="flex items-center justify-between font-medium text-ink">
                  <span>Multi-Signal Calibration</span>
                  <span className="font-mono text-indigo-ink">36 Companies</span>
                </div>
                <p className="text-ink-muted leading-snug">
                  Provisional Guard prevents high-CGPA/zero-tech inflation; penalizes active backlogs.
                </p>
              </div>

              <div className="p-2 rounded-lg bg-surface-2 border border-line space-y-1">
                <div className="flex items-center justify-between font-medium text-ink">
                  <span>Multi-Factor ATS Engine</span>
                  <span className="font-mono text-emerald-ink">92 vs 33 TF-IDF</span>
                </div>
                <p className="text-ink-muted leading-snug">
                  Quantified XYZ impact scoring separates strong SWE resumes (92) from stuffed (72) &amp; weak (50).
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
