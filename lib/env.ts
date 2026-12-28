/**
 * Minimal, dependency-free environment loader compatible with:
 * - Local Deno / Deno Deploy (`Deno.env` + `.env` file)
 * - Netlify Edge Functions (`Netlify.env`)
 * Never overrides already-set runtime environment variables.
 */
const loadedVars = new Map<string, string>();
let envLoaded = false;

interface NetlifyGlobal {
  env?: {
    get(key: string): string | undefined;
  };
}

export function isNetlifyEdgeRuntime(): boolean {
  const g = globalThis as unknown as { Netlify?: NetlifyGlobal };
  return Boolean(g.Netlify?.env);
}

function parseEnvLine(rawLine: string): [string, string] | null {
  const line = rawLine.trim();
  if (!line || line.startsWith("#")) return null;
  const eqIndex = line.indexOf("=");
  if (eqIndex <= 0) return null;

  const key = line.slice(0, eqIndex).trim();
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) return null;

  let value = line.slice(eqIndex + 1).trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  return [key, value];
}

export async function loadDotEnv(filePath = ".env"): Promise<void> {
  if (envLoaded || isNetlifyEdgeRuntime()) {
    envLoaded = true;
    return;
  }
  envLoaded = true;
  try {
    if (typeof Deno === "undefined" || typeof Deno.readTextFile !== "function") return;
    const content = await Deno.readTextFile(filePath);
    for (const line of content.split(/\r?\n/)) {
      const parsed = parseEnvLine(line);
      if (parsed) {
        loadedVars.set(parsed[0], parsed[1]);
      }
    }
  } catch (err) {
    if (typeof Deno !== "undefined" && err instanceof Deno.errors.NotFound) return;
    // Ignore permission errors in restricted serverless sandboxes
    if (err instanceof Error && err.name === "PermissionDenied") return;
    console.error("[env] Failed to read .env file:", err instanceof Error ? err.message : "unknown error");
  }
}

export function getEnv(key: string, fallback = ""): string {
  const g = globalThis as unknown as { Netlify?: NetlifyGlobal };
  const fromNetlify = g.Netlify?.env?.get(key);
  if (fromNetlify !== undefined && fromNetlify !== "") return fromNetlify;

  try {
    if (typeof Deno !== "undefined" && Deno.env?.get) {
      const fromDeno = Deno.env.get(key);
      if (fromDeno !== undefined && fromDeno !== "") return fromDeno;
    }
  } catch {
    // Env read permission not granted for this key
  }

  return loadedVars.get(key) ?? fallback;
}

export function getEnvBool(key: string, fallback = false): boolean {
  const raw = getEnv(key, "").trim().toLowerCase();
  if (!raw) return fallback;
  return raw === "true" || raw === "1" || raw === "yes";
}

export function getEnvNumber(key: string, fallback: number): number {
  const raw = getEnv(key, "").trim();
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}
