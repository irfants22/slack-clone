import { validateOrigin } from "@/lib/auth/csrf";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const apiUrl = process.env.API_INTERNAL_URL;

  if (!apiUrl) {
    return NextResponse.json({ message: "API service is not configured" }, { status: 503 });
  }

  try {
    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/api/workspaces`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
      headers: {
        "Cache-control": "no-store",
      },
    });
  } catch (error) {
    console.error("Get workspaces error", error);

    return NextResponse.json(
      { message: "Unable to connect to authentication service" },
      { status: 503 },
    );
  }
}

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

  const accessToken = request.cookies.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    console.error("Request body error:", error);

    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }

  const data = body as Record<string, unknown>;

  if (typeof data.name !== "string" || data.name.trim().length < 3) {
    return NextResponse.json(
      { message: "Workspace name must be at least 3 characters" },
      { status: 400 },
    );
  }

  const apiUrl = process.env.API_INTERNAL_URL;

  if (!apiUrl) {
    return NextResponse.json({ message: "API service is not configured" }, { status: 503 });
  }

  try {
    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/api/workspaces`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        name: data.name.trim(),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Create workspace route error:", error);

    return NextResponse.json({ message: "Unable to create workspace" }, { status: 502 });
  }
}
