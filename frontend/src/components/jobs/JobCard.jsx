import React from "react";
import {
  MapPin,
  Clock,
  ExternalLink,
  Bookmark,
  Building2,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  Briefcase,
  ArrowRight,
} from "lucide-react";
import GpBadge from "@/components/gp/GpBadge";

export function formatJobSalary(job = {}) {
  if (
    job.salary &&
    typeof job.salary === "string" &&
    (job.salary.includes("₹") ||
      job.salary.includes("$") ||
      job.salary.includes("LPA") ||
      job.salary.includes("Competitive"))
  ) {
    return job.salary;
  }
  const min = job.minSalary ?? job.job_min_salary ?? job.salaryMin;
  const max = job.maxSalary ?? job.job_max_salary ?? job.salaryMax;
  const currency = job.salaryCurrency || job.job_salary_currency || "INR";
  const currencySymbol = currency === "USD" ? "$" : "₹";
  const period = job.salaryPeriod || job.job_salary_period || "year";
  const periodSuffix = period.toLowerCase().includes("hour")
    ? "/ hr"
    : period.toLowerCase().includes("month")
    ? "/ mo"
    : "/ year";

  if (min != null && max != null) {
    const minNum = Number(min);
    const maxNum = Number(max);
    if (!isNaN(minNum) && !isNaN(maxNum)) {
      if (minNum >= 100000 && currency === "INR") {
        const minL = (minNum / 100000).toFixed(minNum % 100000 === 0 ? 0 : 1);
        const maxL = (maxNum / 100000).toFixed(maxNum % 100000 === 0 ? 0 : 1);
        return `₹${minL}L - ₹${maxL}L / yr`;
      }
      return `${currencySymbol}${minNum.toLocaleString()} - ${currencySymbol}${maxNum.toLocaleString()} ${periodSuffix}`;
    }
  } else if (min != null || max != null) {
    const valNum = Number(min != null ? min : max);
    if (!isNaN(valNum)) {
      if (valNum >= 100000 && currency === "INR") {
        const valL = (valNum / 100000).toFixed(valNum % 100000 === 0 ? 0 : 1);
        return `₹${valL}L+ / yr`;
      }
      return `${currencySymbol}${valNum.toLocaleString()} ${periodSuffix}`;
    }
  }
  return job.salary || "Competitive CTC";
}

export default function JobCard({
  job = {},
  onSelect,
  onToggleSave,
  viewMode = "grid",
}) {
  const [hasImgError, setHasImgError] = React.useState(false);
  const employerName = job.company || job.employer_name || "Technology Company";
  const title = job.title || job.job_title || "Software Engineer";
  const companyLogo = job.companyLogo || job.employer_logo || "";
  const initial = (employerName.charAt(0) || "C").toUpperCase();
  const city = job.city || job.job_city || job.location || "Bengaluru";

  React.useEffect(() => {
    setHasImgError(false);
  }, [companyLogo]);

  const rawSkills = job.skills || job.job_required_skills || [];
  const skillsList = Array.isArray(rawSkills)
    ? rawSkills
    : typeof rawSkills === "string"
    ? rawSkills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const salary = formatJobSalary(job);

  const employmentType = job.employmentType || job.job_employment_type || "Full-time";
  const matchScore = job.matchScore != null ? job.matchScore : null;

  const getScoreBadgeTheme = (score) => {
    if (score == null) return "amber";
    if (score >= 80) return "emerald";
    if (score >= 65) return "blue";
    return "amber";
  };

  // LIST VIEW
  if (viewMode === "list") {
    return (
      <div
        onClick={() => onSelect(job)}
        className="group relative rounded-xl bg-surface border border-line hover:border-line-strong hover:bg-surface-hover/30 shadow-[var(--gp-shadow-sm)] p-4 transition-all cursor-pointer flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-surface-2 border border-line flex items-center justify-center font-heading font-bold text-sm text-indigo-ink shrink-0 overflow-hidden">
            {!hasImgError && companyLogo ? (
              <img
                src={companyLogo}
                alt={employerName}
                className="w-full h-full object-contain p-1 rounded-lg bg-white/95"
                onError={() => setHasImgError(true)}
              />
            ) : (
              <span className="font-heading font-bold text-base text-indigo-ink">{initial}</span>
            )}
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-ink group-hover:text-indigo-ink transition-colors truncate">
                {title}
              </h3>
              {matchScore != null ? (
                <GpBadge theme={getScoreBadgeTheme(matchScore)} size="sm">
                  {matchScore}% Match
                </GpBadge>
              ) : (
                <GpBadge theme="neutral" size="sm">
                  Add Skills to Match
                </GpBadge>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-ink-muted flex-wrap">
              <span className="font-medium text-ink">{employerName}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {city}
              </span>
              <span>•</span>
              <span className="font-mono">{salary}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(job);
            }}
            className="p-2 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            <Bookmark className={`w-3.5 h-3.5 ${job.isSaved ? "fill-indigo-ink text-indigo-ink" : ""}`} />
          </button>

          <button
            onClick={() => onSelect(job)}
            className="px-3.5 py-1.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // GRID VIEW
  return (
    <div
      onClick={() => onSelect(job)}
      className="group relative rounded-xl bg-surface border border-line hover:border-line-strong hover:bg-surface-hover/30 shadow-[var(--gp-shadow-sm)] p-5 transition-all cursor-pointer flex flex-col justify-between space-y-4"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-surface-2 border border-line flex items-center justify-center font-heading font-bold text-sm text-indigo-ink shrink-0 overflow-hidden">
              {!hasImgError && companyLogo ? (
                <img
                  src={companyLogo}
                  alt={employerName}
                  className="w-full h-full object-contain p-1 rounded-lg bg-white/95"
                  onError={() => setHasImgError(true)}
                />
              ) : (
                <span className="font-heading font-bold text-base text-indigo-ink">{initial}</span>
              )}
            </div>

            <div className="min-w-0">
              <div className="text-xs font-semibold text-ink truncate">{employerName}</div>
              <div className="text-[11px] text-ink-muted flex items-center gap-1">
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{city}</span>
              </div>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(job);
            }}
            className="p-1.5 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover text-ink-muted hover:text-ink transition-colors cursor-pointer shrink-0"
          >
            <Bookmark className={`w-3.5 h-3.5 ${job.isSaved ? "fill-indigo-ink text-indigo-ink" : ""}`} />
          </button>
        </div>

        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-ink group-hover:text-indigo-ink transition-colors line-clamp-1">
            {title}
          </h3>
          <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
            {job.description || "Exciting opportunity to build scalable systems with modern technologies."}
          </p>
        </div>

        {/* Skills Tag Pills */}
        {skillsList.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {skillsList.slice(0, 3).map((skill, i) => (
              <span
                key={i}
                className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-surface-2 border border-line text-ink-muted"
              >
                {skill}
              </span>
            ))}
            {skillsList.length > 3 && (
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded-md text-ink-subtle">
                +{skillsList.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Meta & Score */}
      <div className="pt-3 border-t border-line flex items-center justify-between text-xs">
        <div>
          <span className="font-mono font-semibold text-ink block text-xs">
            {salary}
          </span>
          <span className="text-[10px] text-ink-subtle">{employmentType}</span>
        </div>

        {matchScore != null ? (
          <GpBadge theme={getScoreBadgeTheme(matchScore)} size="sm">
            {matchScore}% Match
          </GpBadge>
        ) : (
          <div className="flex items-center gap-2">
            <GpBadge theme="neutral" size="sm">
              Uncalibrated
            </GpBadge>
            <span className="text-xs font-medium text-indigo-ink flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              <span>Details</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
