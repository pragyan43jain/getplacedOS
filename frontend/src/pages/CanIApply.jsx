import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Building2,
  Briefcase,
  ExternalLink,
  ArrowRight,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Layers,
  Code2,
  FileText,
  BrainCog,
  GraduationCap,
  FolderGit2,
  TrendingUp,
  BookOpen,
  Compass,
  Check,
  Flame,
  Search,
  RefreshCw,
  Award,
  Clock,
  HelpCircle,
  Sliders,
  Globe,
  Database,
  ArrowUpRight,
  X,
  Plus,
} from "lucide-react";
import { NODE_API_URL, PY_API_URL } from "@/config/api";
import {
  POPULAR_COMPANIES,
  POPULAR_ROLES,
  evaluateApplicationReadiness,
} from "@/services/canIApplyService";
import GpCard from "@/components/gp/GpCard";
import GpBadge from "@/components/gp/GpBadge";
import GpButton from "@/components/gp/GpButton";
import CompanyLogo from "@/components/common/CompanyLogo";
import { isSupportedCompany, CURATED_COMPANIES } from "@/data/curatedCompanies";

/**
 * Theme-styled Searchable Combobox with retro 2px border and hard drop shadow
 */
function GpCombobox({
  id,
  name,
  value = "",
  onChange,
  options = [],
  placeholder = "Select or type...",
  label,
  required = false,
  error,
  icon: Icon,
  quickSuggestions = [],
  customPromptPrefix = "Use",
  helperText,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(value || "");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setSearchQuery(value || "");
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        if (searchQuery.trim() !== (value || "")) {
          if (!searchQuery.trim()) {
            onChange("");
          } else {
            onChange(searchQuery.trim());
          }
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [searchQuery, value, onChange]);

  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  const isExactMatch = options.some(
    (option) => option.toLowerCase() === searchQuery.toLowerCase().trim()
  );

  const showCustomOption = searchQuery.trim().length > 0 && !isExactMatch;
  const totalItemsCount = (showCustomOption ? 1 : 0) + filteredOptions.length;

  const handleSelect = (selectedValue) => {
    onChange(selectedValue);
    setSearchQuery(selectedValue);
    setIsOpen(false);
    if (inputRef.current) {
      inputRef.current.blur();
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    setIsOpen(true);
    setHighlightedIndex(0);
  };

  const handleInputFocus = () => {
    setIsOpen(true);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        setIsOpen(true);
        e.preventDefault();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % (totalItemsCount || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex(
        (prev) => (prev - 1 + (totalItemsCount || 1)) % (totalItemsCount || 1)
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (showCustomOption && highlightedIndex === 0) {
        handleSelect(searchQuery.trim());
      } else {
        const optionIndex = showCustomOption
          ? highlightedIndex - 1
          : highlightedIndex;
        if (filteredOptions[optionIndex]) {
          handleSelect(filteredOptions[optionIndex]);
        } else if (searchQuery.trim()) {
          handleSelect(searchQuery.trim());
        }
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange("");
    setSearchQuery("");
    setIsOpen(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className="space-y-1.5 w-full" ref={containerRef}>
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor={id}
            className="text-ink-muted text-xs font-mono font-semibold uppercase tracking-wider flex items-center gap-1.5"
          >
            {Icon && <Icon className="w-3.5 h-3.5 text-indigo-ink" />}
            <span>{label}</span>
            {required && <span className="text-coral-ink">*</span>}
          </label>
          {helperText && (
            <span className="text-[11px] text-ink-subtle font-mono">
              {helperText}
            </span>
          )}
        </div>
      )}

      {/* Input container */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-subtle">
          <Search className="w-4 h-4" />
        </div>

        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          value={searchQuery}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className={`w-full h-10 pl-10 pr-14 rounded-lg bg-surface-2 border text-ink text-sm font-sans font-medium placeholder:text-ink-subtle focus:outline-none focus:bg-surface focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-colors ${
            error ? "border-coral-accent" : "border-line"
          }`}
        />

        <div className="absolute inset-y-0 right-0 pr-2 flex items-center gap-1">
          {searchQuery && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-ink-subtle hover:text-ink rounded hover:bg-surface-hover transition-colors cursor-pointer"
              title="Clear"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setIsOpen((prev) => !prev);
              if (!isOpen && inputRef.current) {
                inputRef.current.focus();
              }
            }}
            className="p-1 text-ink-subtle hover:text-ink rounded hover:bg-surface-hover transition-colors cursor-pointer"
            tabIndex={-1}
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-ink" : ""
              }`}
            />
          </button>
        </div>

        {/* Dropdown menu */}
        {isOpen && (
          <div className="absolute z-50 mt-1.5 w-full max-h-60 overflow-y-auto rounded-xl bg-surface border border-line-strong shadow-[var(--gp-shadow-lg)] py-1 text-sm font-sans">
            {/* Custom option prompt */}
            {showCustomOption && (
              <button
                type="button"
                onClick={() => handleSelect(searchQuery.trim())}
                className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between border-b border-line transition-colors cursor-pointer ${
                  highlightedIndex === 0
                    ? "bg-indigo-soft text-indigo-ink font-semibold"
                    : "hover:bg-surface-hover text-ink"
                }`}
              >
                <div className="flex items-center gap-2 truncate font-medium">
                  <Plus className="w-4 h-4 text-indigo-ink shrink-0" />
                  <span className="truncate">
                    {customPromptPrefix}{" "}
                    <strong className="text-ink font-semibold">
                      "{searchQuery.trim()}"
                    </strong>
                  </span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-soft text-indigo-ink border border-indigo-line uppercase font-mono font-semibold tracking-wider shrink-0 ml-2">
                  Custom
                </span>
              </button>
            )}

            {/* Filtered suggestions */}
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, idx) => {
                const itemIndex = showCustomOption ? idx + 1 : idx;
                const isSelected =
                  value.toLowerCase() === option.toLowerCase();
                const isHighlighted = highlightedIndex === itemIndex;

                const hasCompanyLogo = isSupportedCompany(option);
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleSelect(option)}
                    className={`w-full text-left px-3.5 py-2 flex items-center justify-between transition-colors cursor-pointer ${
                      isHighlighted
                        ? "bg-surface-2 text-ink font-medium"
                        : isSelected
                        ? "bg-indigo-soft text-indigo-ink font-semibold"
                        : "text-ink hover:bg-surface-hover"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {hasCompanyLogo && (
                        <CompanyLogo company={option} size="xs" bordered={false} className="bg-transparent" />
                      )}
                      <span className="truncate">{option}</span>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-indigo-ink shrink-0 ml-2" />
                    )}
                  </button>
                );
              })
            ) : !showCustomOption ? (
              <div className="px-3.5 py-3 text-center text-xs text-ink-muted">
                No matching options found.
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Quick suggestions pills */}
      {quickSuggestions && quickSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] text-ink-muted font-mono font-medium mr-1">
            Popular:
          </span>
          {quickSuggestions.map((item) => {
            const isSelected = value.toLowerCase() === item.toLowerCase();
            const hasLogo = isSupportedCompany(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => handleSelect(item)}
                className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-medium transition-colors border cursor-pointer ${
                  isSelected
                    ? "bg-cta text-cta-fg border-transparent font-semibold"
                    : "bg-surface-2 hover:bg-surface-hover text-ink-muted hover:text-ink border-line"
                }`}
              >
                {hasLogo && (
                  <CompanyLogo company={item} size="xs" bordered={false} className="bg-transparent" />
                )}
                <span>{item}</span>
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <p className="text-coral-ink text-xs font-medium mt-1">{error}</p>
      )}
    </div>
  );
}

