import { NextRequest, NextResponse } from "next/server";
import { validateOrigin } from "@/lib/auth/csrf";

export async function POST(request: NextRequest) {
  const csrfError = validateOrigin(request);

  if (csrfError) {
    return csrfError;
  }

  const refreshToken = request.cookies.get("refreshToken")?.value;

  if (!refreshToken) {
    return NextResponse.json({ message: "Refresh token is missing" }, { status: 401 });
  }

  try {
    const response = await fetch(`${process.env.API_INTERNAL_URL}/api/auth/logout`, {
      method: "POST",
      headers: {
        Cookie: `refreshToken=${refreshToken}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: "Unable to revoke session" },
        { status: response.status },
      );
    }

    const nextResponse = NextResponse.json({
      message: "Logged out successfully",
    });

    nextResponse.cookies.delete("access_token");
    nextResponse.cookies.delete("refreshToken");

    return nextResponse;
  } catch (error) {
    console.error("Logout Route Error:", error);

    return NextResponse.json({ message: "Unable to log out" }, { status: 502 });
  }
}
