const GAP_LABELS = {
  dsa: "DSA",
  system_design: "System Design",
  resume: "Resume ATS",
  projects: "Projects",
  hr: "HR & Behavioral",
  academics: "Academics",
};

const ROLE_VISUALS = {
  "SDE & Systems": {
    avatarClass: "from-indigo-500 to-violet-600 text-white",
    stripClass: "from-indigo-500/70 via-violet-500/60 to-transparent",
    accentTheme: "indigo",
  },
  "ML & AI": {
    avatarClass: "from-emerald-500 to-teal-600 text-white",
    stripClass: "from-emerald-500/70 via-teal-500/60 to-transparent",
    accentTheme: "emerald",
  },
  "Product & Consulting": {
    avatarClass: "from-amber-500 to-orange-600 text-white",
    stripClass: "from-amber-500/70 via-orange-500/60 to-transparent",
    accentTheme: "amber",
  },
  "Resume & HR": {
    avatarClass: "from-rose-500 to-pink-600 text-white",
    stripClass: "from-rose-500/70 via-pink-500/60 to-transparent",
    accentTheme: "coral",
  },
  "Higher Studies": {
    avatarClass: "from-sky-500 to-blue-600 text-white",
    stripClass: "from-sky-500/70 via-blue-500/60 to-transparent",
    accentTheme: "blue",
  },
};

export function getConsultantVisual(roleCategory) {
  return ROLE_VISUALS[roleCategory] || ROLE_VISUALS["SDE & Systems"];
}

/**
 * Replaces raw snake_case pillar identifiers with readable UI copy.
 */
export function humanizeConsultText(text = "") {
  return String(text).replace(/\b(system_design|dsa|resume|projects|hr|academics)\b/g, (key) => {
    return GAP_LABELS[key] || key;
  });
}

export function formatGapTag(gapKey = "") {
  return GAP_LABELS[gapKey] || gapKey;
}
