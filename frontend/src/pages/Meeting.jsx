import React, { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { motion } from "framer-motion";
import { Calendar as CalendarIcon, Clock, CheckCircle2, Sparkles, BookOpen, Download, ExternalLink, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import GpBadge from "@/components/gp/GpBadge";
import GpCard from "@/components/gp/GpCard";
import GpButton from "@/components/gp/GpButton";
import "./customCalendar.css";

const upcomingModules = [
  { time: "09:00 AM", title: "Graph Algorithms & Topological Sort", type: "DSA Prep", status: "Scheduled", route: "/app/dsa" },
  { time: "02:30 PM", title: "System Design: Distributed Rate Limiter", type: "Interview", status: "Upcoming", route: "/app/interview" },
  { time: "06:00 PM", title: "Behavioral STAR Method Review", type: "Behavioral", status: "Pending", route: "/app/hr-prep" }
];

const CrazyCalendar = () => {
  const navigate = useNavigate();
  const [date, setDate] = useState(new Date());
  const [synced, setSynced] = useState(false);
  const [syncNotice, setSyncNotice] = useState("");

  const handleConnectSync = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//getPlaced Platform//Placement Roadmap Calendar//EN
BEGIN:VEVENT
SUMMARY:getPlaced Daily Placement Roadmap & AI Mock Interview
DESCRIPTION:Synchronized Placement Preparation Roadmap session.
DTSTART:${date.toISOString().replace(/-|:|\.\d+/g, "")}
DURATION:PT1H
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute("download", `getPlaced-Schedule-${date.toISOString().split("T")[0]}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSynced(true);
    setSyncNotice("iCal schedule exported successfully.");
    setTimeout(() => setSyncNotice(""), 4000);
  };

  return (
    <section
      id="calendar"
      className="py-20 md:py-28 bg-canvas gp-dot-bg text-ink relative overflow-hidden border-b border-line"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-14">
          <GpBadge theme="indigo" size="sm">
            Effortless Milestones
          </GpBadge>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-bold tracking-tight max-w-4xl text-ink mt-4">
            Structured Preparation Calendar
          </h2>
          <p className="mt-4 text-ink-muted text-sm md:text-base max-w-2xl font-sans leading-relaxed">
            Never miss a practice round or contest deadline. Coordinate daily problem targets, mock interviews, and company application timelines in one place.
          </p>
        </div>

        {/* Content Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Calendar Bento Card (6 Cols) */}
          <div className="lg:col-span-6">
            <GpCard
              theme="surface"
              shadow="lg"
              className="p-6 md:p-8 flex flex-col items-center justify-between h-full"
            >
              <div className="w-full flex items-center justify-between pb-4 mb-4 border-b border-line">
                <div className="flex items-center gap-2 font-heading font-semibold text-sm text-ink">
                  <CalendarIcon className="w-4 h-4 text-indigo-ink" />
                  <span>Milestone Calendar</span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-emerald-ink bg-emerald-soft px-2.5 py-0.5 rounded-full border border-emerald-line">
                  SYNCED
                </span>
              </div>

              <div className="w-full flex justify-center py-2">
                <Calendar
                  onChange={(d) => setDate(d)}
                  value={date}
                  className="crazy-calendar border border-line rounded-xl p-4 shadow-[var(--gp-shadow-md)]"
                  tileClassName="crazy-tile"
                />
              </div>

              <div className="mt-6 w-full flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
                <div className="inline-flex items-center gap-2 bg-surface-2 px-3.5 py-2 rounded-lg border border-line text-xs text-ink font-mono">
                  <span className="font-semibold text-ink-muted">Selected:</span>
                  <span className="font-semibold text-ink">{date.toDateString()}</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/app/roadmap")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-2 hover:bg-surface-hover text-ink border border-line text-xs font-medium transition-colors cursor-pointer"
                >
                  <span>Full Roadmap</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </GpCard>
          </div>

          {/* Daily Milestone Cards (6 Cols) */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold font-mono uppercase tracking-wider text-ink-muted">
              <span>DAILY ITINERARY</span>
              <span className="text-ink flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-ink" /> 3 Tasks Scheduled
              </span>
            </div>

            <div className="space-y-3">
              {upcomingModules.map((item, idx) => (
                <GpCard
                  key={idx}
                  theme="surface"
                  shadow="sm"
                  hoverEffect={true}
                  onClick={() => navigate(item.route)}
                  className="p-5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-soft border border-indigo-line flex items-center justify-center text-indigo-ink shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-mono font-semibold text-indigo-ink mb-0.5">
                        {item.time} • {item.type}
                      </div>
                      <div className="font-heading font-semibold text-ink text-sm md:text-base">
                        {item.title}
                      </div>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-emerald-ink bg-emerald-soft px-3 py-1 rounded-full border border-emerald-line">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{item.status}</span>
                  </div>
                </GpCard>
              ))}
            </div>

            <GpCard
              theme="surface"
              shadow="default"
              className="p-6 mt-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-heading font-semibold text-sm text-ink">
                    Calendar Sync &amp; Export
                  </h4>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Export your custom interview schedule to Apple Calendar, Google Calendar, or Outlook.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleConnectSync}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cta hover:bg-cta-hover text-cta-fg text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                >
                  {synced ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                  <span>{synced ? "Exported (.ics)" : "Export (.ics)"}</span>
                </button>
              </div>
              {syncNotice && (
                <div className="mt-3 text-xs font-medium text-emerald-ink bg-emerald-soft p-2.5 rounded-lg border border-emerald-line">
                  {syncNotice}
                </div>
              )}
            </GpCard>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CrazyCalendar;
