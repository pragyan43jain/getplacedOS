import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { AlertCircle, Loader2, ArrowRight, Eye, EyeOff, Sparkles } from "lucide-react";
import { NODE_API_URL } from "@/config/api";
import { getCtaFeature } from "@/config/ctaFeatures";
import { enterDemoSession, exitDemoSession } from "@/utils/authUtils";

export function RegisterForm({ className = "", ...rest }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const ctaParam = searchParams.get("cta") || searchParams.get("feature");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `${NODE_API_URL}/api/users/`,
        {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        },
        { withCredentials: true }
      );

      exitDemoSession();
      if (res.data?.token) {
        localStorage.setItem("getplaced_token", res.data.token);
      }
      if (res.data?._id) {
        localStorage.setItem("getplaced_user", JSON.stringify(res.data));
      }

      // Determine redirect path - default to AI Coach onboarding calibration
      let destination = "/onboarding";
      if (redirectParam) {
        destination = redirectParam;
      } else if (ctaParam) {
        const feature = getCtaFeature(ctaParam);
        destination = feature?.targetPath || "/onboarding";
      }

      navigate(destination);
    } catch (err) {
      console.error("Registration error:", err);
      if (!err.response) {
        setError("Network connection failed. Please try again.");
      } else if (err.response.status === 400 && err.response.data?.message?.includes("already exists")) {
        setError("An account already exists with this email.");
      } else {
        setError(err.response?.data?.message || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 w-full ${className}`} {...rest}>
      {error && (
        <div className="p-3.5 rounded-lg bg-coral-soft border border-coral-line text-coral-ink text-xs sm:text-sm font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="name" className="block text-xs font-mono font-medium uppercase tracking-wider text-ink-muted">
          Name
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Abhishek Sharma"
          required
          disabled={loading}
          className="w-full bg-surface-2 border border-line rounded-lg px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-all"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-xs font-mono font-medium uppercase tracking-wider text-ink-muted">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@university.edu"
          required
          disabled={loading}
          className="w-full bg-surface-2 border border-line rounded-lg px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-all"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-xs font-mono font-medium uppercase tracking-wider text-ink-muted">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 6 characters"
            required
            minLength={6}
            disabled={loading}
            className="w-full bg-surface-2 border border-line rounded-lg px-3.5 py-2.5 text-sm text-ink placeholder-ink-subtle focus:outline-none focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-all pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="pt-2 space-y-2">
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-cta hover:bg-cta-hover active:scale-[0.99] text-cta-fg text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            enterDemoSession();
            navigate(redirectParam || "/app");
          }}
          disabled={loading}
          className="w-full py-2.5 px-3 rounded-lg border border-indigo-line bg-indigo-soft hover:bg-indigo-accent/20 text-xs font-semibold text-indigo-ink transition-colors cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Explore Sample Candidate Demo (No Sign-Up)</span>
        </button>
      </div>
    </form>
  );
}