export default function CanIApply() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Query parameter initializers
  const queryCompany = searchParams.get("company") || "";
  const queryRole = searchParams.get("role") || "";

  // Component State
  const [selectedCompany, setSelectedCompany] = useState(
    queryCompany || "Microsoft"
  );
  const [selectedRole, setSelectedRole] = useState(
    queryRole || "Software Development Engineer (SDE 1)"
  );

  const [userProfile, setUserProfile] = useState(null);
  const [academicProfile, setAcademicProfile] = useState(null);
  const [readinessData, setReadinessData] = useState(null);
  const [githubProfile, setGithubProfile] = useState(null);
  const [leetcodeProfile, setLeetCodeProfile] = useState(null);
  const [marketplaceJobs, setMarketplaceJobs] = useState([]);
  const [companyIntel, setCompanyIntel] = useState(null);

  const [loading, setLoading] = useState(true);
  const [expandedDimension, setExpandedDimension] = useState("eligibility"); // 'eligibility' | 'technical' | 'profile' | 'interview' | 'all'
  const [showOpeningsDrawer, setShowOpeningsDrawer] = useState(false);

  const containerRef = useRef(null);
  const resultsRef = useRef(null);

  // Fetch all user baseline profiles on mount
  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        const [
          profileRes,
          academicRes,
          readinessRes,
          githubRes,
          leetcodeRes,
          jobsRes,
        ] = await Promise.allSettled([
          axios.get(`${NODE_API_URL}/api/users/profile`, {
            withCredentials: true,
          }),
          axios.get(`${NODE_API_URL}/api/academics/profile`, {
            withCredentials: true,
          }),
          axios.get(`${NODE_API_URL}/api/readiness`, {
            withCredentials: true,
          }),
          axios.get(`${NODE_API_URL}/api/github/profile`, {
            withCredentials: true,
          }),
          axios.get(`${NODE_API_URL}/api/leetcode/profile`, {
            withCredentials: true,
          }),
          axios.get(`${NODE_API_URL}/api/jobs`, { withCredentials: true }),
        ]);

        if (profileRes.status === "fulfilled" && profileRes.value?.data) {
          const u = profileRes.value.data;
          setUserProfile(u);
          // If no company was specified in query, set to user's saved target company
          if (!queryCompany && u.targetCompany) {
            setSelectedCompany(u.targetCompany);
          }
          if (!queryRole && u.targetJobRole) {
            setSelectedRole(u.targetJobRole);
          }
        }

        if (
          academicRes.status === "fulfilled" &&
          academicRes.value?.data?.academic
        ) {
          setAcademicProfile(academicRes.value.data.academic);
        }

        if (readinessRes.status === "fulfilled" && readinessRes.value?.data) {
          setReadinessData(readinessRes.value.data);
        }

        if (githubRes.status === "fulfilled" && githubRes.value?.data?.profile) {
          setGithubProfile(githubRes.value.data.profile);
        }

        if (leetcodeRes.status === "fulfilled" && leetcodeRes.value?.data?.profile) {
          setLeetCodeProfile(leetcodeRes.value.data.profile);
        }

        if (jobsRes.status === "fulfilled" && jobsRes.value?.data?.jobs) {
          setMarketplaceJobs(jobsRes.value.data.jobs);
        }
      } catch (err) {
        console.warn(
          "Could not retrieve all candidate profiles for Can I Apply evaluation:",
          err
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [queryCompany, queryRole]);

  // Fetch Company Intelligence when company selection changes
  useEffect(() => {
    if (!selectedCompany) return;
    const fetchCompanyData = async () => {
      try {
        const res = await axios.get(`${PY_API_URL}/api/company/intelligence`, {
          params: { company: selectedCompany.trim() },
        });
        if (res.data) {
          setCompanyIntel(res.data);
        }
      } catch (err) {
        console.warn(
          "Could not fetch company intelligence for Can I Apply:",
          err?.message
        );
        setCompanyIntel(null);
      }
    };

    fetchCompanyData();
  }, [selectedCompany]);

  // Sync state with URL params
  const handleCompanyChange = (newCompany) => {
    setSelectedCompany(newCompany);
    setSearchParams(
      {
        company: newCompany,
        role: selectedRole,
      },
      { replace: true }
    );
  };

  const handleRoleChange = (newRole) => {
    setSelectedRole(newRole);
    setSearchParams(
      {
        company: selectedCompany,
        role: newRole,
      },
      { replace: true }
    );
  };

  // Run the 4-dimension application readiness engine
  const evaluation = useMemo(() => {
    return evaluateApplicationReadiness({
      targetCompany: selectedCompany,
      targetRole: selectedRole,
      userProfile,
      academicProfile,
      readinessData,
      githubProfile,
      leetcodeProfile,
      companyIntelligence: companyIntel,
    });
  }, [
    selectedCompany,
    selectedRole,
    userProfile,
    academicProfile,
    readinessData,
    githubProfile,
    leetcodeProfile,
    companyIntel,
  ]);

  // Filter open jobs in GetPlaced Jobs marketplace for selected employer
  const matchingMarketplaceJobs = useMemo(() => {
    if (!marketplaceJobs || marketplaceJobs.length === 0 || !selectedCompany)
      return [];
    const searchTarget = selectedCompany.toLowerCase().trim();
    return marketplaceJobs.filter((j) => {
      const comp = (j.company || "").toLowerCase();
      const compNorm = (j.companyNormalized || "").toLowerCase();
      return (
        comp.includes(searchTarget) ||
        searchTarget.includes(comp) ||
        compNorm.includes(searchTarget)
      );
    });
  }, [marketplaceJobs, selectedCompany]);

  // GSAP animations on update
  useGSAP(() => {
    if (resultsRef.current && !loading) {
      gsap.fromTo(
        resultsRef.current.querySelectorAll(".eval-card"),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: "power2.out" }
      );
    }
  }, [selectedCompany, selectedRole, loading]);

  const {
    decision,
    dimensions,
    topCriticalRisks,
    coveredStrengths,
    benchmark,
  } = evaluation;

  return (
    <div
      className="space-y-6 pb-20 font-sans text-ink"
      ref={containerRef}
    >
      {/* ========================================================================= */}
      {/* TOP NAVIGATION HEADER */}
      {/* ========================================================================= */}
      <div className="pb-4 border-b border-line">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-heading font-bold text-ink tracking-tight">
                  Can I Apply?
                </h1>
                <GpBadge theme="emerald" size="sm">
                  Placement Eligibility Engine
                </GpBadge>
              </div>
              <p className="text-xs text-ink-muted font-medium">
                Simulate your actual shortlisting probability against 35+ verified company recruitment rules.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <button
              type="button"
              onClick={() => navigate("/app/role-fit")}
              className="px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink border border-line font-medium transition-colors cursor-pointer"
            >
              Role Fit AI
            </button>
            <button
              type="button"
              onClick={() => navigate("/app/academics")}
              className="px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink border border-line font-medium transition-colors cursor-pointer"
            >
              Academics
            </button>
            <button
              type="button"
              onClick={() => navigate("/app/jobs")}
              className="px-3.5 py-1.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg font-semibold transition-colors cursor-pointer"
            >
              Jobs Market
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* HERO TITLE & TARGET COMPANY / ROLE SELECTOR BAR */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <div className="max-w-4xl space-y-2">
          <GpBadge theme="emerald" size="md">
            Eligibility &amp; Hiring Bar Engine
          </GpBadge>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-bold text-ink tracking-tight leading-[1.1]">
            Know before you apply: cutoffs, skills, and interview readiness.
          </h1>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Real-time audit across 4 distinct dimensions: Academic Cutoffs, DSA &amp; Technical Depth, GitHub &amp; ATS Profile, and Behavioral Interview bar.
          </p>
        </div>

        {/* Target Selector Command Suite */}
        <GpCard
          theme="surface"
          shadow="lg"
          className="p-5 sm:p-6 rounded-2xl space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-line">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-ink" />
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-ink">
                Target Company &amp; Role Calibration
              </span>
            </div>
            <span className="text-[11px] font-mono text-ink-muted">
              Calibrated against verified engineering hiring bars
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Target Company Selector */}
            <div>
              <GpCombobox
                id="target-company-select"
                name="targetCompany"
                label="Target Company"
                value={selectedCompany}
                onChange={handleCompanyChange}
                options={POPULAR_COMPANIES}
                placeholder="Select or type company (e.g. Google, Microsoft, Uber)..."
                icon={Building2}
                quickSuggestions={[
                  "Microsoft",
                  "Google",
                  "Amazon",
                  "Uber",
                  "Atlassian",
                  "Stripe",
                  "Razorpay",
                ]}
                customPromptPrefix="Evaluate for"
                helperText="Switch to any company to recalculate"
              />
            </div>

            {/* Target Role Selector */}
            <div>
              <GpCombobox
                id="target-role-select"
                name="targetRole"
                label="Target Job Role"
                value={selectedRole}
                onChange={handleRoleChange}
                options={POPULAR_ROLES}
                placeholder="Select or type role (e.g. SDE 1, Frontend, Backend)..."
                icon={Briefcase}
                quickSuggestions={[
                  "Software Development Engineer (SDE 1)",
                  "Backend Infrastructure Engineer",
                  "Frontend Platform Engineer",
                ]}
                customPromptPrefix="Calibrate for"
                helperText="Adjusts DSA and stack weights"
              />
            </div>
          </div>
        </GpCard>
      </section>

      {/* ========================================================================= */}
      {/* EXECUTIVE DECISION HERO BANNER (READY / ALMOST READY / BLOCKER) */}
      {/* ========================================================================= */}
      <section ref={resultsRef} className="space-y-6">
        <GpCard
          theme={
            decision.state === "READY"
              ? "emerald"
              : decision.state === "ALMOST_READY" || decision.state === "INCOMPLETE_ASSESSMENT" || decision.state === "UNASSESSED"
              ? "amber"
              : "coral"
          }
          shadow="lg"
          className="eval-card p-6 sm:p-8 rounded-2xl relative overflow-hidden"
        >
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <GpBadge
                  theme={
                    decision.state === "READY"
                      ? "emerald"
                      : decision.state === "ALMOST_READY" || decision.state === "INCOMPLETE_ASSESSMENT" || decision.state === "UNASSESSED"
                      ? "amber"
                      : "coral"
                  }
                  size="md"
                >
                  <span className="flex items-center gap-1.5 font-semibold">
                    {decision.state === "READY" && (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    {(decision.state === "ALMOST_READY" ||
                      decision.state === "INCOMPLETE_ASSESSMENT" ||
                      decision.state === "UNASSESSED") && (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    {(decision.state === "NOT_READY" ||
                      decision.state === "HARD_BLOCKER") && (
                      <XCircle className="w-4 h-4" />
                    )}
                    <span>{decision.title}</span>
                  </span>
                </GpBadge>

                <span className="text-xs font-mono text-ink-muted bg-surface px-3 py-1 rounded-full border border-line">
                  Calibrated for <strong className="text-ink font-semibold">{benchmark.name}</strong> • {selectedRole}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-ink tracking-tight">
                {decision.subtitle}
              </h2>

              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                {decision.state === "HARD_BLOCKER"
                  ? `You currently have strict eligibility constraints (e.g. CGPA < ${benchmark.minCgpa} or standing backlogs). Address eligibility requirements before submitting official applications.`
                  : decision.state === "READY"
                  ? `Your composite readiness score meets ${benchmark.name}'s hiring standard across DSA, Projects, ATS Resume, and Behavioral interview dimensions.`
                  : decision.state === "INCOMPLETE_ASSESSMENT" || decision.state === "UNASSESSED"
                  ? `You meet initial eligibility criteria, but complete your LeetCode/DSA coding and ATS resume evaluation to unlock a verified readiness verdict for ${benchmark.name}.`
                  : decision.state === "ALMOST_READY"
                  ? `You meet academic eligibility and have strong baseline skills, but 3 targeted risk areas should be resolved to maximize your interview conversion rate.`
                  : `Your baseline score is currently developing. Follow the prioritized fix triggers below to build your foundation before applying.`}
              </p>
            </div>

            {/* Composite Readiness Gauge Card */}
            <div className="flex flex-col items-start lg:items-end gap-3 shrink-0 w-full sm:w-auto">
              <GpCard
                theme="surface"
                shadow="default"
                className="p-5 rounded-xl w-full sm:w-64 space-y-2 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-ink-muted uppercase font-semibold">
                    Composite Readiness
                  </span>
                  <span className="text-3xl font-mono font-bold text-ink">
                    {decision.compositeScore !== null ? `${decision.compositeScore}%` : "N/A"}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-surface-2 rounded-full overflow-hidden border border-line">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      decision.state === "READY"
                        ? "bg-emerald-accent"
                        : decision.state === "ALMOST_READY"
                        ? "bg-amber-accent"
                        : "bg-coral-accent"
                    }`}
                    style={{
                      width: `${
                        decision.compositeScore !== null
                          ? Math.min(100, Math.max(5, decision.compositeScore))
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
                  <span>Target Bar: {benchmark.targetDsaScore}%</span>
                  <span>
                    {decision.compositeScore !== null
                      ? decision.compositeScore >= benchmark.targetDsaScore
                        ? "Bar Met (+0)"
                        : `-${benchmark.targetDsaScore - decision.compositeScore} pts`
                      : "Unassessed"}
                  </span>
                </div>
              </GpCard>

              {/* Quick Real Jobs Shortcut Trigger */}
              {matchingMarketplaceJobs.length > 0 && (
                <GpButton
                  onClick={() => setShowOpeningsDrawer(true)}
                  variant="secondary"
                  size="sm"
                  fullWidth
                  icon={true}
                >
                  View {matchingMarketplaceJobs.length} Live Openings
                </GpButton>
              )}
            </div>
          </div>
        </GpCard>

        {/* ========================================================================= */}
        {/* 4 DISTINCT, UNMIXED EVALUATION DIMENSIONS (PROGRESSIVE CARDS) */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* DIMENSION 1: ELIGIBILITY CHECK */}
          <GpCard
            theme="surface"
            shadow="default"
            hoverEffect
            onClick={() =>
              setExpandedDimension(
                expandedDimension === "eligibility" ? "all" : "eligibility"
              )
            }
            className={`eval-card p-5 rounded-xl cursor-pointer flex flex-col justify-between space-y-4 group ${
              expandedDimension === "eligibility" ||
              expandedDimension === "all"
                ? "ring-2 ring-indigo-accent border-indigo-line"
                : ""
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-lg bg-amber-soft border border-amber-line text-amber-ink group-hover:scale-105 transition-transform">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <GpBadge
                  theme={
                    dimensions.eligibility.isPassed
                      ? "emerald"
                      : dimensions.eligibility.hasBlocker
                      ? "coral"
                      : "amber"
                  }
                  size="sm"
                >
                  {dimensions.eligibility.status}
                </GpBadge>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase text-ink-subtle font-medium">
                  Dimension 1
                </div>
                <h3 className="text-base font-heading font-semibold text-ink tracking-tight">
                  Eligibility Check
                </h3>
              </div>

              <div className="text-xs text-ink-muted space-y-1 font-mono">
                <div className="flex justify-between">
                  <span>Cutoff:</span>
                  <span className="text-ink font-semibold">{benchmark.minCgpa} CGPA</span>
                </div>
                <div className="flex justify-between">
                  <span>Your CGPA:</span>
                  <span
                    className={`font-semibold ${
                      (userProfile?.cgpa ?? academicProfile?.currentCgpa) !== null &&
                      (userProfile?.cgpa ?? academicProfile?.currentCgpa) !== undefined &&
                      Number(userProfile?.cgpa ?? academicProfile?.currentCgpa) >= benchmark.minCgpa
                        ? "text-ink"
                        : "text-coral-ink"
                    }`}
                  >
                    {(userProfile?.cgpa ?? academicProfile?.currentCgpa) !== null &&
                    (userProfile?.cgpa ?? academicProfile?.currentCgpa) !== undefined &&
                    !isNaN(Number(userProfile?.cgpa ?? academicProfile?.currentCgpa))
                      ? Number(userProfile?.cgpa ?? academicProfile?.currentCgpa).toFixed(2)
                      : "Not Provided"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Backlogs:</span>
                  <span className="text-ink font-semibold">
                    {userProfile?.activeBacklogs ??
                      academicProfile?.activeBacklogs ??
                      0}{" "}
                    (Max {benchmark.maxActiveBacklogs})
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between text-[11px] font-mono font-medium text-indigo-ink">
              <span>
                {expandedDimension === "eligibility"
                  ? "Hide Checklist"
                  : "Expand Checklist"}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  expandedDimension === "eligibility" ? "rotate-180" : ""
                }`}
              />
            </div>
          </GpCard>

          {/* DIMENSION 2: TECHNICAL READINESS % */}
          <GpCard
            theme="surface"
            shadow="default"
            hoverEffect
            onClick={() =>
              setExpandedDimension(
                expandedDimension === "technical" ? "all" : "technical"
              )
            }
            className={`eval-card p-5 rounded-xl cursor-pointer flex flex-col justify-between space-y-4 group ${
              expandedDimension === "technical" ||
              expandedDimension === "all"
                ? "ring-2 ring-indigo-accent border-indigo-line"
                : ""
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-lg bg-indigo-soft border border-indigo-line text-indigo-ink group-hover:scale-105 transition-transform">
                  <Code2 className="w-5 h-5" />
                </div>
                <GpBadge
                  theme={
                    dimensions.technical.isPassed
                      ? "emerald"
                      : dimensions.technical.score !== null
                      ? "amber"
                      : "coral"
                  }
                  size="sm"
                >
                  {dimensions.technical.score !== null
                    ? `${dimensions.technical.score}% Readiness`
                    : "Unassessed"}
                </GpBadge>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase text-ink-subtle font-medium">
                  Dimension 2
                </div>
                <h3 className="text-base font-heading font-semibold text-ink tracking-tight">
                  Technical Readiness
                </h3>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-1.5 bg-surface-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-accent rounded-full"
                    style={{
                      width: `${
                        dimensions.technical.score !== null
                          ? Math.min(100, Math.max(5, dimensions.technical.score))
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <p className="text-[11px] text-ink-muted line-clamp-2">
                  DSA Patterns ({benchmark.dsaKeyTopics[0]}), Core CS &amp; Concurrency.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between text-[11px] font-mono font-medium text-indigo-ink">
              <span>
                {expandedDimension === "technical"
                  ? "Hide Checklist"
                  : "Expand Checklist"}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  expandedDimension === "technical" ? "rotate-180" : ""
                }`}
              />
            </div>
          </GpCard>

          {/* DIMENSION 3: PROFILE READINESS % */}
          <GpCard
            theme="surface"
            shadow="default"
            hoverEffect
            onClick={() =>
              setExpandedDimension(
                expandedDimension === "profile" ? "all" : "profile"
              )
            }
            className={`eval-card p-5 rounded-xl cursor-pointer flex flex-col justify-between space-y-4 group ${
              expandedDimension === "profile" ||
              expandedDimension === "all"
                ? "ring-2 ring-indigo-accent border-indigo-line"
                : ""
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-lg bg-blue-soft border border-blue-line text-blue-ink group-hover:scale-105 transition-transform">
                  <FileText className="w-5 h-5" />
                </div>
                <GpBadge
                  theme={
                    dimensions.profile.isPassed
                      ? "emerald"
                      : dimensions.profile.score !== null
                      ? "amber"
                      : "coral"
                  }
                  size="sm"
                >
                  {dimensions.profile.score !== null
                    ? `${dimensions.profile.score}% Readiness`
                    : "Unassessed"}
                </GpBadge>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase text-ink-subtle font-medium">
                  Dimension 3
                </div>
                <h3 className="text-base font-heading font-semibold text-ink tracking-tight">
                  Profile &amp; Resume
                </h3>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-1.5 bg-surface-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-accent rounded-full"
                    style={{
                      width: `${
                        dimensions.profile.score !== null
                          ? Math.min(100, Math.max(5, dimensions.profile.score))
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <p className="text-[11px] text-ink-muted line-clamp-2">
                  GitHub Codebase Depth, Resume ATS Score &amp; Google XYZ Bullets.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between text-[11px] font-mono font-medium text-indigo-ink">
              <span>
                {expandedDimension === "profile"
                  ? "Hide Checklist"
                  : "Expand Checklist"}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  expandedDimension === "profile" ? "rotate-180" : ""
                }`}
              />
            </div>
          </GpCard>

          {/* DIMENSION 4: INTERVIEW READINESS % */}
          <GpCard
            theme="surface"
            shadow="default"
            hoverEffect
            onClick={() =>
              setExpandedDimension(
                expandedDimension === "interview" ? "all" : "interview"
              )
            }
            className={`eval-card p-5 rounded-xl cursor-pointer flex flex-col justify-between space-y-4 group ${
              expandedDimension === "interview" ||
              expandedDimension === "all"
                ? "ring-2 ring-indigo-accent border-indigo-line"
                : ""
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-lg bg-emerald-soft border border-emerald-line text-emerald-ink group-hover:scale-105 transition-transform">
                  <BrainCog className="w-5 h-5" />
                </div>
                <GpBadge
                  theme={
                    dimensions.interview.isPassed
                      ? "emerald"
                      : dimensions.interview.score !== null
                      ? "amber"
                      : "coral"
                  }
                  size="sm"
                >
                  {dimensions.interview.score !== null
                    ? `${dimensions.interview.score}% Readiness`
                    : "Unassessed"}
                </GpBadge>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase text-ink-subtle font-medium">
                  Dimension 4
                </div>
                <h3 className="text-base font-heading font-semibold text-ink tracking-tight">
                  Interview &amp; Soft Skills
                </h3>
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-1.5 bg-surface-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-accent rounded-full"
                    style={{
                      width: `${
                        dimensions.interview.score !== null
                          ? Math.min(100, Math.max(5, dimensions.interview.score))
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <p className="text-[11px] text-ink-muted line-clamp-2">
                  Speech Clarity, STAR Behavioral &amp; {benchmark.name} Values.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between text-[11px] font-mono font-medium text-indigo-ink">
              <span>
                {expandedDimension === "interview"
                  ? "Hide Checklist"
                  : "Expand Checklist"}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  expandedDimension === "interview" ? "rotate-180" : ""
                }`}
              />
            </div>
          </GpCard>
        </div>

          {/* ========================================================================= */}
          {/* PROGRESSIVE DISCLOSURE: EXPANDABLE REQUIREMENT CHECKLISTS */}
          {/* ========================================================================= */}
          <GpCard
            theme="surface"
            shadow="lg"
            className="eval-card p-6 sm:p-8 rounded-2xl space-y-6"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-line">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-amber-soft border border-amber-line text-amber-ink">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-heading font-semibold text-ink tracking-tight">
                    Comprehensive Requirement Breakdown
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Detailed verification criteria calibrated against {benchmark.name}'s official hiring bar
                  </p>
                </div>
              </div>

              {/* Dimension Switch Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {[
                  {
                    id: "eligibility",
                    label: "Eligibility",
                    icon: GraduationCap,
                  },
                  { id: "technical", label: "Technical DSA", icon: Code2 },
                  { id: "profile", label: "Profile & ATS", icon: FileText },
                  {
                    id: "interview",
                    label: "Behavioral & Mock",
                    icon: BrainCog,
                  },
                  { id: "all", label: "View All", icon: Layers },
                ].map((tab) => {
                  const isActive = expandedDimension === tab.id;
                  const IconComp = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setExpandedDimension(tab.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 border cursor-pointer ${
                        isActive
                          ? "bg-cta text-cta-fg border-transparent font-semibold"
                          : "bg-surface-2 text-ink-muted hover:text-ink hover:bg-surface-hover border-line"
                      }`}
                    >
                      <IconComp className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TAB CONTENT: 1. ELIGIBILITY */}
            {(expandedDimension === "eligibility" ||
              expandedDimension === "all") && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold uppercase text-ink-muted tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-amber-ink" />
                    <span>Dimension 1: Academic &amp; Recruitment Eligibility Criteria</span>
                  </span>
                  <GpBadge
                    theme={dimensions.eligibility.isPassed ? "emerald" : "coral"}
                    size="sm"
                  >
                    {dimensions.eligibility.status}
                  </GpBadge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {dimensions.eligibility.checklist.map((item) => (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border transition-colors space-y-2 ${
                        item.isPassed
                          ? "bg-emerald-soft/50 border-emerald-line"
                          : item.isBlocker
                          ? "bg-coral-soft/50 border-coral-line"
                          : "bg-amber-soft/50 border-amber-line"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-heading font-semibold text-ink">
                          {item.label}
                        </span>
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border border-line shrink-0 bg-surface text-ink">
                          {item.statusText}
                        </span>
                      </div>

                      <div className="text-xs text-ink-muted space-y-0.5 font-mono">
                        <div>
                          Required: <span className="text-ink font-medium">{item.required}</span>
                        </div>
                        <div>
                          Your Profile:{" "}
                          <span className="text-ink font-semibold">{item.actual}</span>
                        </div>
                      </div>

                      <p className="text-[11px] text-ink-muted pt-1 leading-relaxed">
                        {item.detail}
                      </p>

                      {!item.isPassed && item.fixAction && (
                        <div className="pt-2">
                          <Link
                            to={item.fixAction.url}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-ink hover:underline"
                          >
                            <span>{item.fixAction.label}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: 2. TECHNICAL DSA & SYSTEM DESIGN */}
            {(expandedDimension === "technical" ||
              expandedDimension === "all") && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-mono font-semibold uppercase text-ink-muted tracking-wider flex items-center gap-1.5">
                    <Code2 className="w-4 h-4 text-indigo-ink" />
                    <span>Dimension 2: Algorithmic &amp; Computer Science Calibration</span>
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-ink">
                    Benchmarked: {dimensions.technical.score !== null ? `${dimensions.technical.score}%` : "Unassessed"} / {benchmark.targetDsaScore}%
                  </span>
                </div>

                <div className="space-y-3">
                  {dimensions.technical.checklist.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-surface-2 border border-line space-y-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 max-w-xl">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-heading font-semibold text-ink">
                            {item.label}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                              item.isPassed
                                ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                : item.currentScore !== null
                                ? "bg-coral-soft text-coral-ink border-coral-line"
                                : "bg-surface text-ink-muted border-line"
                            }`}
                          >
                            {item.isPassed
                              ? "Benchmarked"
                              : item.currentScore !== null
                              ? `-${item.gap} pts Deficit`
                              : "Unassessed"}
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted">
                          {item.detail}
                        </p>
                        <div className="text-[11px] font-mono text-ink-subtle">
                          {item.targetText}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right hidden sm:block">
                          <div className="text-base font-mono font-bold text-ink">
                            {item.currentScore !== null ? `${item.currentScore}%` : "N/A"}
                          </div>
                          <div className="text-[10px] font-mono text-ink-subtle">
                            {item.currentScore !== null ? "Current" : "Unassessed"}
                          </div>
                        </div>

                        <GpButton
                          to={item.fixLink}
                          variant="secondary"
                          size="sm"
                          icon={true}
                        >
                          {item.fixLabel}
                        </GpButton>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: 3. PROFILE & RESUME ATS */}
            {(expandedDimension === "profile" ||
              expandedDimension === "all") && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-mono font-semibold uppercase text-ink-muted tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-blue-ink" />
                    <span>
                      Dimension 3: Resume ATS, Projects &amp; Online Presence ({benchmark.requiredSkills?.[0] || "Core Stack"})
                    </span>
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-ink">
                    Benchmarked: {dimensions.profile.score !== null ? `${dimensions.profile.score}%` : "Unassessed"} / {benchmark.targetResumeAtsScore || 80}%
                  </span>
                </div>

                <div className="space-y-3">
                  {dimensions.profile.checklist.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-surface-2 border border-line space-y-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 max-w-xl">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-heading font-semibold text-ink">
                            {item.label}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                              item.isPassed
                                ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                : item.currentScore !== null
                                ? "bg-coral-soft text-coral-ink border-coral-line"
                                : "bg-surface text-ink-muted border-line"
                            }`}
                          >
                            {item.isPassed
                              ? "Benchmarked"
                              : item.currentScore !== null
                              ? `-${item.gap} pts Deficit`
                              : "Unassessed"}
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted">
                          {item.detail}
                        </p>
                        <div className="text-[11px] font-mono text-ink-subtle">
                          {item.targetText}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right hidden sm:block">
                          <div className="text-base font-mono font-bold text-ink">
                            {item.currentScore !== null ? `${item.currentScore}%` : "N/A"}
                          </div>
                          <div className="text-[10px] font-mono text-ink-subtle">
                            {item.currentScore !== null ? "Current" : "Unassessed"}
                          </div>
                        </div>

                        <GpButton
                          to={item.fixLink}
                          variant="secondary"
                          size="sm"
                          icon={true}
                        >
                          {item.fixLabel}
                        </GpButton>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: 4. BEHAVIORAL & INTERVIEW */}
            {(expandedDimension === "interview" ||
              expandedDimension === "all") && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-mono font-semibold uppercase text-ink-muted tracking-wider flex items-center gap-1.5">
                    <BrainCog className="w-4 h-4 text-emerald-ink" />
                    <span>
                      Dimension 4: Communication &amp; Leadership Principles ({benchmark.behavioralPillars?.[0] || "Core Values"})
                    </span>
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-ink">
                    Benchmarked: {dimensions.interview.score !== null ? `${dimensions.interview.score}%` : "Unassessed"} / {benchmark.targetBehavioralScore}%
                  </span>
                </div>

                <div className="space-y-3">
                  {dimensions.interview.checklist.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-surface-2 border border-line space-y-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 max-w-xl">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-heading font-semibold text-ink">
                            {item.label}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                              item.isPassed
                                ? "bg-emerald-soft text-emerald-ink border-emerald-line"
                                : item.currentScore !== null
                                ? "bg-coral-soft text-coral-ink border-coral-line"
                                : "bg-surface text-ink-muted border-line"
                            }`}
                          >
                            {item.isPassed
                              ? "Benchmarked"
                              : item.currentScore !== null
                              ? `-${item.gap} pts Deficit`
                              : "Unassessed"}
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted">
                          {item.detail}
                        </p>
                        <div className="text-[11px] font-mono text-ink-subtle">
                          {item.targetText}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right hidden sm:block">
                          <div className="text-base font-mono font-bold text-ink">
                            {item.currentScore !== null ? `${item.currentScore}%` : "N/A"}
                          </div>
                          <div className="text-[10px] font-mono text-ink-subtle">
                            {item.currentScore !== null ? "Current" : "Unassessed"}
                          </div>
                        </div>

                        <GpButton
                          to={item.fixLink}
                          variant="secondary"
                          size="sm"
                          icon={true}
                        >
                          {item.fixLabel}
                        </GpButton>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </GpCard>

          {/* ========================================================================= */}
          {/* TOP 3 CRITICAL RISKS / GAPS & "FIX FIRST" ACTION TRIGGERS */}
          {/* ========================================================================= */}
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-coral-ink" />
                <h3 className="text-base font-heading font-semibold text-ink tracking-tight">
                  Top Priority Risks to Fix Before Applying
                </h3>
              </div>
              <GpBadge theme="coral" size="sm">
                Direct closure actions targeting {benchmark.name}
              </GpBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topCriticalRisks.map((gap, gIdx) => (
                <GpCard
                  key={gap.id || gIdx}
                  theme="surface"
                  shadow="default"
                  hoverEffect
                  className="eval-card p-5 rounded-xl flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase text-ink-subtle font-medium">
                        {gap.pillar}
                      </span>
                      <GpBadge
                        theme={
                          gap.color === "rose"
                            ? "coral"
                            : gap.color === "amber"
                            ? "amber"
                            : "emerald"
                        }
                        size="sm"
                      >
                        {gap.impact}
                      </GpBadge>
                    </div>

                    <h4 className="text-sm font-heading font-semibold text-ink tracking-tight">
                      {gap.title}
                    </h4>

                    <p className="text-xs text-ink-muted leading-relaxed">
                      {gap.description}
                    </p>
                  </div>

                  <GpButton
                    to={gap.actionUrl}
                    variant="indigo"
                    size="sm"
                    fullWidth
                    icon={true}
                  >
                    {gap.actionLabel}
                  </GpButton>
                </GpCard>
              ))}
            </div>
          </div>

          {/* ========================================================================= */}
          {/* POSITIVE REINFORCEMENT: "WHAT IS ALREADY COVERED?" */}
          {/* ========================================================================= */}
          {coveredStrengths.length > 0 && (
            <GpCard
              theme="emerald"
              shadow="default"
              className="eval-card p-6 sm:p-8 rounded-2xl space-y-4"
            >
              <div className="flex items-center gap-2 pb-2 border-b border-emerald-line">
                <CheckCircle2 className="w-5 h-5 text-emerald-ink" />
                <h3 className="text-xs font-mono font-semibold uppercase text-emerald-ink tracking-wider">
                  What is already covered? (Your Competitive Strengths)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 pt-1">
                {coveredStrengths.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-surface border border-line space-y-1"
                  >
                    <div className="text-xs font-heading font-semibold text-ink flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-emerald-soft border border-emerald-line text-emerald-ink flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </div>
                      <span>{item.title}</span>
                    </div>
                    <p className="text-[11px] text-ink-muted font-mono leading-relaxed pl-6">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </GpCard>
          )}

          {/* ========================================================================= */}
          {/* REAL JOB LINK INTEGRATION & OFFICIAL CAREERS ACTION */}
          {/* ========================================================================= */}
          <GpCard
            theme="surface"
            shadow="lg"
            className="eval-card p-6 sm:p-8 rounded-2xl space-y-6 border-indigo-line bg-gradient-to-b from-indigo-soft/30 to-surface"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-indigo-ink" />
                  <span className="text-base font-heading font-semibold text-ink">
                    Verified Openings &amp; Official Careers Pipeline
                  </span>
                </div>
                <p className="text-xs text-ink-muted">
                  Direct access to real opportunities at {benchmark.name} — no fake application submissions.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {matchingMarketplaceJobs.length > 0 && (
                  <GpButton
                    onClick={() => setShowOpeningsDrawer(true)}
                    variant="secondary"
                    size="sm"
                    icon={false}
                  >
                    <span className="flex items-center gap-1.5 font-medium">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>
                        View {matchingMarketplaceJobs.length} In Marketplace
                      </span>
                    </span>
                  </GpButton>
                )}

                <GpButton
                  href={benchmark.careersUrl}
                  variant="stacked"
                  size="sm"
                  icon={true}
                >
                  Apply on Official Careers
                </GpButton>
              </div>
            </div>

            {/* If open jobs exist in GetPlaced Jobs marketplace, display interactive mini cards */}
            {matchingMarketplaceJobs.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-line">
                <span className="text-[11px] font-mono uppercase text-ink-muted font-semibold block">
                  Active Verified Openings in GetPlaced Jobs Database ({matchingMarketplaceJobs.length})
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {matchingMarketplaceJobs.slice(0, 3).map((job, idx) => (
                    <div
                      key={job.jobId || idx}
                      className="p-4 rounded-xl bg-surface-2 border border-line hover:border-line-strong transition-colors space-y-2 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted">
                          <span>{job.workMode || "Hybrid"}</span>
                          <span className="bg-amber-soft text-amber-ink px-2 py-0.5 rounded-full border border-amber-line font-semibold">
                            {job.salary || "Competitive"}
                          </span>
                        </div>
                        <h4 className="text-xs font-heading font-semibold text-ink line-clamp-1 mt-1.5">
                          {job.title}
                        </h4>
                        <p className="text-[11px] text-ink-muted line-clamp-2 mt-0.5">
                          {job.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-line text-[10px] font-mono">
                        <span className="text-ink-muted">
                          Min CGPA: {job.cgpaCutoff || benchmark.minCgpa}
                        </span>
                        <Link
                          to={`/app/job?search=${encodeURIComponent(job.company)}`}
                          className="text-indigo-ink hover:underline flex items-center gap-1 font-semibold"
                        >
                          <span>Open Listing</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </GpCard>
        </section>

      {/* ========================================================================= */}
      {/* OPENINGS SLIDE-OVER DRAWER MODAL */}
      {/* ========================================================================= */}
      {showOpeningsDrawer && (
        <div
          onClick={() => setShowOpeningsDrawer(false)}
          className="fixed inset-0 z-50 bg-overlay backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-line-strong rounded-2xl max-w-2xl w-full max-h-[85vh] p-6 space-y-4 shadow-[var(--gp-shadow-lg)] flex flex-col overflow-hidden text-ink"
          >
            <div className="flex items-start justify-between pb-4 border-b border-line bg-surface-2/60 -mx-6 -mt-6 p-6">
              <div className="space-y-1">
                <GpBadge theme="indigo" size="sm">
                  GetPlaced Jobs Radar
                </GpBadge>
                <h3 className="text-xl font-heading font-bold text-ink">
                  Available Positions at {benchmark.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOpeningsDrawer(false)}
                className="w-8 h-8 rounded-lg border border-line bg-surface hover:bg-coral-soft hover:text-coral-ink hover:border-coral-line text-ink-muted flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 pt-2">
              {matchingMarketplaceJobs.map((job, idx) => (
                <div
                  key={job.jobId || idx}
                  className="p-4 rounded-xl bg-surface-2 border border-line space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-heading font-semibold text-ink">
                        {job.title}
                      </h4>
                      <p className="text-xs text-ink-muted font-mono">
                        {job.location} • {job.workMode || "Hybrid"} • {job.experience || "0-2 years"}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-semibold bg-amber-soft text-amber-ink px-2.5 py-0.5 rounded-full border border-amber-line shrink-0">
                      {job.salary}
                    </span>
                  </div>

                  <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-line text-xs font-mono">
                    <span className="text-[11px] text-ink-muted">
                      Cutoff: {job.cgpaCutoff || benchmark.minCgpa} CGPA
                    </span>
                    <GpButton
                      href={job.applicationUrl || benchmark.careersUrl}
                      variant="stacked"
                      size="sm"
                      icon={true}
                    >
                      Apply on Official Portal
                    </GpButton>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-line flex justify-between items-center text-xs text-ink-muted font-mono">
              <span>All listings sourced and verified from official career feeds.</span>
              <button
                type="button"
                onClick={() => {
                  setShowOpeningsDrawer(false);
                  navigate(`/app/job?search=${encodeURIComponent(benchmark.name)}`);
                }}
                className="text-indigo-ink hover:underline font-semibold cursor-pointer"
              >
                Open in Jobs Center &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
