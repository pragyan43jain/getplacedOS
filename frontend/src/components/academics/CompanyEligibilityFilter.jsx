import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Building2,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Search,
  Filter,
  Briefcase,
  GraduationCap,
  Info,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import GpCard from "@/components/gp/GpCard";
import GpBadge from "@/components/gp/GpBadge";

import { COMPANY_BENCHMARK_PROFILES } from "@/services/canIApplyService";

const STATUS_CONFIG = {
  Eligible: {
    theme: "emerald",
    icon: CheckCircle2,
    badgeText: "Eligible",
  },
  Borderline: {
    theme: "amber",
    icon: AlertCircle,
    badgeText: "Borderline Gap",
  },
  Ineligible: {
    theme: "coral",
    icon: XCircle,
    badgeText: "Ineligible",
  },
};

function evaluateLocalEligibility(profile, filterTier = "All") {
  const userCgpa = Number(profile?.currentCgpa) || 0;
  const user10th = Number(profile?.tenthPercentage) || 0;
  const user12th = Number(profile?.twelfthPercentage) || 0;
  const userBacklogs = Number(profile?.activeBacklogs) || 0;
  const userHistoryBacklogs = Number(profile?.historyOfBacklogs) || 0;
  const userBranch = profile?.branch || "Computer Science & Engineering";

  let entries = Object.values(COMPANY_BENCHMARK_PROFILES);
  if (filterTier && filterTier !== "All") {
    entries = entries.filter((c) => c.tier.toLowerCase().includes(filterTier.toLowerCase()));
  }

  const results = entries.map((b) => {
    const cgpaPass = userCgpa >= b.minCgpa;
    const tenthPass = user10th >= b.minTenthPct;
    const twelfthPass = user12th >= b.minTwelfthPct;
    const backlogPass = userBacklogs <= b.maxActiveBacklogs;
    const historyBacklogPass = userHistoryBacklogs <= b.maxHistoryBacklogs;

    const branchPass =
      !b.allowedBranches ||
      b.allowedBranches.includes("All Branches") ||
      b.allowedBranches.includes("All Engineering Branches") ||
      b.allowedBranches.some((br) => userBranch.toLowerCase().includes(br.toLowerCase()));

    const isFullyEligible = cgpaPass && tenthPass && twelfthPass && backlogPass && historyBacklogPass && branchPass;
    const isBorderline = !isFullyEligible && userCgpa >= b.minCgpa - 0.4 && backlogPass;

    const gaps = [];
    if (!cgpaPass) gaps.push(`CGPA ${userCgpa} < Min ${b.minCgpa} (Gap: -${(b.minCgpa - userCgpa).toFixed(2)})`);
    if (!tenthPass) gaps.push(`10th ${user10th}% < Min ${b.minTenthPct}%`);
    if (!twelfthPass) gaps.push(`12th ${user12th}% < Min ${b.minTwelfthPct}%`);
    if (!backlogPass) gaps.push(`${userBacklogs} Active Backlogs > Allowed ${b.maxActiveBacklogs}`);
    if (!branchPass) gaps.push(`Branch ${userBranch} not in eligible list`);

    let status = "Ineligible";
    if (isFullyEligible) status = "Eligible";
    else if (isBorderline) status = "Borderline";

    return {
      company: b.name,
      tier: b.tier,
      avgPackageLpa: b.avgPackageLpa,
      status,
      isEligible: isFullyEligible,
      isBorderline,
      criteria: {
        minCgpa: b.minCgpa,
        preferredCgpa: b.preferredCgpa,
        minTenthPct: b.minTenthPct,
        minTwelfthPct: b.minTwelfthPct,
        maxActiveBacklogs: b.maxActiveBacklogs,
        allowedBranches: b.allowedBranches,
      },
      userValues: {
        cgpa: userCgpa,
        tenth: user10th,
        twelfth: user12th,
        activeBacklogs: userBacklogs,
        branch: userBranch,
      },
      passFlags: {
        cgpa: cgpaPass,
        tenth: tenthPass,
        twelfth: twelfthPass,
        backlogs: backlogPass,
        branch: branchPass,
      },
      gaps,
      notes: `Standard criteria for ${b.name}. Strict cutoff enforced by campus recruitment team.`,
    };
  });

  const eligibleCount = results.filter((r) => r.status === "Eligible").length;
  const borderlineCount = results.filter((r) => r.status === "Borderline").length;
  const ineligibleCount = results.filter((r) => r.status === "Ineligible").length;

  return {
    totalEvaluated: results.length,
    eligibleCount,
    borderlineCount,
    ineligibleCount,
    eligibilityRatePct: results.length > 0 ? Math.round((eligibleCount / results.length) * 100) : 0,
    companies: results,
  };
}

