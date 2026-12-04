import React, { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  ChevronDown,
  Sparkles,
  MapPin,
  Briefcase,
  Layers,
  DollarSign,
  TrendingUp,
  Tag,
  LayoutGrid,
  List,
} from "lucide-react";
import GpBadge from "@/components/gp/GpBadge";

export const ROLE_OPTIONS = [
  { id: "ALL", label: "All Roles" },
  { id: "Software Engineer", label: "Software Engineer" },
  { id: "Frontend", label: "Frontend" },
  { id: "Backend", label: "Backend" },
  { id: "Full Stack", label: "Full Stack" },
  { id: "Data & AI", label: "Data & AI / ML" },
  { id: "DevOps & Cloud", label: "DevOps & Cloud" },
  { id: "Internship", label: "Internships" },
];

export const LOCATION_OPTIONS = [
  { id: "ALL", label: "All Locations" },
  { id: "Remote", label: "Remote Only" },
  { id: "Bengaluru", label: "Bengaluru" },
  { id: "Hyderabad", label: "Hyderabad" },
  { id: "Delhi NCR", label: "Delhi NCR / Noida / Gurugram" },
  { id: "Pune", label: "Pune" },
  { id: "Mumbai", label: "Mumbai" },
];

export const WORK_MODE_OPTIONS = [
  { id: "ALL", label: "All Modes" },
  { id: "Remote", label: "Remote" },
  { id: "Hybrid", label: "Hybrid" },
  { id: "On-site", label: "On-site" },
];

export const EXPERIENCE_OPTIONS = [
  { id: "ALL", label: "All Experience" },
  { id: "Internship", label: "Internship" },
  { id: "Entry Level", label: "Entry Level (0-2 yrs)" },
  { id: "1-3 years", label: "1-3 years" },
];

export const SORT_OPTIONS = [
  { id: "recommended", label: "Recommended Fit" },
  { id: "match", label: "Highest Match %" },
  { id: "newest", label: "Recently Posted" },
  { id: "salary", label: "Highest Compensation" },
  { id: "experience", label: "Entry-Level Friendly" },
  { id: "company", label: "Company Name (A-Z)" },
];

export const POPULAR_SKILL_TAGS = [
  "Java",
  "React",
  "Python",
  "Go",
  "TypeScript",
  "Node.js",
  "Spring Boot",
  "AWS",
  "Kafka",
  "SQL",
  "Docker",
  "Kubernetes",
  "C++",
];

