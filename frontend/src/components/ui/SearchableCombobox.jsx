import React, { useState, useEffect, useRef } from "react";
import { Search, ChevronDown, Check, Plus, X } from "lucide-react";

export default function SearchableCombobox({
  options = [],
  value = "",
  onChange = () => {},
  placeholder = "Select or type...",
  label = "",
  error = "",
  allowCustom = true,
  customPromptPrefix = "Use custom:",
  helperText = "",
  name = "",
  id = "",
  required = false,
  icon: Icon = null,
  quickSuggestions = [],
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(value || "");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setSearchQuery(value || "");
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchQuery(value || "");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [value]);

  const filteredOptions = options.filter((opt) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return opt.toLowerCase().includes(q);
  });

  const isExactMatch = options.some(
    (opt) => opt.toLowerCase() === searchQuery.toLowerCase().trim()
  );

  const showCustomOption =
    allowCustom &&
    searchQuery.trim().length > 0 &&
    !isExactMatch;

  const totalSelectableCount =
    filteredOptions.length + (showCustomOption ? 1 : 0);

  const handleSelect = (selectedVal) => {
    onChange(selectedVal);
    setSearchQuery(selectedVal);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleInputChange = (e) => {
    const newQuery = e.target.value;
    setSearchQuery(newQuery);
    if (!isOpen) setIsOpen(true);
    setHighlightedIndex(0);
  };

  const handleInputFocus = () => {
    setIsOpen(true);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        setIsOpen(true);
        e.preventDefault();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % totalSelectableCount);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + totalSelectableCount) % totalSelectableCount);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (showCustomOption && highlightedIndex === 0) {
        handleSelect(searchQuery.trim());
      } else {
        const offset = showCustomOption ? 1 : 0;
        const actualOptionIdx = highlightedIndex - offset;
        if (actualOptionIdx >= 0 && filteredOptions[actualOptionIdx]) {
          handleSelect(filteredOptions[actualOptionIdx]);
        } else if (filteredOptions.length > 0) {
          handleSelect(filteredOptions[0]);
        } else if (allowCustom && searchQuery.trim()) {
          handleSelect(searchQuery.trim());
        }
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setSearchQuery(value || "");
      e.preventDefault();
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
    <div className="space-y-1.5 w-full text-left" ref={containerRef}>
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="text-ink-muted text-xs font-medium flex items-center gap-1.5">
            {Icon && <Icon className="w-3.5 h-3.5 text-ink-muted" />}
            <span>{label}</span>
            {required && <span className="text-coral-ink">*</span>}
          </label>
          {helperText && <span className="text-[11px] text-ink-muted">{helperText}</span>}
        </div>
      )}

      {/* Input container */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-subtle">
          <Search className="w-3.5 h-3.5" />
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
          className={`w-full h-9 pl-9 pr-14 rounded-lg bg-surface-2 border text-ink text-xs font-medium placeholder:text-ink-subtle focus:outline-none focus:bg-surface focus:border-indigo-accent focus:ring-2 focus:ring-indigo-accent/20 transition-colors ${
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
              <X className="w-3 h-3" />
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
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-ink" : ""
              }`}
            />
          </button>
        </div>

        {/* Dropdown menu */}
        {isOpen && (
          <div className="absolute z-50 mt-1 w-full max-h-60 overflow-y-auto rounded-xl bg-surface border border-line-strong shadow-[var(--gp-shadow-lg)] py-1 text-xs">
            {/* Custom option prompt */}
            {showCustomOption && (
              <button
                type="button"
                onClick={() => handleSelect(searchQuery.trim())}
                className={`w-full text-left px-3 py-2 flex items-center justify-between border-b border-line transition-colors cursor-pointer ${
                  highlightedIndex === 0
                    ? "bg-indigo-soft text-indigo-ink"
                    : "hover:bg-surface-hover text-ink"
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Plus className="w-3.5 h-3.5 text-indigo-ink shrink-0" />
                  <span className="truncate">
                    {customPromptPrefix}{" "}
                    <strong className="text-ink font-semibold">"{searchQuery.trim()}"</strong>
                  </span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-soft text-indigo-ink font-mono font-semibold uppercase tracking-wider shrink-0 ml-2">
                  Custom
                </span>
              </button>
            )}

            {/* Filtered suggestions */}
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, idx) => {
                const isSelected = value === option;
                const offset = showCustomOption ? 1 : 0;
                const isHighlighted = highlightedIndex === idx + offset;

                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleSelect(option)}
                    onMouseEnter={() => setHighlightedIndex(idx + offset)}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between transition-colors cursor-pointer ${
                      isHighlighted
                        ? "bg-surface-2 text-ink font-medium"
                        : isSelected
                        ? "bg-indigo-soft text-indigo-ink font-semibold"
                        : "text-ink hover:bg-surface-hover"
                    }`}
                  >
                    <span className="truncate">{option}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0 ml-2 text-indigo-ink" />}
                  </button>
                );
              })
            ) : !showCustomOption ? (
              <div className="px-3 py-4 text-center text-xs text-ink-muted">
                No matching options found.
              </div>
            ) : null}
          </div>
        )}
      </div>

      {error && <p className="text-[11px] font-medium text-coral-ink mt-1">{error}</p>}
    </div>
  );
}
