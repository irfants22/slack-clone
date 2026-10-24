import { NextRequest, NextResponse } from "next/server";
import setCookieParser from "set-cookie-parser";
import { validateOrigin } from "@/lib/auth/csrf";

export async function POST(request: NextRequest) {
  const csrfError = validateOrigin(request);

  if (csrfError) {
    return csrfError;
  }

  try {
    const body = await request.json();

    const response = await fetch(`${process.env.API_INTERNAL_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(result, {
        status: response.status,
      });
    }

    const { accessToken } = result.data.tokens;

    const setCookieHeaders = response.headers.getSetCookie();
    const parsedCookies = setCookieParser.parse(setCookieHeaders);

    const refreshToken = parsedCookies.find((cookie) => cookie.name === "refreshToken")?.value;

    if (!refreshToken) {
      return NextResponse.json({ message: "Refresh token cookie is missing" }, { status: 502 });
    }

    const nextResponse = NextResponse.json({
      data: {
        user: result.data.user,
      },
    });

    const secure = process.env.NODE_ENV === "production";

    nextResponse.cookies.set("access_token", accessToken, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 60,
    });

    nextResponse.cookies.set("refreshToken", refreshToken, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return nextResponse;
  } catch (error) {
    console.error("Login Route Error:", error);

    return NextResponse.json({ message: "Unable to sign in" }, { status: 500 });
  }
}