export default function JobFiltersBar({
  search,
  onSearchChange,
  role,
  onRoleChange,
  location,
  onLocationChange,
  workMode,
  onWorkModeChange,
  experience,
  onExperienceChange,
  sort,
  onSortChange,
  minSalary,
  onMinSalaryChange,
  selectedSkill = "ALL",
  onSelectSkill = () => {},
  viewMode = "grid",
  onViewModeChange = () => {},
  totalResults: _totalResults,
  onResetFilters,
  hasActiveFilters,
}) {
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  return (
    <div className="space-y-3">
      {/* Search Input Bar + Quick Sort + View Mode */}
      <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-line shadow-[var(--gp-shadow-sm)] space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Main Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by job title, company name, skills (e.g. Java, React, Go), or city..."
              className="w-full pl-10 pr-9 py-2.5 bg-surface-2 border border-line rounded-lg text-xs sm:text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:bg-surface focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-colors font-sans font-medium"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-subtle hover:text-ink cursor-pointer"
                aria-label="Clear Search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Dropdown & View Mode Toggle */}
          <div className="flex items-center gap-2">
            <div className="relative shrink-0 w-full sm:w-auto">
              <select
                value={sort}
                onChange={(e) => onSortChange(e.target.value)}
                className="w-full sm:w-auto appearance-none bg-surface-2 border border-line hover:border-line-strong text-ink text-xs font-medium py-2.5 pl-3.5 pr-8 rounded-lg focus:outline-none focus:border-indigo-accent transition-colors cursor-pointer font-sans"
              >
                {SORT_OPTIONS.map((s) => (
                  <option key={s.id} value={s.id} className="bg-surface text-ink">
                    Sort: {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-ink-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* View Mode Toggle Buttons (Grid vs List) */}
            <div className="hidden sm:flex items-center p-1 rounded-lg bg-surface-2 border border-line shrink-0">
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                aria-label="Grid View"
                title="Grid View"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-cta text-cta-fg font-semibold shadow-[var(--gp-shadow-sm)]"
                    : "text-ink-muted hover:text-ink hover:bg-surface-hover"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                aria-label="List View"
                title="List View"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-cta text-cta-fg font-semibold shadow-[var(--gp-shadow-sm)]"
                    : "text-ink-muted hover:text-ink hover:bg-surface-hover"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Filter Toggle Button */}
            <button
              type="button"
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="sm:hidden p-2.5 rounded-lg bg-surface-2 border border-line text-ink flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Toggle Filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Multi-facet Dropdown Row (Desktop & Expanded Mobile) */}
        <div
          className={`${
            showMobileFilters ? "flex" : "hidden sm:flex"
          } flex-wrap items-center gap-2 pt-3 border-t border-line`}
        >
          {/* Role Filter */}
          <div className="relative">
            <select
              value={role}
              onChange={(e) => onRoleChange(e.target.value)}
              className="appearance-none bg-surface-2 border border-line hover:border-line-strong text-ink text-xs font-medium py-2 pl-3 pr-7 rounded-lg focus:outline-none focus:border-indigo-accent transition-colors cursor-pointer font-sans"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r.id} value={r.id} className="bg-surface text-ink">
                  Role: {r.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-ink-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Location Filter */}
          <div className="relative">
            <select
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              className="appearance-none bg-surface-2 border border-line hover:border-line-strong text-ink text-xs font-medium py-2 pl-3 pr-7 rounded-lg focus:outline-none focus:border-indigo-accent transition-colors cursor-pointer font-sans"
            >
              {LOCATION_OPTIONS.map((loc) => (
                <option key={loc.id} value={loc.id} className="bg-surface text-ink">
                  Location: {loc.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-ink-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Work Mode Filter */}
          <div className="relative">
            <select
              value={workMode}
              onChange={(e) => onWorkModeChange(e.target.value)}
              className="appearance-none bg-surface-2 border border-line hover:border-line-strong text-ink text-xs font-medium py-2 pl-3 pr-7 rounded-lg focus:outline-none focus:border-indigo-accent transition-colors cursor-pointer font-sans"
            >
              {WORK_MODE_OPTIONS.map((wm) => (
                <option key={wm.id} value={wm.id} className="bg-surface text-ink">
                  Mode: {wm.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-ink-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Experience Filter */}
          <div className="relative">
            <select
              value={experience}
              onChange={(e) => onExperienceChange(e.target.value)}
              className="appearance-none bg-surface-2 border border-line hover:border-line-strong text-ink text-xs font-medium py-2 pl-3 pr-7 rounded-lg focus:outline-none focus:border-indigo-accent transition-colors cursor-pointer font-sans"
            >
              {EXPERIENCE_OPTIONS.map((exp) => (
                <option key={exp.id} value={exp.id} className="bg-surface text-ink">
                  Exp: {exp.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-ink-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Min Salary Filter */}
          <div className="relative">
            <select
              value={minSalary}
              onChange={(e) => onMinSalaryChange(Number(e.target.value))}
              className="appearance-none bg-surface-2 border border-line hover:border-line-strong text-ink text-xs font-medium py-2 pl-3 pr-7 rounded-lg focus:outline-none focus:border-indigo-accent transition-colors cursor-pointer font-sans"
            >
              <option value={0} className="bg-surface text-ink">Salary: Any</option>
              <option value={1000000} className="bg-surface text-ink">Salary: ₹10L+ / yr</option>
              <option value={1800000} className="bg-surface text-ink">Salary: ₹18L+ / yr</option>
              <option value={2400000} className="bg-surface text-ink">Salary: ₹24L+ / yr</option>
            </select>
            <ChevronDown className="w-3 h-3 text-ink-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* View Mode Toggle (Visible in Mobile Expanded View) */}
          <div className="flex sm:hidden items-center p-1 rounded-lg bg-surface-2 border border-line shrink-0">
            <button
              type="button"
              onClick={() => onViewModeChange("grid")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${
                viewMode === "grid" ? "bg-cta text-cta-fg font-semibold" : "text-ink-muted"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("list")}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${
                viewMode === "list" ? "bg-cta text-cta-fg font-semibold" : "text-ink-muted"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          {/* Reset Filters Pill */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-3 py-1.5 rounded-lg bg-coral-soft hover:bg-coral-accent/20 text-coral-ink border border-coral-line text-xs font-semibold transition-colors flex items-center gap-1.5 ml-auto cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Quick Skill Tags Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 no-scrollbar text-xs">
          <span className="text-[10px] font-mono font-semibold uppercase text-ink-muted tracking-wider shrink-0 mr-1 flex items-center gap-1">
            <Tag className="w-3 h-3 text-indigo-ink" />
            Skills:
          </span>
          <button
            type="button"
            onClick={() => onSelectSkill("ALL")}
            className={`px-2.5 py-1 rounded-full text-xs font-mono font-medium transition-colors shrink-0 border cursor-pointer ${
              selectedSkill === "ALL"
                ? "bg-cta text-cta-fg border-transparent font-semibold"
                : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
            }`}
          >
            All
          </button>
          {POPULAR_SKILL_TAGS.map((skill) => {
            const isSelected = selectedSkill === skill;
            return (
              <button
                key={skill}
                type="button"
                onClick={() => onSelectSkill(isSelected ? "ALL" : skill)}
                className={`px-2.5 py-1 rounded-full text-xs font-mono font-medium transition-colors shrink-0 border cursor-pointer ${
                  isSelected
                    ? "bg-cta text-cta-fg border-transparent font-semibold"
                    : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

