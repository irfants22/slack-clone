import "server-only";

import { cookies } from "next/headers";
import { jwtVerify } from "jose";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  if (!accessToken) {
    return null;
  }

  const secret = process.env.JWT_ACCESS_SECRET_KEY;

  if (!secret) {
    throw new Error("JWT_ACCESS_SECRET_KEY is not configured");
  }

  try {
    const { payload } = await jwtVerify(accessToken, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.exp !== "number" ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
    };
  } catch {
    return null;
  }
}
