// Firma con Web Crypto (en vez de node:crypto) para que funcione tanto en
// las rutas normales como en el middleware, que corre en el Edge runtime.
const COOKIE_NAME = "admin_session";

async function sign(value: string): Promise<string> {
  const secret = process.env.ADMIN_SECRET ?? "dev-secret";
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function createSessionCookieValue(): Promise<string> {
  const payload = "admin";
  return `${payload}.${await sign(payload)}`;
}

export async function isValidSessionCookie(value: string | undefined): Promise<boolean> {
  if (!value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;
  const expected = await sign(payload);
  return signature === expected;
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
