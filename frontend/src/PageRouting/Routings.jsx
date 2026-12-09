import React from 'react'
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom'
import LandingPage from '../pages/LandingPage'
import Layout from './Layout'
import AnalyzeResume from '@/pages/AnalyzeResume'
import MockInterview from '@/pages/MockInterview'
import HRPrep from '@/pages/HRPrep'
import CompanyIntelligence from '@/pages/CompanyIntelligence'

import LoginPage from '@/pages/Login'
import RegisterPage from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'
import JobRecommendations from '@/pages/JobRecommendations'
import Profile from '@/pages/Profile'
import DSAContent from '@/pages/DSAcontent'
import CodingArena from '@/pages/CodingArena'
import CodingWorkspace from '@/pages/CodingWorkspace'
import Development from '@/pages/Development'

// Group C Pages (#28 - #44)
import Academics from '@/pages/Academics'
import ProgressTracker from '@/pages/ProgressTracker'
import Milestones from '@/pages/Milestones'
import PlacementRoadmap from '@/pages/PlacementRoadmap'
import PlacementArena from '@/pages/PlacementArena'
import CareerCoach from '@/pages/CareerCoach'
import ProfessionConsult from '@/pages/ProfessionConsult'
import VtopDetails from '@/pages/VtopDetails'
import PrivacyProtection from '@/pages/PrivacyProtection'
import CanIApply from '@/pages/CanIApply'
import WhichRoleFitsMe from '@/pages/WhichRoleFitsMe'
import ThemeToggle from '@/components/common/ThemeToggle'
import GpBadge from '@/components/gp/GpBadge'
import GpButton, { GpArrow } from '@/components/gp/GpButton'
import { isDemoSession } from '@/utils/authUtils'

function ProtectedAppLayout() {
  const location = useLocation()
  let hasToken = false
  try {
    hasToken = Boolean(localStorage.getItem('getplaced_token'))
  } catch {
    // Private browsing or storage restrictions should send the visitor through sign-in.
  }

  if (!hasToken && !isDemoSession()) {
    const returnTo = `${location.pathname}${location.search}`
    return <Navigate to={`/login?redirect=${encodeURIComponent(returnTo)}`} replace />
  }

  return <Layout />
}

function TermsPage() {
  return (
    <div className="min-h-screen bg-canvas gp-dot-bg text-ink font-sans p-4 sm:p-8 md:p-12">
      <div className="max-w-4xl mx-auto space-y-6 pt-4 pb-16">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface border border-line hover:border-line-strong text-xs font-mono font-medium text-ink hover:bg-surface-hover transition-colors"
          >
            <GpArrow className="w-3.5 h-3.5 rotate-180" />
            <span>Return to Home</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <GpBadge theme="indigo" size="sm">
              Platform Policies
            </GpBadge>
            <ThemeToggle />
          </div>
        </div>

        <div className="bg-surface border border-line-strong rounded-2xl p-6 sm:p-10 space-y-8 shadow-[var(--gp-shadow-md)]">
          <div className="space-y-2 border-b border-line pb-6">
            <h1 className="text-2xl sm:text-4xl font-heading font-bold text-ink tracking-tight">
              Terms of Service
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              Welcome to getPlaced. By accessing or using the platform, interview simulation tools, resume analysis, and preparation resources, you agree to these terms.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-ink">
            <section className="p-5 rounded-xl bg-surface-2 border border-line space-y-2">
              <h2 className="text-sm font-heading font-semibold text-ink">
                1. User Account & Security
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed">
                Users are responsible for maintaining credential confidentiality. Session telemetry and simulation data are protected under standard encryption protocols. You agree to notify us immediately of any unauthorized access to your account.
              </p>
            </section>

            <section className="p-5 rounded-xl bg-surface-2 border border-line space-y-2">
              <h2 className="text-sm font-heading font-semibold text-ink">
                2. Platform Usage & AI Telemetry
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed">
                The platform provides interview practice, speech analysis, LeetCode performance synchronization, and coding environments for placement preparation. User data is strictly isolated and never utilized for public model training.
              </p>
            </section>

            <section className="p-5 rounded-xl bg-surface-2 border border-line space-y-2">
              <h2 className="text-sm font-heading font-semibold text-ink">
                3. Code Sandbox & Contest Rules
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed">
                All code submissions, challenge solutions, and squad competitions must adhere to fair-play guidelines. Automated exploitation of code execution sandboxes or submission fraud is strictly prohibited.
              </p>
            </section>

            <section className="p-5 rounded-xl bg-surface-2 border border-line space-y-2">
              <h2 className="text-sm font-heading font-semibold text-ink">
                4. Privacy & Third-Party Integrations
              </h2>
              <p className="text-xs text-ink-muted leading-relaxed">
                Public profile data retrieved from GitHub and LeetCode is processed in read-only mode to calculate candidate readiness scores. You can disconnect linked accounts anytime from your profile settings.
              </p>
            </section>
          </div>

          <div className="pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs font-mono text-ink-subtle">
              Last Updated: August 2026 • getPlaced Platform
            </span>

            <GpButton to="/app" variant="stacked" size="md">
              Enter Dashboard
            </GpButton>
          </div>
        </div>
      </div>
    </div>
  )
}

