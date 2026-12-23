import axios from "axios";

interface ApiErrorResponse {
  errors?: string | string[];
  message?: string;
}

export function getApiError(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return fallback;
  }

  const data = error.response?.data;

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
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
