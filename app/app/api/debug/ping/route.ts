import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

// A-09: command injection — el parámetro host se pasa directamente a ping
// Vector: ?host=localhost; cat /etc/passwd
export async function GET(req: NextRequest) {
  const host = req.nextUrl.searchParams.get("host") || "localhost";

  try {
    // RI-09: sin sanitización del parámetro
    const { stdout, stderr } = await execAsync(`ping -c 3 ${host}`, { timeout: 5000 });
    return NextResponse.json({ host, stdout, stderr });
  } catch (err) {
    const error = err as Error & { stdout?: string; stderr?: string };
    return NextResponse.json({
      host,
      error: error.message,
      stdout: error.stdout || "",
      stderr: error.stderr || "",
    }, { status: 500 });
  }
}
