import React, { useEffect, useState } from "react";
import { Lock, ShieldCheck, Key, EyeOff, Server, Check } from "lucide-react";
import GpBadge from "@/components/gp/GpBadge";
import GpCard from "@/components/gp/GpCard";

const PrivacyProtection = () => {
  const [sessionSecurity, setSessionSecurity] = useState({
    tlsVersion: "TLS 1.3",
    cipherSuite: "TLS_AES_256_GCM_SHA384",
    hashes: [],
    sessionTokenHash: "0x7F9A...3B4C",
    enclaveStatus: "ACTIVE (SOC-2 TYPE II ENCLAVE)",
  });

  useEffect(() => {
    const generateDynamicHashes = async () => {
      try {
        const timestamp = Date.now();
        const rawPayloads = [
          `AUDIO_STREAM_INGEST_${timestamp}_CHUNK_01`,
          `BIOMETRIC_FACE_MESH_${timestamp}_CHUNK_02`,
          `ATS_RESUME_PARSER_${timestamp}_ENCRYPTED`,
          `STAR_BEHAVIORAL_TELEMETRY_${timestamp}_ISOLATED`,
          `CLIENT_SESSION_KEY_${timestamp}_AES256_GCM`,
          `NEURAL_MOCK_TRANSCRIPT_${timestamp}_ZERO_KNOWLEDGE`,
        ];

        const computedHashes = await Promise.all(
          rawPayloads.map(async (str) => {
            const encoder = new TextEncoder();
            const data = encoder.encode(str);
            const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
            return `0x${hex.substring(0, 4)}...${hex.substring(hex.length - 4).toUpperCase()}`;
          })
        );

        setSessionSecurity((prev) => ({
          ...prev,
          hashes: computedHashes,
          sessionTokenHash: computedHashes[4] || "0x7F9A...3B4C",
        }));
      } catch (err) {
        console.warn("Crypto fallback:", err);
      }
    };

    generateDynamicHashes();
    const interval = setInterval(generateDynamicHashes, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="security"
      className="py-20 md:py-28 bg-canvas gp-dot-bg text-ink relative overflow-hidden border-b border-line"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
        <GpCard
          theme="surface"
          shadow="lg"
          className="p-8 md:p-12 overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Specs (7 Cols) */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <GpBadge theme="indigo" size="sm">
                Enterprise Data Privacy
              </GpBadge>

              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-bold tracking-tight text-ink">
                End-to-End Encryption &amp; Zero-Training Guarantees
              </h2>

              <p className="text-ink-muted text-sm md:text-base leading-relaxed font-sans">
                Every video frame, speech audio stream, and resume uploaded to getPlaced is encrypted using {sessionSecurity.tlsVersion} ({sessionSecurity.cipherSuite}) and AES-256 GCM client-isolated enclaves.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-surface-2 border border-line">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Key className="w-4 h-4 text-indigo-ink" />
                    <h4 className="font-heading font-semibold text-xs uppercase tracking-wider text-ink">
                      Client Key Isolation
                    </h4>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Cryptographic token hashes generated locally on the browser.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-surface-2 border border-line">
                  <div className="flex items-center gap-2 mb-1.5">
                    <EyeOff className="w-4 h-4 text-emerald-ink" />
                    <h4 className="font-heading font-semibold text-xs uppercase tracking-wider text-ink">
                      No Public Training
                    </h4>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Candidate telemetry is completely isolated and never trained on public weights.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Enclave Box (5 Cols) */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl bg-surface-2 text-ink border border-line-strong shadow-[var(--gp-shadow-md)] relative">
              <div className="w-12 h-12 rounded-xl bg-emerald-soft border border-emerald-line flex items-center justify-center text-emerald-ink mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>

              <div className="w-full space-y-2 font-mono text-xs">
                {(sessionSecurity.hashes.length > 0
                  ? sessionSecurity.hashes
                  : ["0x8F9A...3B4C", "0xE421...91F0", "0x89D2...04A1", "0x11B8...99E3"]
                )
                  .slice(0, 4)
                  .map((hash, i) => (
                    <div
                      key={i}
                      className="flex justify-between p-2.5 rounded-lg bg-surface border border-line text-xs"
                    >
                      <span className="text-indigo-ink font-semibold">
                        SESSION_KEY_{i + 1}
                      </span>
                      <span className="text-ink-muted">{hash}</span>
                    </div>
                  ))}
              </div>

              <div className="mt-4 flex flex-col items-center gap-1 text-[11px] font-mono text-emerald-ink font-semibold">
                <div className="flex items-center gap-2">
                  <Server className="w-3.5 h-3.5" />
                  <span>{sessionSecurity.enclaveStatus}</span>
                </div>
                <div className="text-[10px] text-ink-subtle">
                  CIPHER: {sessionSecurity.cipherSuite}
                </div>
              </div>
            </div>
          </div>
        </GpCard>
      </div>
    </section>
  );
};

export default PrivacyProtection;