export default function CompanyEligibilityFilter({
  academicData,
  currentCgpa,
  tenthPercentage,
  twelfthPercentage,
  activeBacklogs,
}) {
  const [companiesData, setCompaniesData] = useState(null);
  const [filterTier, setFilterTier] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEligibility = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${NODE_API_URL}/api/academics/eligibility?tier=${filterTier}`,
          { withCredentials: true }
        );
        if (res.data && res.data.companies) {
          setCompaniesData(res.data);
        } else {
          const fallback = evaluateLocalEligibility(
            {
              currentCgpa: currentCgpa ?? academicData?.currentCgpa,
              tenthPercentage: tenthPercentage ?? academicData?.tenthPercentage,
              twelfthPercentage: twelfthPercentage ?? academicData?.twelfthPercentage,
              activeBacklogs: activeBacklogs ?? academicData?.activeBacklogs,
              branch: academicData?.branch,
            },
            filterTier
          );
          setCompaniesData(fallback);
        }
      } catch (err) {
        console.warn("Could not fetch company eligibility, using fallback data:", err.message);
        const fallback = evaluateLocalEligibility(
          {
            currentCgpa: currentCgpa ?? academicData?.currentCgpa,
            tenthPercentage: tenthPercentage ?? academicData?.tenthPercentage,
            twelfthPercentage: twelfthPercentage ?? academicData?.twelfthPercentage,
            activeBacklogs: activeBacklogs ?? academicData?.activeBacklogs,
            branch: academicData?.branch,
          },
          filterTier
        );
        setCompaniesData(fallback);
      } finally {
        setLoading(false);
      }
    };

    fetchEligibility();
  }, [filterTier, academicData, currentCgpa, tenthPercentage, twelfthPercentage, activeBacklogs]);

  const companies = companiesData?.companies || [];

  const filteredCompanies = companies.filter((c) => {
    const matchesSearch =
      c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tier.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <GpCard
      theme="surface"
      shadow="default"
      className="p-6 md:p-8 space-y-6"
    >
      {/* ── Header & Stats ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-soft border border-blue-line flex items-center justify-center text-blue-ink shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <GpBadge theme="blue" size="sm">
                Drive Screening Matrix
              </GpBadge>
            </div>
            <h3 className="text-lg sm:text-xl font-heading font-bold text-ink tracking-tight mt-1">
              Company Academic Eligibility Screening
            </h3>
            <p className="text-xs text-ink-muted font-sans mt-0.5">
              Live matching against academic cutoff criteria for 35+ top recruiters
            </p>
          </div>
        </div>

        {companiesData && (
          <div className="self-start sm:self-auto">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-soft border border-emerald-line text-xs font-mono font-semibold text-emerald-ink">
              <ShieldCheck className="w-4 h-4" />
              {companiesData.eligibleCount} / {companiesData.totalEvaluated} Cleared ({companiesData.eligibilityRatePct}%)
            </span>
          </div>
        )}
      </div>

      {/* ── Filter and Search Bar ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Filter company name or tier (Google, Microsoft, FinTech, TCS)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-2 border border-line rounded-lg pl-10 pr-4 py-2 text-xs font-medium text-ink placeholder:text-ink-subtle focus:outline-none focus:bg-surface focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-colors"
          />
        </div>

        {/* Tier Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
          {["All", "Tier 1 Product", "FinTech", "Unicorn", "IT Services"].map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setFilterTier(tier)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border cursor-pointer ${
                filterTier === tier
                  ? "bg-cta text-cta-fg border-transparent font-semibold"
                  : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* ── Company Cards Grid ── */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-surface-2 border border-line rounded-xl space-y-3">
          <div className="w-8 h-8 border-2 border-line border-t-indigo-accent rounded-full animate-spin" />
          <p className="text-xs font-medium text-ink-muted">
            Evaluating academic criteria against company benchmarks...
          </p>
        </div>
      ) : filteredCompanies.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-surface-2 border border-dashed border-line-strong rounded-xl text-center space-y-2">
          <AlertCircle className="w-8 h-8 text-ink-subtle" />
          <h4 className="text-sm font-heading font-semibold text-ink">No Companies Found</h4>
          <p className="text-xs text-ink-muted font-sans max-w-sm">
            No company criteria match your search &quot;{searchQuery}&quot; in the &quot;{filterTier}&quot; tier. Try adjusting your search query or selecting &quot;All&quot;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCompanies.map((item) => {
            const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.Ineligible;
            const IconComp = cfg.icon;

            return (
              <div
                key={item.company}
                className="group bg-surface border border-line hover:border-line-strong rounded-xl p-5 shadow-[var(--gp-shadow-sm)] hover:bg-surface-2/40 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top: Name & Status */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h4 className="text-base font-heading font-semibold text-ink tracking-tight group-hover:text-indigo-ink transition-colors">
                        {item.company}
                      </h4>
                      <span className="text-xs text-ink-muted font-mono">
                        {item.tier} · {item.avgPackageLpa} LPA CTC
                      </span>
                    </div>

                    <GpBadge theme={cfg.theme} size="sm">
                      <IconComp className="w-3.5 h-3.5 mr-1" />
                      {cfg.badgeText}
                    </GpBadge>
                  </div>

                  {/* Criteria Grid */}
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-line text-xs font-mono">
                    <div className="p-2.5 rounded-lg bg-surface-2 border border-line">
                      <span className="text-[10px] text-ink-subtle uppercase block mb-0.5 font-sans">
                        Min CGPA
                      </span>
                      <span
                        className={`font-semibold ${
                          item.passFlags.cgpa ? "text-ink" : "text-coral-ink"
                        }`}
                      >
                        {item.criteria.minCgpa} (You: {item.userValues.cgpa})
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-surface-2 border border-line">
                      <span className="text-[10px] text-ink-subtle uppercase block mb-0.5 font-sans">
                        10th / 12th Cutoff
                      </span>
                      <span
                        className={`font-semibold ${
                          item.passFlags.tenth && item.passFlags.twelfth
                            ? "text-ink"
                            : "text-coral-ink"
                        }`}
                      >
                        {item.criteria.minTenthPct}% / {item.criteria.minTwelfthPct}%
                      </span>
                    </div>
                  </div>

                  {/* Gaps or Notes */}
                  {item.gaps.length > 0 ? (
                    <div className="mt-3 p-3 rounded-lg bg-coral-soft border border-coral-line text-xs text-coral-ink">
                      <span className="font-heading font-semibold block mb-1">
                        Criteria Deficit:
                      </span>
                      <ul className="list-disc list-inside space-y-1 text-[11px] font-medium">
                        {item.gaps.map((g, idx) => (
                          <li key={idx}>{g}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="mt-3 p-2.5 rounded-lg bg-emerald-soft border border-emerald-line text-xs text-emerald-ink font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Meets all academic criteria</span>
                    </div>
                  )}
                </div>

                {/* Footer Note */}
                <p className="text-[11px] text-ink-muted mt-4 pt-3 border-t border-line line-clamp-2 leading-relaxed font-sans">
                  {item.notes}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </GpCard>
  );
}
