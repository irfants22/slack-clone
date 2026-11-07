import "server-only";

import { NextRequest, NextResponse } from "next/server";

export function validateOrigin(request: NextRequest): NextResponse | null {
  const origin = request.headers.get("origin");

  if (!origin) {
    return NextResponse.json({ message: "Origin header is required" }, { status: 403 });
  }

  let requestOrigin: string;

  try {
    requestOrigin = new URL(origin).origin;
  } catch {
    return NextResponse.json({ message: "Invalid request origin" }, { status: 403 });
  }

  const allowedOrigin = process.env.APP_ORIGIN;

  if (!allowedOrigin) {
    throw new Error("APP_ORIGIN is not configured");
  }

  if (requestOrigin !== new URL(allowedOrigin).origin) {
    return NextResponse.json({ message: "Request origin is not allowed" }, { status: 403 });
  }

  return null;
}
