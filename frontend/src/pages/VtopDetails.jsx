import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import {
  GraduationCap,
  BookOpen,
  Calendar,
  User,
  RefreshCw,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Building,
  Award,
  ShieldCheck,
  AlertCircle,
  X,
  KeyRound,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  Search,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import GpBadge from "@/components/gp/GpBadge";
import { normalizeCaptchaImageSrc } from "@/utils/captchaImage";
import { getSubjectStudyMaterialUrl } from "@/utils/vtopStudyMaterial";

export default function VtopDetails() {
  // Main Data States
  const [vtopData, setVtopData] = useState(null);
  const [selectedSemester, setSelectedSemester] = useState("");
  const [semesterCourses, setSemesterCourses] = useState([]);

  // Loading States
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingSemester, setLoadingSemester] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [loadingCaptcha, setLoadingCaptcha] = useState(false);

  // Error & Feedback States
  const [profileError, setProfileError] = useState("");
  const [semesterError, setSemesterError] = useState("");
  const [syncSuccessMsg, setSyncSuccessMsg] = useState("");
  const [modalError, setModalError] = useState("");

  // UI Control States
  const [viewMode, setViewMode] = useState("cards"); // "cards" | "table"
  const [activeSectionTab, setActiveSectionTab] = useState("all"); // "all" | "subjects" | "attendance" | "grades"
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all"); // "all" | "theory" | "lab" | "warning"
  const [expandedCourse, setExpandedCourse] = useState(null);

  // Live Login Modal States
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [vtopCampus, setVtopCampus] = useState("vellore");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [captchaText, setCaptchaText] = useState("");
  const [captchaImage, setCaptchaImage] = useState("");
  const [ocrSuggested, setOcrSuggested] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // 2. Load / Filter subjects specifically for the chosen semester
  const loadSemesterSubjects = useCallback(async (semesterId, currentVtop = null) => {
    if (!semesterId) return;

    setLoadingSemester(true);
    setSemesterError("");
    setSemesterCourses([]); // Clear previous semester subjects immediately to prevent mixing

    try {
      const activeVtop = currentVtop || vtopData;
      const localSem = activeVtop?.semesters?.find(
        (s) => s.semesterId === semesterId || s.semesterName === semesterId
      );

      if (localSem && Array.isArray(localSem.courses) && localSem.courses.length > 0) {
        const enriched = localSem.courses.map((c) => ({
          ...c,
          studyMaterialUrl: c.studyMaterialUrl || getSubjectStudyMaterialUrl(c.code, c.title),
        }));
        setSemesterCourses(enriched);
        setLoadingSemester(false);
        return;
      }

      const res = await axios.get(
        `${NODE_API_URL}/api/vtop/semesters/${encodeURIComponent(semesterId)}`,
        { withCredentials: true }
      );

      if (res.data?.success && Array.isArray(res.data.courses)) {
        const enriched = res.data.courses.map((c) => ({
          ...c,
          studyMaterialUrl: c.studyMaterialUrl || getSubjectStudyMaterialUrl(c.code, c.title),
        }));
        setSemesterCourses(enriched);
      } else {
        setSemesterCourses([]);
      }
    } catch (err) {
      console.warn(`Error loading semester ${semesterId}:`, err.message);
      if (err.response?.status === 404) {
        setSemesterCourses([]);
      } else {
        setSemesterError("Unable to load subjects for this semester.");
      }
    } finally {
      setLoadingSemester(false);
    }
  }, [vtopData]);

  // 1. Fetch Complete VTOP Profile
  const fetchVtopProfile = useCallback(async () => {
    try {
      setLoadingProfile(true);
      setProfileError("");
      const res = await axios.get(`${NODE_API_URL}/api/vtop/profile`, {
        withCredentials: true,
      });

      if (res.data?.success && res.data.vtop) {
        const vtop = res.data.vtop;
        setVtopData(vtop);

        // Determine active semester
        const initialSem =
          vtop.activeSemesterId ||
          (vtop.availableSemesters?.length > 0 ? vtop.availableSemesters[0].id : "") ||
          (vtop.semesters?.length > 0 ? vtop.semesters[0].semesterId : "");

        if (initialSem) {
          setSelectedSemester(initialSem);
          loadSemesterSubjects(initialSem, vtop);
        }

        if (vtop.regNo) {
          setUsername(vtop.regNo);
        }
      } else {
        setVtopData(null);
      }
    } catch (err) {
      console.warn("Error loading VTOP profile:", err.message);
      setProfileError("VTOP data is currently unavailable. Please check backend connection.");
      setVtopData(null);
    } finally {
      setLoadingProfile(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 3. Handle Semester Switch
  const handleSemesterChange = (semesterId) => {
    setSelectedSemester(semesterId);
    setExpandedCourse(null);
    loadSemesterSubjects(semesterId);

    axios
      .put(
        `${NODE_API_URL}/api/vtop/active-semester`,
        { semesterId },
        { withCredentials: true }
      )
      .catch(() => {});
  };

  // 4. Fetch Live Captcha
  const fetchLiveCaptcha = async (currentSessionId = null, campusOverride = null) => {
    try {
      setLoadingCaptcha(true);
      setModalError("");
      setCaptchaText("");
      const activeSess = currentSessionId || sessionId;
      const campusParam = campusOverride || vtopCampus || "vellore";
      const qs = new URLSearchParams({ campus: campusParam });
      if (activeSess && !campusOverride) qs.set("sessionId", activeSess);
      const url = `${NODE_API_URL}/api/vtop/live-captcha?${qs.toString()}`;

      const res = await axios.get(url, { withCredentials: true });

      if (res.data?.success && res.data.captchaImage) {
        setCaptchaImage(res.data.captchaImage);
        setSessionId(res.data.sessionId);
        if (res.data.solvedCaptcha) {
          setCaptchaText(res.data.solvedCaptcha);
          setOcrSuggested(true);
        } else {
          setOcrSuggested(false);
        }
      } else {
        setModalError(res.data?.error || "Could not fetch dynamic captcha from VTOP.");
        setCaptchaImage("");
        setOcrSuggested(false);
      }
    } catch {
      setModalError("Could not load live captcha from VTOP portal. Please check connection.");
      setCaptchaImage("");
      setOcrSuggested(false);
    } finally {
      setLoadingCaptcha(false);
    }
  };

  const openConnectModal = () => {
    setShowLoginModal(true);
    setCaptchaText("");
    setModalError("");
    fetchLiveCaptcha();
  };

  // 5. Handle Live Login & Full Scrape
  const handleLiveVtopLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setModalError("Please enter both VTOP Registration Number and Password.");
      return;
    }
    if (!captchaText.trim()) {
      setModalError("Please enter the captcha characters shown.");
      return;
    }

    setIsSyncing(true);
    setModalError("");

    try {
      const res = await axios.post(
        `${NODE_API_URL}/api/vtop/live-login`,
        {
          username: username.trim(),
          password: password.trim(),
          captchaStr: captchaText.trim(),
          sessionId,
          campus: vtopCampus,
          semesterId: selectedSemester || undefined,
        },
        { withCredentials: true }
      );

      if (res.data?.success) {
        setVtopData(res.data.vtop);
        setSyncSuccessMsg(
          res.data.message || `Successfully synced VTOP data for ${username.toUpperCase()}!`
        );
        setTimeout(() => setSyncSuccessMsg(""), 6000);
        setShowLoginModal(false);
        setPassword("");
        setCaptchaText("");

        if (res.data.vtop?.activeSemesterId) {
          setSelectedSemester(res.data.vtop.activeSemesterId);
          loadSemesterSubjects(res.data.vtop.activeSemesterId, res.data.vtop);
        }
      } else {
        setModalError(res.data?.error || "VTOP Login failed. Please verify credentials.");
        if (res.data?.newCaptchaImage) {
          setCaptchaImage(res.data.newCaptchaImage);
          if (res.data.sessionId) setSessionId(res.data.sessionId);
          setCaptchaText(res.data.solvedCaptcha || "");
          setOcrSuggested(Boolean(res.data.solvedCaptcha));
        } else {
          fetchLiveCaptcha(sessionId);
          setCaptchaText("");
          setOcrSuggested(false);
        }
      }
    } catch (err) {
      setModalError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Could not connect to vtopcc.vit.ac.in. Please verify credentials and captcha."
      );
      if (err.response?.data?.newCaptchaImage) {
        setCaptchaImage(err.response.data.newCaptchaImage);
        if (err.response.data.sessionId) setSessionId(err.response.data.sessionId);
        setCaptchaText(err.response.data.solvedCaptcha || "");
        setOcrSuggested(Boolean(err.response.data.solvedCaptcha));
      } else {
        fetchLiveCaptcha(sessionId);
        setCaptchaText("");
        setOcrSuggested(false);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchVtopProfile();
  }, [fetchVtopProfile]);

  const isConnected = Boolean(vtopData && vtopData.regNo && vtopData.syncStatus === "synced");

  // Filtered Courses for Active Semester
  const filteredCourses = useMemo(() => {
    return semesterCourses.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        c.code?.toLowerCase().includes(q) ||
        c.title?.toLowerCase().includes(q) ||
        c.faculty?.toLowerCase().includes(q) ||
        c.slot?.toLowerCase().includes(q);

      if (!matchesQuery) return false;

      if (typeFilter === "theory") return (c.type || "theory").toLowerCase() === "theory";
      if (typeFilter === "lab") return (c.type || "").toLowerCase() === "lab";
      if (typeFilter === "warning") {
        const pct = c.attendance?.percentage;
        return pct !== null && pct !== undefined && pct < 80;
      }
      return true;
    });
  }, [semesterCourses, searchQuery, typeFilter]);

  // Current semester object metadata
  const currentSemesterMeta = useMemo(() => {
    if (!vtopData?.semesters) return null;
    return vtopData.semesters.find(
      (s) => s.semesterId === selectedSemester || s.semesterName === selectedSemester
    );
  }, [vtopData, selectedSemester]);

  // Attendance stats for selected semester
  const semesterAttendanceStats = useMemo(() => {
    let attended = 0;
    let conducted = 0;
    let recordedCourses = 0;
    let safeCount = 0;
    let warningCount = 0;
    let debarredCount = 0;

    semesterCourses.forEach((c) => {
      const att = c.attendance;
      if (att && att.attended !== null && att.total !== null && att.total > 0) {
        attended += att.attended;
        conducted += att.total;
        recordedCourses++;
        const pct = att.percentage !== null ? att.percentage : (att.attended / att.total) * 100;
        if (pct < 75) debarredCount++;
        else if (pct < 80) warningCount++;
        else safeCount++;
      }
    });

    const aggregatePct = conducted > 0 ? Number(((attended / conducted) * 100).toFixed(1)) : null;

    return {
      attended,
      conducted,
      aggregatePct,
      recordedCourses,
      safeCount,
      warningCount,
      debarredCount,
    };
  }, [semesterCourses]);

  // Grade color helper
  const getGradeBadge = (grade) => {
    if (!grade || grade === "Pending" || grade === "In Progress" || grade === "—") {
      return {
        label: grade || "Pending",
        className: "bg-surface-2 text-ink-muted border-line",
      };
    }
    const clean = grade.toUpperCase().trim();
    if (clean === "S") return { label: "S Grade (10)", className: "bg-emerald-soft text-emerald-ink border-emerald-line" };
    if (clean === "A") return { label: "A Grade (9)", className: "bg-blue-soft text-blue-ink border-blue-line" };
    if (clean === "B") return { label: "B Grade (8)", className: "bg-indigo-soft text-indigo-ink border-indigo-line" };
    if (clean === "C") return { label: "C Grade (7)", className: "bg-amber-soft text-amber-ink border-amber-line" };
    if (clean === "D") return { label: "D Grade (6)", className: "bg-amber-soft text-amber-ink border-amber-line" };
    if (clean === "E") return { label: "E Grade (5)", className: "bg-amber-soft text-amber-ink border-amber-line" };
    if (clean === "F" || clean === "N") return { label: `${clean} (Arrear)`, className: "bg-coral-soft text-coral-ink border-coral-line" };
    return { label: clean, className: "bg-surface-2 text-ink border-line" };
  };

  // Format sync timestamp helper
  const formatSyncTime = (timestamp) => {
    if (!timestamp) return "Never";
    const date = new Date(timestamp);
    const diffMin = Math.round((Date.now() - date.getTime()) / 60000);
    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.round(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      {/* Top Bar & Connection Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink tracking-tight flex items-center gap-2">
                <span>VTOP Academic Portal</span>
                <ShieldCheck className="w-5 h-5 text-emerald-ink" title="Verified VTOPCC Academic Source" />
              </h1>
              <p className="text-xs sm:text-sm text-ink-muted">
                Authoritative synchronization for verified student identity, semester courses, attendance, marks, and VHelp study materials.
              </p>
            </div>
          </div>
        </div>

        {/* Sync Status Controls */}
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-line text-xs font-medium shadow-[var(--gp-shadow-sm)]">
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected ? "bg-emerald-accent animate-pulse" : "bg-ink-subtle"
              }`}
            />
            <span className="text-ink">
              {isConnected
                ? `Connected: ${vtopData.regNo} (Synced ${formatSyncTime(vtopData.lastSyncedAt)})`
                : "Not Connected"}
            </span>
          </div>

          <button
            onClick={openConnectModal}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-all shadow-[var(--gp-shadow-sm)] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isConnected ? "Sync Now" : "Connect VTOP"}</span>
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {syncSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-soft border border-emerald-line text-emerald-ink text-xs font-semibold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{syncSuccessMsg}</span>
        </div>
      )}

      {/* Profile Error Banner */}
      {profileError && (
        <div className="p-3.5 rounded-xl bg-coral-soft border border-coral-line text-coral-ink text-xs font-semibold flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{profileError}</span>
          </div>
          <button
            onClick={fetchVtopProfile}
            className="px-2.5 py-1 rounded-lg bg-surface border border-coral-line text-xs font-semibold text-coral-ink hover:bg-surface-hover cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Not Connected Prompt */}
      {!isConnected && !loadingProfile && (
        <div className="bg-surface border border-line rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-[var(--gp-shadow-sm)]">
          <div className="w-14 h-14 rounded-2xl bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center mx-auto">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-base font-semibold text-ink">
              Connect Your Official VTOP Account
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              Authenticate via VTOPCC to display your verified student profile, semester-wise enrolled subjects, live attendance tracking, and accurate grades.
            </p>
          </div>
          <button
            onClick={openConnectModal}
            className="px-5 py-2.5 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-all shadow-[var(--gp-shadow-sm)] inline-flex items-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-amber-accent" />
            <span>Authenticate &amp; Load VTOP Data</span>
          </button>
        </div>
      )}

      {/* 1. STUDENT OVERVIEW SECTION */}
      {loadingProfile ? (
        <div className="bg-surface border border-line rounded-2xl p-6 shadow-[var(--gp-shadow-sm)] animate-pulse space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-surface-2" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-48 bg-surface-2 rounded" />
              <div className="h-3 w-72 bg-surface-2 rounded" />
            </div>
          </div>
          <div className="text-xs text-ink-muted font-medium pt-2">
            Loading student information from VTOPCC...
          </div>
        </div>
      ) : isConnected && vtopData ? (
        <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 shadow-[var(--gp-shadow-sm)] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-line">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center font-bold text-lg shrink-0">
                {vtopData.studentName ? vtopData.studentName.charAt(0) : "S"}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-semibold text-ink">
                    {vtopData.studentName || vtopData.regNo}
                  </h2>
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-soft text-indigo-ink border border-indigo-line">
                    {vtopData.regNo}
                  </span>
                  <span className="text-xs text-emerald-ink font-medium flex items-center gap-1 bg-emerald-soft px-2 py-0.5 rounded-md border border-emerald-line">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Verified VTOP Profile</span>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-ink-muted flex-wrap">
                  <span className="font-medium text-ink">
                    {vtopData.program || "B.Tech"} {vtopData.branch ? `— ${vtopData.branch}` : ""}
                  </span>
                  {vtopData.school && <span>• {vtopData.school}</span>}
                  {vtopData.campus && <span>• {vtopData.campus}</span>}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {vtopData.academicYear && (
                <GpBadge theme="indigo" size="sm">
                  AY {vtopData.academicYear}
                </GpBadge>
              )}
              {vtopData.currentSemester && (
                <GpBadge theme="emerald" size="sm">
                  {vtopData.currentSemester}
                </GpBadge>
              )}
              {vtopData.proctor?.name && (
                <div className="text-xs px-2.5 py-1 rounded-lg bg-surface-2 border border-line text-ink-muted">
                  <span className="text-[10px] uppercase font-medium text-ink-subtle block">Proctor</span>
                  <span className="font-semibold text-ink">{vtopData.proctor.name}</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
            <div className="p-3 rounded-xl bg-surface-2 border border-line space-y-1">
              <span className="text-[11px] font-mono font-medium text-ink-muted uppercase tracking-wider block">
                Cumulative CGPA
              </span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-ink">
                {vtopData.currentCgpa !== null ? Number(vtopData.currentCgpa).toFixed(2) : "—"}
                <span className="text-xs font-normal text-ink-muted ml-1">/ 10.0</span>
              </div>
              <p className="text-[10px] text-emerald-ink font-semibold">
                {Number(vtopData.currentCgpa) >= 9.0 ? "★ Super Dream Tier" : Number(vtopData.currentCgpa) >= 7.5 ? "✓ Dream Tier" : "Regular Tier"}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-surface-2 border border-line space-y-1">
              <span className="text-[11px] font-mono font-medium text-ink-muted uppercase tracking-wider block">
                Overall Attendance
              </span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-ink">
                {vtopData.overallAttendancePercentage !== null
                  ? `${vtopData.overallAttendancePercentage}%`
                  : "—"}
              </div>
              <p className="text-[10px] text-ink-muted">
                {vtopData.totalClassesAttended !== null && vtopData.totalClassesConducted !== null
                  ? `${vtopData.totalClassesAttended}/${vtopData.totalClassesConducted} Classes Attended`
                  : "Calculated across semester"}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-surface-2 border border-line space-y-1">
              <span className="text-[11px] font-mono font-medium text-ink-muted uppercase tracking-wider block">
                Credits Completed
              </span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-ink">
                {vtopData.totalCreditsEarned ?? "—"}
                <span className="text-xs font-normal text-ink-muted ml-1">
                  / {vtopData.totalCreditsRequired ?? 160}
                </span>
              </div>
              <p className="text-[10px] text-indigo-ink font-semibold">
                {vtopData.totalCreditsRequired && vtopData.totalCreditsEarned
                  ? `${Math.round((vtopData.totalCreditsEarned / vtopData.totalCreditsRequired) * 100)}% Degree Progress`
                  : "Required for graduation"}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-surface-2 border border-line space-y-1">
              <span className="text-[11px] font-mono font-medium text-ink-muted uppercase tracking-wider block">
                Standing Arrears
              </span>
              <div className="text-xl sm:text-2xl font-mono font-bold text-ink">
                {vtopData.activeBacklogs ?? 0}
              </div>
              <p className={`text-[10px] font-semibold ${(vtopData.activeBacklogs || 0) === 0 ? "text-emerald-ink" : "text-coral-ink"}`}>
                {(vtopData.activeBacklogs || 0) === 0 ? "✓ Zero Backlogs Record" : "Backlog Action Required"}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* 4. SEMESTER SELECTION SECTION */}
      {isConnected && (
        <div className="bg-surface border border-line rounded-2xl p-5 shadow-[var(--gp-shadow-sm)] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-line">
            <div>
              <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-ink" />
                <span>Semester Academic Selection</span>
              </h3>
              <p className="text-xs text-ink-muted">
                Choose a semester to isolate and view its specific enrolled subjects, attendance, grades, and study materials.
              </p>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-surface-2 border border-line rounded-lg self-start md:self-center">
              <button
                onClick={() => setViewMode("cards")}
                className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-surface text-ink shadow-[var(--gp-shadow-sm)] font-semibold"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Card Grid</span>
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "bg-surface text-ink shadow-[var(--gp-shadow-sm)] font-semibold"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Academic Table</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-mono font-medium text-ink-muted uppercase tracking-wider">
              Available Semesters (From VTOPCC):
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
              {vtopData?.availableSemesters && vtopData.availableSemesters.length > 0 ? (
                vtopData.availableSemesters.map((sem) => {
                  const isSelected = selectedSemester === sem.id || selectedSemester === sem.name;
                  return (
                    <button
                      key={sem.id}
                      onClick={() => handleSemesterChange(sem.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-2 border ${
                        isSelected
                          ? "bg-cta text-cta-fg border-transparent font-semibold shadow-[var(--gp-shadow-sm)]"
                          : "bg-surface-2 border-line text-ink-muted hover:bg-surface-hover hover:text-ink"
                      }`}
                    >
                      <span>{sem.name || sem.id}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-emerald-accent" />}
                    </button>
                  );
                })
              ) : (
                <div className="text-xs text-ink-muted italic">
                  No semester records discovered from VTOP.
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-2 border border-line text-xs">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-semibold text-ink flex items-center gap-1.5">
                <span>Selected:</span>
                <span className="text-indigo-ink">
                  {currentSemesterMeta?.semesterName || selectedSemester || "Current Semester"}
                </span>
              </span>
              <span className="text-ink-subtle">•</span>
              <span className="text-ink-muted">
                {semesterCourses.length} Enrolled {semesterCourses.length === 1 ? "Subject" : "Subjects"}
              </span>
              {currentSemesterMeta?.sgpa !== null && currentSemesterMeta?.sgpa !== undefined && (
                <>
                  <span className="text-ink-subtle">•</span>
                  <span className="font-mono font-semibold text-emerald-ink">
                    SGPA: {Number(currentSemesterMeta.sgpa).toFixed(2)}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  placeholder="Search subject or faculty..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-surface border border-line rounded-lg text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus:border-indigo-accent"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-surface border border-line rounded-lg px-2.5 py-1.5 text-xs text-ink font-medium focus:outline-none focus:border-indigo-accent cursor-pointer"
              >
                <option value="all" className="bg-surface text-ink">All Types</option>
                <option value="theory" className="bg-surface text-ink">Theory Only</option>
                <option value="lab" className="bg-surface text-ink">Lab Only</option>
                <option value="warning" className="bg-surface text-ink">Attendance Alert (&lt;80%)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Loading States for Semester */}
      {loadingSemester && (
        <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-3 shadow-[var(--gp-shadow-sm)]">
          <RefreshCw className="w-8 h-8 text-indigo-ink animate-spin mx-auto" />
          <p className="text-xs font-semibold text-ink">Loading semester records from VTOPCC...</p>
          <p className="text-[11px] text-ink-muted">
            Fetching enrolled subjects, faculty, attendance, and grades for {selectedSemester}...
          </p>
        </div>
      )}

      {/* Error State for Semester */}
      {semesterError && !loadingSemester && (
        <div className="p-4 rounded-xl bg-coral-soft border border-coral-line text-coral-ink text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{semesterError}</span>
          </div>
          <button
            onClick={() => loadSemesterSubjects(selectedSemester)}
            className="px-3 py-1 rounded-lg bg-surface border border-coral-line text-xs font-semibold text-coral-ink hover:bg-surface-hover cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loadingSemester && !semesterError && isConnected && semesterCourses.length === 0 && (
        <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-3 shadow-[var(--gp-shadow-sm)]">
          <div className="w-12 h-12 rounded-xl bg-surface-2 text-ink-muted flex items-center justify-center mx-auto border border-line">
            <BookOpen className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold text-ink">
            No Enrolled Subjects Found for {selectedSemester}
          </h4>
          <p className="text-xs text-ink-muted max-w-sm mx-auto">
            No course registrations or marks are recorded for this selected semester in your VTOP records.
          </p>
        </div>
      )}

      {/* Navigation Tabs */}
      {!loadingSemester && isConnected && semesterCourses.length > 0 && (
        <div className="flex items-center gap-2 border-b border-line pb-2 text-xs font-medium overflow-x-auto">
          <button
            onClick={() => setActiveSectionTab("all")}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeSectionTab === "all"
                ? "bg-cta text-cta-fg font-semibold"
                : "text-ink-muted hover:text-ink hover:bg-surface-2"
            }`}
          >
            All Academic Sections
          </button>
          <button
            onClick={() => setActiveSectionTab("subjects")}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeSectionTab === "subjects"
                ? "bg-cta text-cta-fg font-semibold"
                : "text-ink-muted hover:text-ink hover:bg-surface-2"
            }`}
          >
            Enrolled Subjects ({filteredCourses.length})
          </button>
          <button
            onClick={() => setActiveSectionTab("attendance")}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeSectionTab === "attendance"
                ? "bg-cta text-cta-fg font-semibold"
                : "text-ink-muted hover:text-ink hover:bg-surface-2"
            }`}
          >
            Attendance Cards ({semesterAttendanceStats.recordedCourses})
          </button>
          <button
            onClick={() => setActiveSectionTab("grades")}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeSectionTab === "grades"
                ? "bg-cta text-cta-fg font-semibold"
                : "text-ink-muted hover:text-ink hover:bg-surface-2"
            }`}
          >
            Grades &amp; Performance
          </button>
        </div>
      )}

      {/* 2. DEDICATED ATTENDANCE GRID (INDIVIDUAL CARDS) */}
      {!loadingSemester &&
        isConnected &&
        semesterCourses.length > 0 &&
        (activeSectionTab === "all" || activeSectionTab === "attendance") && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-ink flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-ink" />
                  <span>Subject Attendance &amp; Safe Bunks</span>
                </h3>
                <p className="text-xs text-ink-muted">
                  Individual subject attendance cards with 75% cutoff threshold calculations.
                </p>
              </div>

              {semesterAttendanceStats.aggregatePct !== null && (
                <div className="flex items-center gap-2 self-start sm:self-center text-xs">
                  <span className="text-ink-muted">Semester Aggregate:</span>
                  <span className="font-mono font-semibold px-2.5 py-0.5 rounded-md bg-emerald-soft text-emerald-ink border border-emerald-line">
                    {semesterAttendanceStats.aggregatePct}% ({semesterAttendanceStats.attended}/{semesterAttendanceStats.conducted} classes)
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCourses.map((course) => {
                const att = course.attendance || {};
                const attPct = att.percentage;
                const attended = att.attended;
                const total = att.total;
                const absent = att.absent !== null && att.absent !== undefined ? att.absent : (total !== null && attended !== null ? total - attended : 0);

                const isDebarred = attPct !== null && attPct < 75;
                const isWarning = attPct !== null && attPct >= 75 && attPct < 80;
                const isSafe = attPct !== null && attPct >= 80;

                const studyUrl = course.studyMaterialUrl || getSubjectStudyMaterialUrl(course.code, course.title);

                return (
                  <div
                    key={`att-${course.code}`}
                    className={`bg-surface rounded-xl p-5 border shadow-[var(--gp-shadow-sm)] flex flex-col justify-between space-y-4 transition-colors ${
                      isDebarred
                        ? "border-coral-line"
                        : isWarning
                        ? "border-amber-line"
                        : "border-line hover:border-line-strong"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-xs px-2.5 py-0.5 rounded-md bg-indigo-soft text-indigo-ink border border-indigo-line">
                          {course.code}
                        </span>
                        <span
                          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                            attPct === null || attPct === undefined
                              ? "bg-surface-2 text-ink-muted border-line"
                              : isDebarred
                              ? "bg-coral-soft text-coral-ink border-coral-line"
                              : isWarning
                              ? "bg-amber-soft text-amber-ink border-amber-line"
                              : "bg-emerald-soft text-emerald-ink border-emerald-line"
                          }`}
                        >
                          {attPct === null || attPct === undefined
                            ? "Not Recorded"
                            : isDebarred
                            ? "Debarred Risk (<75%)"
                            : isWarning
                            ? "Warning (75-79%)"
                            : "Safe Attendance"}
                        </span>
                      </div>

                      <h4 className="text-sm font-semibold text-ink line-clamp-2 leading-snug">
                        {course.title || course.code}
                      </h4>

                      {course.faculty && (
                        <p className="text-[11px] text-ink-muted truncate flex items-center gap-1">
                          <User className="w-3 h-3 shrink-0" />
                          <span>{course.faculty}</span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-2.5 pt-1">
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-mono font-bold text-ink">
                          {attPct !== null && attPct !== undefined ? `${attPct}%` : "—"}
                        </span>
                        <span className="text-xs font-medium text-ink-muted">
                          {attended !== null && total !== null ? `${attended} / ${total} attended` : "No class logs"}
                        </span>
                      </div>

                      <div className="w-full h-2 rounded-full bg-surface-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isDebarred ? "bg-coral-accent" : isWarning ? "bg-amber-accent" : "bg-emerald-accent"
                          }`}
                          style={{ width: `${Math.min(100, attPct || 0)}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-line">
                        <div className="space-y-0.5">
                          <span className="text-ink-muted block">Absent:</span>
                          <span className="font-semibold text-coral-ink">{absent} Classes</span>
                        </div>

                        <div className="space-y-0.5 text-right">
                          {isSafe ? (
                            <>
                              <span className="text-ink-muted block">Safe to miss:</span>
                              <span className="font-semibold text-emerald-ink">
                                {att.safeBunks !== undefined && att.safeBunks > 0 ? `${att.safeBunks} classes` : "0 classes"}
                              </span>
                            </>
                          ) : isDebarred ? (
                            <>
                              <span className="text-coral-ink block">Recovery needed:</span>
                              <span className="font-semibold text-coral-ink">
                                +{att.requiredToRecover || 1} classes
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="text-amber-ink block">Borderline:</span>
                              <span className="font-semibold text-amber-ink">Do not miss</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Study Material Button */}
                    <div className="pt-2 border-t border-line flex items-center justify-between">
                      <span className="text-[10px] font-mono text-ink-muted">
                        Slot: {course.slot || "—"}
                      </span>
                      <a
                        href={studyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-soft hover:bg-indigo-accent/20 text-indigo-ink border border-indigo-line text-xs font-medium transition-colors cursor-pointer"
                        title={`Study material for ${course.title || course.code} on VHelp`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Study Material</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      {/* 3. & 5. ENROLLED SUBJECT CARDS COLUMN */}
      {!loadingSemester &&
        isConnected &&
        semesterCourses.length > 0 &&
        viewMode === "cards" &&
        (activeSectionTab === "all" || activeSectionTab === "subjects") && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-ink flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-ink" />
                  <span>Enrolled Subject Cards</span>
                </h3>
                <p className="text-xs text-ink-muted">
                  Course specifications, faculty, attendance status, grade results, and direct VHelp study materials.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCourses.map((course) => {
                const gradeInfo = getGradeBadge(course.grade);
                const attPct = course.attendance?.percentage;
                const studyUrl = course.studyMaterialUrl || getSubjectStudyMaterialUrl(course.code, course.title);
                const isExpanded = expandedCourse === course.code;
                const hasMarks = Array.isArray(course.marks) && course.marks.length > 0;

                return (
                  <div
                    key={`subj-${course.code}`}
                    className="bg-surface rounded-xl p-5 border border-line hover:border-line-strong shadow-[var(--gp-shadow-sm)] flex flex-col justify-between space-y-4 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-xs px-2.5 py-0.5 rounded-md bg-indigo-soft text-indigo-ink border border-indigo-line">
                          {course.code}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-medium uppercase px-2 py-0.5 rounded-md bg-surface-2 text-ink-muted border border-line">
                            {course.type || "Theory"}
                          </span>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-amber-soft text-amber-ink border border-amber-line">
                            {course.credits ?? 3} Credits
                          </span>
                        </div>
                      </div>

                      <h4 className="text-sm font-semibold text-ink leading-snug break-words">
                        {course.title || course.code}
                      </h4>

                      <div className="space-y-1 text-xs text-ink-muted pt-1">
                        {course.faculty && (
                          <div className="flex items-center gap-1.5 truncate">
                            <User className="w-3.5 h-3.5 text-indigo-ink shrink-0" />
                            <span className="font-medium text-ink">{course.faculty}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <Building className="w-3.5 h-3.5 text-ink-subtle shrink-0" />
                          <span>Slot: {course.slot || "—"}</span>
                          {course.venue && <span>• Venue: {course.venue}</span>}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-surface-2 border border-line text-xs">
                      <div className="space-y-0.5">
                        <span className="text-[10px] uppercase font-medium text-ink-subtle block">
                          Attendance
                        </span>
                        <span
                          className={`font-mono font-semibold inline-block ${
                            attPct == null
                              ? "text-ink-muted"
                              : attPct >= 80
                              ? "text-emerald-ink"
                              : attPct >= 75
                              ? "text-amber-ink"
                              : "text-coral-ink"
                          }`}
                        >
                          {attPct != null ? `${attPct}%` : "—"}
                        </span>
                      </div>

                      <div className="space-y-0.5 text-right">
                        <span className="text-[10px] uppercase font-medium text-ink-subtle block">
                          Grade
                        </span>
                        <span
                          className={`inline-block font-semibold px-2 py-0.5 rounded-md border text-[11px] ${gradeInfo.className}`}
                        >
                          {gradeInfo.label}
                        </span>
                      </div>
                    </div>

                    {hasMarks && (
                      <div className="space-y-2 border-t border-line pt-2">
                        <button
                          onClick={() => setExpandedCourse(isExpanded ? null : course.code)}
                          className="w-full flex items-center justify-between text-xs font-medium text-indigo-ink hover:underline cursor-pointer"
                        >
                          <span>
                            Internal Assessment Breakdown ({course.marks.length} components)
                          </span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>

                        {isExpanded && (
                          <div className="space-y-1.5 pt-1 text-[11px]">
                            {course.marks.map((m, mIdx) => (
                              <div
                                key={mIdx}
                                className="flex items-center justify-between p-2 rounded-lg bg-surface-2 border border-line"
                              >
                                <span className="font-medium text-ink">{m.title}</span>
                                <span className="font-mono font-semibold text-indigo-ink">
                                  {m.score ?? "—"} / {m.maxScore ?? 50}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pt-2 border-t border-line flex items-center justify-end">
                      <a
                        href={studyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-indigo-soft hover:bg-indigo-accent/20 text-indigo-ink border border-indigo-line text-xs font-medium transition-colors cursor-pointer"
                        title={`Open ${course.title || course.code} study material on vhelpcc.com`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Study Material</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      {/* 6. GRADES COLUMN (ACADEMIC PERFORMANCE) */}
      {!loadingSemester &&
        isConnected &&
        semesterCourses.length > 0 &&
        (activeSectionTab === "all" || activeSectionTab === "grades") && (
          <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 shadow-[var(--gp-shadow-sm)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line">
              <div>
                <h3 className="text-base font-semibold text-ink flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-ink" />
                  <span>Grades &amp; Academic Performance</span>
                </h3>
                <p className="text-xs text-ink-muted">
                  Official grades obtained for each enrolled subject in {currentSemesterMeta?.semesterName || selectedSemester}.
                </p>
              </div>

              {currentSemesterMeta?.sgpa !== null && currentSemesterMeta?.sgpa !== undefined && (
                <div className="px-3.5 py-1.5 rounded-lg bg-emerald-soft border border-emerald-line text-emerald-ink text-xs font-semibold flex items-center gap-2 self-start sm:self-center">
                  <span>Semester SGPA:</span>
                  <span className="text-base font-bold font-mono">
                    {Number(currentSemesterMeta.sgpa).toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-surface-2/90 text-ink-muted font-sans font-semibold tracking-wide text-xs border-b border-line">
                    <th className="py-2.5 px-3">Subject Code</th>
                    <th className="py-2.5 px-3">Subject Name</th>
                    <th className="py-2.5 px-3 text-center">Credits</th>
                    <th className="py-2.5 px-3 text-center">Grade Point</th>
                    <th className="py-2.5 px-3 text-center">Grade</th>
                    <th className="py-2.5 px-3 text-right">Study Material</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredCourses.map((course) => {
                    const gradeInfo = getGradeBadge(course.grade);
                    const studyUrl = course.studyMaterialUrl || getSubjectStudyMaterialUrl(course.code, course.title);

                    return (
                      <tr key={`grade-${course.code}`} className="hover:bg-surface-hover/50 transition-colors">
                        <td className="py-3 px-3 font-mono font-semibold text-ink">
                          {course.code}
                        </td>
                        <td className="py-3 px-3 font-medium text-ink max-w-[280px]">
                          <div className="truncate">{course.title || course.code}</div>
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-semibold text-ink">
                          {course.credits ?? 3}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-ink-muted">
                          {course.gradePoint !== null && course.gradePoint !== undefined
                            ? course.gradePoint
                            : "—"}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block font-semibold px-3 py-0.5 rounded-full border text-xs ${gradeInfo.className}`}
                          >
                            {gradeInfo.label}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <a
                            href={studyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-soft hover:bg-indigo-accent/20 text-indigo-ink border border-indigo-line font-medium text-xs transition-colors"
                          >
                            <span>Study Material</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      {/* 8. ACADEMIC MASTER TABLE (TABLE VIEW) */}
      {!loadingSemester &&
        isConnected &&
        semesterCourses.length > 0 &&
        viewMode === "table" && (
          <div className="bg-surface border border-line rounded-2xl p-5 shadow-[var(--gp-shadow-sm)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div>
                <h3 className="text-base font-semibold text-ink">
                  Semester Academic Master Table
                </h3>
                <p className="text-xs text-ink-muted">
                  Full transcript for {currentSemesterMeta?.semesterName || selectedSemester}.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-surface-2/90 text-ink-muted font-sans font-semibold tracking-wide text-xs border-b border-line">
                    <th className="py-3 px-3">Code</th>
                    <th className="py-3 px-3">Subject Name</th>
                    <th className="py-3 px-3">Faculty</th>
                    <th className="py-3 px-3 text-center">Type</th>
                    <th className="py-3 px-3 text-center">Credits</th>
                    <th className="py-3 px-3 text-center">Slot / Venue</th>
                    <th className="py-3 px-3 text-center">Attendance</th>
                    <th className="py-3 px-3 text-center">Grade</th>
                    <th className="py-3 px-3 text-right">Study Material</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredCourses.map((course) => {
                    const gradeInfo = getGradeBadge(course.grade);
                    const attPct = course.attendance?.percentage;
                    const studyUrl = course.studyMaterialUrl || getSubjectStudyMaterialUrl(course.code, course.title);

                    return (
                      <tr key={`table-${course.code}`} className="hover:bg-surface-hover/50 transition-colors">
                        <td className="py-3 px-3 font-mono font-semibold text-ink">
                          {course.code}
                        </td>
                        <td className="py-3 px-3 font-medium text-ink max-w-[220px]">
                          <div className="truncate">{course.title || course.code}</div>
                        </td>
                        <td className="py-3 px-3 text-ink-muted max-w-[160px] truncate">
                          {course.faculty || "—"}
                        </td>
                        <td className="py-3 px-3 text-center capitalize text-ink-muted">
                          {course.type || "Theory"}
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-semibold text-ink">
                          {course.credits ?? 3}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-[11px] text-ink">
                          <div>{course.slot || "—"}</div>
                          {course.venue && <div className="text-[10px] text-ink-muted">{course.venue}</div>}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                              attPct == null
                                ? "text-ink-muted bg-surface-2 border-line"
                                : attPct >= 80
                                ? "text-emerald-ink bg-emerald-soft border-emerald-line"
                                : attPct >= 75
                                ? "text-amber-ink bg-amber-soft border-amber-line"
                                : "text-coral-ink bg-coral-soft border-coral-line"
                            }`}
                          >
                            {attPct != null ? `${attPct}%` : "—"}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block font-semibold px-2 py-0.5 rounded-md border text-[11px] ${gradeInfo.className}`}
                          >
                            {gradeInfo.label}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <a
                            href={studyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-soft hover:bg-indigo-accent/20 text-indigo-ink border border-indigo-line font-medium text-xs transition-colors"
                          >
                            <span>Study Material</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      {/* VTOP LIVE LOGIN MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm animate-in fade-in">
          <div className="bg-surface rounded-2xl p-6 border border-line-strong max-w-md w-full shadow-[var(--gp-shadow-lg)] space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-soft border border-indigo-line text-indigo-ink flex items-center justify-center font-bold">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink">VTOP Live Portal Login</h3>
                  <p className="text-[11px] text-ink-muted">Authenticate directly with vtopcc.vit.ac.in</p>
                </div>
              </div>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-ink-muted hover:text-ink p-1 rounded-lg hover:bg-surface-2 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-coral-soft border border-coral-line text-coral-ink text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleLiveVtopLogin} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-ink-muted mb-1">
                  VIT Campus Portal
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-surface-2 border border-line">
                  {[
                    { id: "vellore", label: "VIT Vellore", sub: "vtop.vit.ac.in" },
                    { id: "chennai", label: "VIT Chennai", sub: "vtopcc.vit.ac.in" },
                  ].map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        if (vtopCampus !== c.id) {
                          setVtopCampus(c.id);
                          setSessionId("");
                          fetchLiveCaptcha(null, c.id);
                        }
                      }}
                      className={`px-2.5 py-1.5 rounded-md text-left transition-colors cursor-pointer ${
                        vtopCampus === c.id
                          ? "bg-surface text-ink border border-line shadow-xs"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      <div className="font-semibold text-[11px]">{c.label}</div>
                      <div className="font-mono text-[10px] text-ink-subtle">{c.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-medium text-ink-muted mb-1">
                  Registration Number
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. 22BCE1024"
                  required
                  className="w-full bg-surface-2 border border-line rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink-subtle font-mono focus:outline-none focus:bg-surface focus:border-indigo-accent"
                />
              </div>

              <div>
                <label className="block font-medium text-ink-muted mb-1">
                  VTOP Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full bg-surface-2 border border-line rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:bg-surface focus:border-indigo-accent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Live Captcha */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-medium text-ink-muted">Security Captcha</label>
                  <button
                    type="button"
                    onClick={() => fetchLiveCaptcha(sessionId)}
                    disabled={loadingCaptcha}
                    className="text-[11px] text-indigo-ink hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className={`w-3 h-3 ${loadingCaptcha ? "animate-spin" : ""}`} />
                    <span>Refresh Captcha</span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className={`h-10 w-28 rounded-md border border-line flex items-center justify-center overflow-hidden shrink-0 ${
                      captchaImage ? "bg-white p-1" : "bg-surface-2"
                    }`}
                  >
                    {captchaImage ? (
                      <img
                        src={normalizeCaptchaImageSrc(captchaImage)}
                        alt="VTOP Captcha"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] text-ink-muted">Loading...</span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={captchaText}
                    onChange={(e) => {
                      setCaptchaText(e.target.value);
                      setOcrSuggested(false);
                    }}
                    placeholder="Enter captcha (case-sensitive)"
                    required
                    className="w-full bg-surface-2 border border-line rounded-lg px-3 py-2 text-sm font-mono text-ink placeholder:text-ink-subtle focus:outline-none focus:bg-surface focus:border-indigo-accent"
                  />
                </div>
                {ocrSuggested && (
                  <p className="text-[10px] font-mono text-indigo-ink">
                    Auto-OCR suggestion pre-filled — verify exact characters against the image before signing in.
                  </p>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="px-4 py-2 rounded-lg border border-line bg-surface-2 hover:bg-surface-hover text-xs font-medium text-ink cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSyncing}
                  className="px-5 py-2 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-all shadow-[var(--gp-shadow-sm)] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSyncing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>{isSyncing ? "Authenticating..." : "Login & Sync"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
