import { getServerConfig } from "./config.ts";

/**
 * Native WebCrypto Google Service Account OAuth2 JWT token generator.
 * Zero external dependencies — works directly inside Deno 2.
 */
interface CachedToken {
  accessToken: string;
  scopeKey: string;
  expiresAt: number;
}

let tokenCache: CachedToken | null = null;

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const normalized = pem.replace(/\\n/g, "\n");
  const base64 = normalized
    .replace(/-----BEGIN [^-]+-----/g, "")
    .replace(/-----END [^-]+-----/g, "")
    .replace(/\s+/g, "");
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function getGoogleAccessToken(scopes: string[]): Promise<string> {
  const cfg = getServerConfig();
  if (!cfg.serviceAccountEmail || !cfg.serviceAccountPrivateKey) {
    throw new Error("Google service account credentials are not configured.");
  }

  const scopeKey = [...scopes].sort().join(" ");
  const nowSec = Math.floor(Date.now() / 1000);
  if (tokenCache && tokenCache.scopeKey === scopeKey && tokenCache.expiresAt > nowSec + 60) {
    return tokenCache.accessToken;
  }

  const header = { alg: "RS256", typ: "JWT" };
  const claim = {
    iss: cfg.serviceAccountEmail,
    scope: scopeKey,
    aud: "https://oauth2.googleapis.com/token",
    iat: nowSec,
    exp: nowSec + 3600,
  };

  const signingInput = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(JSON.stringify(claim))}`;
  const keyData = pemToArrayBuffer(cfg.serviceAccountPrivateKey);

  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    keyData,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    new TextEncoder().encode(signingInput),
  );

  const assertion = `${signingInput}.${base64UrlEncode(new Uint8Array(signature))}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  if (!res.ok) {
    throw new Error(`Google OAuth token request failed with HTTP ${res.status}`);
  }
  const data = await res.json();
  if (!data.access_token) {
    throw new Error("Google OAuth response did not include an access_token.");
  }

  tokenCache = {
    accessToken: data.access_token,
    scopeKey,
    expiresAt: nowSec + Number(data.expires_in ?? 3600),
  };
  return data.access_token;
}
