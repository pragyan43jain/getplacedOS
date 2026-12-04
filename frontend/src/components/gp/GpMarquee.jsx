import React from "react";

export default function GpMarquee({
  items = [
    "DSA & System Design Tracks",
    "AI Placement Roadmap",
    "ATS Resume Optimizer",
    "Mock Interview Simulator",
    "Behavioral STAR Framework",
    "Company Recruiting Intelligence",
    "VTOP Academic Synchronization",
  ],
  className = "",
}) {
  const repeated = [...items, ...items];

  return (
    <div
      className={`relative w-full overflow-hidden bg-surface/60 text-ink-muted py-3 border-y border-line select-none group ${className}`}
    >
      <div className="flex w-max animate-gp-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none items-center gap-8 font-mono text-[11px] font-medium tracking-wider uppercase">
        {repeated.map((text, idx) => (
          <div key={idx} className="flex items-center gap-8 shrink-0">
            <span className="text-ink-muted group-hover:text-ink transition-colors">
              {text}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-ink/60" />
          </div>
        ))}
      </div>
    </div>
  );
}
