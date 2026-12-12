import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: NextRequest, { params }: { params: Promise<{ workspaceId: string }> }) {
  try {
    const { workspaceId } = await params;

    if (!workspaceId) {
      return NextResponse.json({ message: "Workspace ID is required" }, { status: 400 });
    }

    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    if (!accessToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const apiUrl = process.env.API_INTERNAL_URL;

    if (!apiUrl) {
      return NextResponse.json({ message: "API URL is not configured" }, { status: 500 });
    }

    const searchParams = request.nextUrl.searchParams;

    const queryString = searchParams.toString();

    const response = await fetch(
      `${apiUrl}/api/workspace/${encodeURIComponent(workspaceId)}/members${queryString ? `?${queryString}` : ""}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      },
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Get workspace members error:", error);

    return NextResponse.json({ message: "Internal server error" }, { status: 503 });
  }
}
