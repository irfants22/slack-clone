import axios from "axios";

export function getAuthError(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  const data = error.response?.data as { errors?: string | string[]; message?: string } | undefined;

  if (Array.isArray(data?.errors)) {
    return data.errors.join(", ");
  }

  if (typeof data?.errors === "string") {
    return data.errors;
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  return fallback;
}
