import React, { useState } from "react";
import { ChevronDown, ChevronUp, CheckCircle2, AlertCircle, Wrench } from "lucide-react";

export default function ToolExecutionAccordion({ toolCalls = [], modelUsed = "" }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!toolCalls || toolCalls.length === 0) return null;

  return (
    <div className="mb-3 rounded-xl border border-line bg-surface-2/80 overflow-hidden text-xs">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 flex items-center justify-between text-ink hover:bg-surface-hover transition-colors font-mono cursor-pointer gap-2"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-5 h-5 rounded-md bg-indigo-soft text-indigo-ink flex items-center justify-center border border-indigo-line shrink-0">
            <Wrench className="w-3 h-3" />
          </div>
          <span className="text-[11px] font-semibold text-indigo-ink truncate">
            {toolCalls.length} Tool {toolCalls.length === 1 ? "Action" : "Actions"} Executed
          </span>
          {modelUsed && (
            <span className="hidden sm:inline-block text-[10px] px-1.5 py-0.5 rounded bg-surface border border-line text-ink-subtle font-normal truncate">
              {modelUsed}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-ink-muted font-sans font-medium text-xs">
          <span>{isOpen ? "Hide Details" : "View Details"}</span>
          {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-2.5 border-t border-line bg-surface space-y-2 font-sans">
          {toolCalls.map((call, idx) => {
            const isError =
              call.status === "ERROR" || call.status === "FAILED" || Boolean(call.error);
            return (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-surface-2 border border-line flex flex-col gap-1.5 text-[11px]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-ink">
                    <Wrench className="w-3.5 h-3.5 text-indigo-ink" />
                    <span className="font-semibold text-ink">
                      {call.name || call.toolName || `Tool #${idx + 1}`}
                    </span>
                  </div>
                  <span
                    className={`flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border font-semibold ${
                      isError
                        ? "text-coral-ink bg-coral-soft border-coral-line"
                        : "text-emerald-ink bg-emerald-soft border-emerald-line"
                    }`}
                  >
                    {isError ? (
                      <AlertCircle className="w-3 h-3" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3" />
                    )}
                    <span>{call.status || (isError ? "FAILED" : "SUCCESS")}</span>
                  </span>
                </div>

                {call.summary && (
                  <p className="text-ink-muted text-xs leading-relaxed">
                    {call.summary}
                  </p>
                )}

                {call.error && (
                  <p className="text-coral-ink text-[11px] font-mono bg-coral-soft p-2 rounded-md border border-coral-line">
                    {String(call.error)}
                  </p>
                )}

                {call.args &&
                  (typeof call.args === "object"
                    ? Object.keys(call.args).length > 0
                    : Boolean(call.args)) && (
                    <div className="text-[10px] font-mono text-ink-muted bg-canvas px-2.5 py-1.5 rounded-md border border-line overflow-x-auto break-all">
                      <span className="text-indigo-ink">args:</span>{" "}
                      <span>
                        {typeof call.args === "object"
                          ? JSON.stringify(call.args)
                          : String(call.args)}
                      </span>
                    </div>
                  )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
