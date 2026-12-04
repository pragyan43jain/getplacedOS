import React, { useState } from "react";
import { getCompanyDetails } from "@/data/curatedCompanies";

const SIZE_MAP = {
  xs: "w-4 h-4 text-[9px]",
  sm: "w-6 h-6 text-xs",
  md: "w-8 h-8 text-sm",
  lg: "w-10 h-10 text-base",
  xl: "w-14 h-14 text-xl",
};

export default function CompanyLogo({
  company = "",
  size = "md",
  className = "",
  rounded = "rounded-lg",
  bordered = true,
}) {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const details = getCompanyDetails(company);

  const sizeClass = SIZE_MAP[size] || SIZE_MAP.md;
  const initials = details?.name ? details.name.slice(0, 2).toUpperCase() : "GP";

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden select-none font-mono font-bold ${sizeClass} ${rounded} ${
        bordered ? "border border-line bg-surface-2" : "bg-surface-2/80"
      } ${className}`}
      title={details.fullName || details.name}
    >
      {(!imgLoaded || imgError || !details.logoUrl) && (
        <span
          className="font-mono font-bold tracking-tight"
          style={{ color: details.brandColor || "var(--gp-accent-ink)" }}
        >
          {initials}
        </span>
      )}

      {!imgError && details.logoUrl && (
        <img
          src={details.logoUrl}
          alt={`${details.name} logo`}
          className={`w-full h-full object-contain p-0.5 rounded-sm transition-opacity duration-150 ${
            imgLoaded ? "opacity-100 bg-white/95" : "opacity-0 absolute inset-0"
          }`}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          loading="lazy"
        />
      )}
    </div>
  );
}
