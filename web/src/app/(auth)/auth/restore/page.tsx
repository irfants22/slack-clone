"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { authService } from "@/features/auth/services/auth.service";

type RecoveryStatus = "loading" | "error" | "expired";

export default function RestoreSessionPage() {
  const router = useRouter();
  const hasStarted = useRef(false);
  const isRefreshing = useRef(false);

  const [status, setStatus] = useState<RecoveryStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");

  const restoreSession = useCallback(async () => {
    if (isRefreshing.current) return;

    isRefreshing.current = true;
    setStatus("loading");
    setErrorMessage("");

    try {
      await authService.refresh();

      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        try {
          const authenticated = await authService.checkSession();

          if (authenticated) {
            router.replace("/dashboard");
            router.refresh();
            return;
          }

          setStatus("expired");
        } catch {
          setStatus("error");
          setErrorMessage("Unable to verify your session. Please try again.");
        }

        return;
      }

      setStatus("error");

      if (axios.isAxiosError(error)) {
        setErrorMessage(error.response?.data?.message ?? "Unable to restore your session.");
      } else {
        setErrorMessage("An unexpected error occurred.");
      }
    } finally {
      isRefreshing.current = false;
    }
  }, [router]);

  useEffect(() => {
    if (hasStarted.current) return;

    hasStarted.current = true;

    void restoreSession();
  }, [restoreSession]);

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md text-center">
        {status === "loading" && (
          <>
            <div
              className="mx-auto mb-5 size-9 animate-spin rounded-full border-4 border-gray-200 border-t-purple-900"
              aria-hidden="true"
            />

            <h1 className="text-xl font-semibold">Restoring your session</h1>

            <p role="status" className="mt-2 text-sm text-gray-500">
              Please wait while we restore your session.
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="text-xl font-semibold">Unable to restore session</h1>

            <p role="alert" className="mt-3 text-sm text-gray-500">
              {errorMessage}
            </p>

            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={() => void restoreSession()}>Try Again</Button>

              <Button variant="outline" onClick={() => router.replace("/login")}>
                Back to Login
              </Button>
            </div>
          </>
        )}

        {status === "expired" && (
          <>
            <h1 className="text-xl font-semibold">Session expired</h1>

            <p className="mt-3 text-sm text-gray-500">
              Your session is no longer valid. Please sign in again.
            </p>

            <Button className="mt-6" onClick={() => router.replace("/login")}>
              Sign in again
            </Button>
          </>
        )}
      </div>
    </main>
  );
}
