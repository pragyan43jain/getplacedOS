import React, { useState } from "react";
import { Link } from "react-router-dom";
import { SUPPORT_EMAIL } from "@/config/api";
import { getCtaHref } from "@/utils/authUtils";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 4000);
      setEmail("");
    }
  };

  return (
    <footer className="w-full bg-surface/60 text-ink pt-14 pb-10 border-t border-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-left">
          {/* Brand & Mission */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-cta text-cta-fg flex items-center justify-center font-mono font-bold text-xs">
                GP
              </div>
              <span className="text-base font-heading font-bold text-ink tracking-tight">
                get<span className="text-indigo-ink">Placed</span>
              </span>
            </div>

            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed max-w-sm">
              The developer-native career operating system for engineering students. Master DSA, polish resumes, simulate interviews, and monitor academic readiness.
            </p>

            {/* Newsletter */}
            <form onSubmit={handleSubscribe} className="pt-1 max-w-sm flex gap-2">
              <input
                type="email"
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 bg-surface-2 border border-line rounded-lg px-3 py-2 text-xs text-ink placeholder-ink-subtle focus:outline-none focus:border-indigo-accent transition-colors"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </button>
            </form>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 space-y-2.5 text-xs">
            <h4 className="font-mono font-semibold uppercase tracking-wider text-ink-subtle text-[11px]">
              Platform
            </h4>
            <ul className="space-y-2 text-ink-muted">
              <li>
                <Link to={getCtaHref("general", "login", "/app")} className="hover:text-ink transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to={getCtaHref("coding", "login", "/app/coding")} className="hover:text-ink transition-colors">
                  Coding Workspace
                </Link>
              </li>
              <li>
                <Link to={getCtaHref("sheets", "login", "/app/sheets")} className="hover:text-ink transition-colors">
                  DSA Sheets (28)
                </Link>
              </li>
              <li>
                <Link to={getCtaHref("resume", "login", "/app/resume")} className="hover:text-ink transition-colors">
                  Resume ATS
                </Link>
              </li>
              <li>
                <Link to={getCtaHref("interview", "login", "/app/interview")} className="hover:text-ink transition-colors">
                  Mock Interviews
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-xs">
            <h4 className="font-mono font-semibold uppercase tracking-wider text-ink-subtle text-[11px]">
              Intelligence
            </h4>
            <ul className="space-y-2 text-ink-muted">
              <li>
                <Link to={getCtaHref("jobs", "login", "/app/jobs")} className="hover:text-ink transition-colors">
                  Jobs Market
                </Link>
              </li>
              <li>
                <Link to={getCtaHref("role_fit", "login", "/app/role-fit")} className="hover:text-ink transition-colors">
                  Role Fit AI
                </Link>
              </li>
              <li>
                <Link to={getCtaHref("can_i_apply", "login", "/app/can-i-apply")} className="hover:text-ink transition-colors">
                  Can I Apply?
                </Link>
              </li>
              <li>
                <Link to={getCtaHref("academics", "login", "/app/academics")} className="hover:text-ink transition-colors">
                  Academics
                </Link>
              </li>
              <li>
                <Link to={getCtaHref("academics", "login", "/app/vtop")} className="hover:text-ink transition-colors">
                  VTOP Sync
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-xs">
            <h4 className="font-mono font-semibold uppercase tracking-wider text-ink-subtle text-[11px]">
              Policies & Support
            </h4>
            <ul className="space-y-2 text-ink-muted">
              <li>
                <Link to="/privacy" className="hover:text-ink transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-ink transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-ink transition-colors">
                  Contact Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-subtle font-mono">
          <span>&copy; {new Date().getFullYear()} getPlaced Career OS.</span>
          <span className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-accent" />
            <span>Encrypted candidate intelligence enclave</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
