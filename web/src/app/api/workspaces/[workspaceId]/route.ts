import { NextRequest, NextResponse } from "next/server";
import { validateOrigin } from "@/lib/auth/csrf";

interface RouteContext {
  params: Promise<{
    workspaceId: string;
  }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  const accessToken = request.cookies.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId } = await params;

  if (!workspaceId) {
    return NextResponse.json({ message: "Workspace ID is required" }, { status: 400 });
  }

  const apiUrl = process.env.API_INTERNAL_URL;

  if (!apiUrl) {
    return NextResponse.json({ message: "API service is not configured" }, { status: 503 });
  }

  try {
    const response = await fetch(
      `${apiUrl.replace(/\/$/, "")}/api/workspaces/${encodeURIComponent(workspaceId)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Get workspace detail error:", error);

    return NextResponse.json(
      { message: "Unable to connect to workspace service" },
      { status: 503 },
    );
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const originError = validateOrigin(request);

  if (originError) {
    return originError;
  }

  const accessToken = request.cookies.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId } = await params;

  if (!workspaceId) {
    return NextResponse.json({ message: "Workspace ID is required" }, { status: 400 });
  }

  const apiUrl = process.env.API_INTERNAL_URL;

  if (!apiUrl) {
    return NextResponse.json({ message: "API service is not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();

    const response = await fetch(
      `${apiUrl.replace(/\/$/, "")}/api/workspaces/${encodeURIComponent(workspaceId)}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Update workspace name error:", error);

    return NextResponse.json(
      { message: "Unable to connect to workspace service" },
      { status: 503 },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const originError = validateOrigin(request);

  if (originError) {
    return originError;
  }

  const accessToken = request.cookies.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId } = await params;

  if (!workspaceId) {
    return NextResponse.json({ message: "Workspace ID is required" }, { status: 400 });
  }

  const apiUrl = process.env.API_INTERNAL_URL;

  if (!apiUrl) {
    return NextResponse.json({ message: "API service is not configured" }, { status: 503 });
  }

  try {
    const response = await fetch(
      `${apiUrl.replace(/\/$/, "")}/api/workspaces/${encodeURIComponent(workspaceId)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Delete workspace error:", error);

    return NextResponse.json(
      { message: "Unable to connect to workspace service" },
      { status: 503 },
    );
  }
}
