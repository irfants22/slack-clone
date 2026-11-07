import { NextRequest, NextResponse } from "next/server";
import { validateOrigin } from "@/lib/auth/csrf";

export async function POST(request: NextRequest) {
  const csrfError = validateOrigin(request);

  if (csrfError) {
    return csrfError;
  }

  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(request.url).origin;

  if (origin && origin !== expectedOrigin) {
    return NextResponse.json({ message: "Invalid request origin" }, { status: 403 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }

  const data = body as Record<string, unknown>;

  if (
    typeof data.name !== "string" ||
    typeof data.email !== "string" ||
    typeof data.password !== "string"
  ) {
    return NextResponse.json(
      { message: "Name, email, and password are required" },
      { status: 400 },
    );
  }

  if (!process.env.API_INTERNAL_URL) {
    console.error("API_INTERNAL_URL is not configured");

    return NextResponse.json({ message: "Service unavailable" }, { status: 503 });
  }

  try {
    const response = await fetch(`${process.env.API_INTERNAL_URL}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        password: data.password,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Register Route Error:", error);

    return NextResponse.json({ message: "Unable to register user" }, { status: 502 });
  }
}
