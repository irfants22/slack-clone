import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import setCookieParser from "set-cookie-parser";
import { coordinateRefresh, type RefreshResult } from "@/lib/auth/refresh-coordinator";
import { validateOrigin } from "@/lib/auth/csrf";

export const runtime = "nodejs";

const accessCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 30 * 60,
};

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 7 * 24 * 60 * 60,
};

class RefreshError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "RefreshError";
  }
}

async function refreshWithNestJS(refreshToken: string): Promise<RefreshResult> {
  const apiUrl = process.env.API_INTERNAL_URL;

  if (!apiUrl) {
    throw new RefreshError("Authentication service is not configured", 503);
  }

  let response: Response;

  try {
    response = await fetch(`${apiUrl}/api/auth/refresh`, {
      method: "POST",
      headers: {
        Cookie: `refreshToken=${refreshToken}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new RefreshError("Authentication server is temporarily unavailable", 503);
  }

  if (response.status === 401 || response.status === 403) {
    throw new RefreshError("Session expired or invalid", 401);
  }

  if (!response.ok) {
    throw new RefreshError("Authentication server is temporarily unavailable", 503);
  }

  let result: {
    data?: { accessToken?: string };
  };

  try {
    result = await response.json();
  } catch {
    throw new RefreshError("Invalid refresh response", 502);
  }

  const accessToken = result.data?.accessToken;

  const parsedCookies = setCookieParser.parse(response.headers.getSetCookie());

  const newRefreshToken = parsedCookies.find((cookie) => cookie.name === "refreshToken")?.value;

  if (!accessToken || !newRefreshToken) {
    throw new RefreshError("Invalid refresh response", 502);
  }

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
}

export async function POST(request: NextRequest) {
  const csrfError = validateOrigin(request);

  if (csrfError) {
    return csrfError;
  }

  const refreshToken = request.cookies.get("refreshToken")?.value;

  if (!refreshToken) {
    return NextResponse.json({ message: "Refresh token is missing" }, { status: 401 });
  }

  const tokenKey = createHash("sha256").update(refreshToken).digest("hex");

  try {
    const tokens = await coordinateRefresh(tokenKey, () => refreshWithNestJS(refreshToken));

    const nextResponse = NextResponse.json({
      message: "Token refreshed successfully",
    });

    nextResponse.cookies.set("access_token", tokens.accessToken, accessCookieOptions);

    nextResponse.cookies.set("refreshToken", tokens.refreshToken, refreshCookieOptions);

    return nextResponse;
  } catch (error) {
    if (error instanceof RefreshError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }

    console.error("Unexpected refresh error:", error);

    return NextResponse.json({ message: "Unable to refresh session" }, { status: 503 });
  }
}
