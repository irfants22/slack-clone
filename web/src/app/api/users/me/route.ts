import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    if (!accessToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const apiUrl = process.env.API_INTERNAL_URL;

    if (!apiUrl) {
      return NextResponse.json({ message: "API URL is not configured" }, { status: 500 });
    }

    const response = await fetch(`${apiUrl}/api/users/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return NextResponse.json({ message: "Internal server error" }, { status: 503 });
  }
}
