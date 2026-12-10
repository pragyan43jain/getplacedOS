import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import axios from "axios";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "..", "data");
const jsonCache = new Map();

const GEMINI_MODELS = [
  "gemini-3.5-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
  "gemini-3.7-flash",
];

/**
 * Loads and caches a JSON dataset bundled inside backend-Node/data/.
 */
export function loadBundledJson(filename, fallbackValue = null) {
  if (jsonCache.has(filename)) {
    return jsonCache.get(filename);
  }
  try {
    const filePath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filePath)) return fallbackValue;
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    jsonCache.set(filename, parsed);
    return parsed;
  } catch (err) {
    console.warn(`Failed to load ${filename}:`, err.message);
    return fallbackValue;
  }
}

/**
 * Resolves configured Python FastAPI base URL if explicitly attached.
 */
export function getConfiguredPyUrl() {
  const url = String(process.env.PY_API_URL || "").trim().replace(/\/$/, "");
  if (!url) return "";
  if (process.env.NODE_ENV === "production" && /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(url)) {
    return "";
  }
  return url;
}

/**
 * Proxies a JSON/GET request to PY_API_URL when configured and healthy.
 * Returns null when PY_API_URL is absent or unreachable so integrated Node handlers serve seamlessly.
 */
export async function tryProxyJson(req, pyPath, timeoutMs = 4500) {
  const pyBase = getConfiguredPyUrl();
  if (!pyBase) return null;

  try {
    const method = (req.method || "GET").toUpperCase();
    const res = await axios({
      method,
      url: `${pyBase}${pyPath}`,
      params: method === "GET" ? req.query : undefined,
      data: method !== "GET" ? req.body : undefined,
      timeout: timeoutMs,
      validateStatus: (s) => s < 500,
    });
    if (res.status >= 200 && res.status < 400 && res.data !== undefined) {
      return { status: res.status, data: res.data };
    }
  } catch {
    // Fall through cleanly to integrated Node implementation
  }
  return null;
}

/**
 * Parses a clean JSON object from Gemini markdown/raw text output.
 */
export function extractJsonFromText(rawText) {
  if (!rawText || typeof rawText !== "string") return null;
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const objStart = candidate.indexOf("{");
    const objEnd = candidate.lastIndexOf("}");
    if (objStart >= 0 && objEnd > objStart) {
      try {
        return JSON.parse(candidate.slice(objStart, objEnd + 1));
      } catch {
        return null;
      }
    }
  }
  return null;
}

/**
 * Calls Google Gemini using the 5-model cascade via geminiCoachEngine's initialized client.
 */
export async function queryGeminiText(prompt, { jsonMode = false } = {}) {
  try {
    const { getActiveAiClient } = await import("./geminiCoachEngine.js");
    const aiClient = getActiveAiClient();
    if (!aiClient) return null;

    for (const model of GEMINI_MODELS) {
      try {
        const res = await aiClient.models.generateContent({
          model,
          contents: prompt,
          config: jsonMode ? { responseMimeType: "application/json" } : undefined,
        });
        const text = res?.text?.trim();
        if (text) return text;
      } catch {
        // Cascade to next model
      }
    }
  } catch {
    // Gemini SDK unavailable
  }
  return null;
}