function Routings() {
  return (
    <div>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/resume" element={<AnalyzeResume />} />
          <Route path="/interview" element={<MockInterview />} />
          <Route path="/hr-prep" element={<HRPrep />} />
          <Route path="/company-intel" element={<CompanyIntelligence />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/coding" element={<CodingArena />} />
          <Route path="/coding/:slug" element={<CodingWorkspace />} />
          <Route path="/problems" element={<CodingArena />} />
          <Route path="/problems/:slug" element={<CodingWorkspace />} />
          <Route path="/dsa" element={<DSAContent />} />
          <Route path="/library" element={<DSAContent defaultTab="sheets" />} />
          <Route path="/sheets" element={<DSAContent defaultTab="sheets" />} />
          <Route path="/sheets/:sheetId" element={<DSAContent defaultTab="sheets" />} />
          <Route path="/development" element={<Development />} />
          <Route path="/job" element={<JobRecommendations />} />
          <Route path="/jobs" element={<JobRecommendations />} />
          <Route path="/role-fit" element={<WhichRoleFitsMe />} />
          <Route path="/which-role-fits-me" element={<WhichRoleFitsMe />} />
          <Route path="/can-i-apply" element={<CanIApply />} />
          <Route path="/consult" element={<ProfessionConsult />} />
          <Route path="/onboarding" element={<CareerCoach />} />
          <Route path="/onboarding/coach" element={<CareerCoach />} />
          <Route path="/privacy" element={<div className="min-h-screen bg-canvas text-ink"><PrivacyProtection /></div>} />
          <Route path="/terms" element={<TermsPage />} />

          {/* Authenticated Dashboard App Shell */}
          <Route path="/app" element={<ProtectedAppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="dsa" element={<DSAContent />} />
            <Route path="library" element={<DSAContent defaultTab="sheets" />} />
            <Route path="sheets" element={<DSAContent defaultTab="sheets" />} />
            <Route path="sheets/:sheetId" element={<DSAContent defaultTab="sheets" />} />
            <Route path="coding" element={<CodingArena />} />
            <Route path="coding/:slug" element={<CodingWorkspace />} />
            <Route path="problems" element={<CodingArena />} />
            <Route path="problems/:slug" element={<CodingWorkspace />} />
            <Route path="development" element={<Development />} />
            <Route path="resume" element={<AnalyzeResume />} />
            <Route path="interview" element={<MockInterview />} />
            <Route path="hr-prep" element={<HRPrep />} />
            <Route path="company-intel" element={<CompanyIntelligence />} />
            <Route path="job" element={<JobRecommendations />} />
            <Route path="jobs" element={<JobRecommendations />} />
            <Route path="role-fit" element={<WhichRoleFitsMe />} />
            <Route path="which-role-fits-me" element={<WhichRoleFitsMe />} />
            <Route path="can-i-apply" element={<CanIApply />} />
            <Route path="profile" element={<Profile />} />

            {/* New Group C Surfaces */}
            <Route path="academics" element={<Academics />} />
            <Route path="vtop" element={<VtopDetails />} />
            <Route path="progress" element={<ProgressTracker />} />
            <Route path="milestones" element={<Milestones />} />
            <Route path="roadmap" element={<PlacementRoadmap />} />
            <Route path="arena" element={<PlacementArena />} />
            <Route path="coach" element={<CareerCoach />} />
            <Route path="consult" element={<ProfessionConsult />} />
          </Route>
        </Routes>
      </Router>
    </div>
  )
}

export default Routings
