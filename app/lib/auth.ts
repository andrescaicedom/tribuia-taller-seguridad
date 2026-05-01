import { cookies } from "next/headers";

const SESSION_SECRET = process.env.SESSION_SECRET || "lab-weak-secret";
const COOKIE_NAME = "lab_session";

// RI-07: sesión firmada débilmente con base64 + secret (sin crypto real)
function sign(payload: string): string {
  const data = Buffer.from(payload).toString("base64");
  const sig = Buffer.from(SESSION_SECRET + payload).toString("base64").slice(0, 16);
  return `${data}.${sig}`;
}

function unsign(token: string): string | null {
  try {
    const [data, sig] = token.split(".");
    const payload = Buffer.from(data, "base64").toString();
    const expectedSig = Buffer.from(SESSION_SECRET + payload).toString("base64").slice(0, 16);
    if (sig !== expectedSig) return null;
    return payload;
  } catch {
    return null;
  }
}

export function createSession(userId: number, email: string): string {
  return sign(JSON.stringify({ userId, email, ts: Date.now() }));
}

export async function getSession(): Promise<{ userId: number; email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = unsign(token);
  if (!payload) return null;
  try {
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

export { COOKIE_NAME };
