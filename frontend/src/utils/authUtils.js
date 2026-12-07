import { getCtaFeature } from "@/config/ctaFeatures";
import { NODE_API_URL } from "@/config/api";

/**
 * Check if the user is in an active Sample Candidate Demo session.
 */
export function isDemoSession() {
  try {
    return (
      localStorage.getItem("getplaced_demo") === "true" &&
      !localStorage.getItem("getplaced_token")
    );
  } catch {
    return false;
  }
}

/**
 * Enable Demo Mode session for instant workspace exploration without signup.
 * Clears any stale JWT token/cookie so real expired sessions never leak into demo views.
 */
export function enterDemoSession() {
  try {
    localStorage.removeItem("getplaced_token");
    localStorage.removeItem("getplaced_user");
    localStorage.setItem("getplaced_demo", "true");
    if (typeof fetch !== "undefined") {
      fetch(`${NODE_API_URL}/api/users/logout`, {
        method: "POST",
        credentials: "include",
      }).catch(() => {});
    }
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Exit Demo Mode session cleanly.
 */
export function exitDemoSession() {
  try {
    localStorage.removeItem("getplaced_demo");
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Check if the user is authenticated (or exploring in Demo Mode) in the current browser session.
 */
export function isUserLoggedIn() {
  try {
    const token = localStorage.getItem("getplaced_token");
    const user = localStorage.getItem("getplaced_user");
    return Boolean(token || user || isDemoSession());
  } catch {
    return false;
  }
}

/**
 * Build the URL to navigate to when clicking a CTA.
 * If user is logged in -> direct target path (e.g. /app/resume)
 * If user is NOT logged in -> /login or /register with query parameters
 */
export function getCtaHref(ctaKey, mode = "login", customTarget = null) {
  const feature = getCtaFeature(ctaKey);
  const targetPath = customTarget || feature.targetPath || "/app";

  if (isUserLoggedIn()) {
    return targetPath;
  }

  const authRoute = mode === "register" ? "/register" : "/login";
  return `${authRoute}?cta=${feature.id}&redirect=${encodeURIComponent(targetPath)}`;
}

/**
 * Smart navigation helper for React Router
 */
export function navigateToCta(navigate, ctaKey, mode = "login", customTarget = null) {
  const href = getCtaHref(ctaKey, mode, customTarget);
  navigate(href);
}
