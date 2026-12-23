"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

import { authService } from "../services/auth.service";
import { getApiError } from "@/lib/utils/get-api-error";

const LogoutButton = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogout = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await authService.logout();

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setError(getApiError(error, "Unable to log out"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Button variant="outline" onClick={handleLogout} disabled={isLoading}>
        {isLoading ? "Signing out..." : "Log out"}
      </Button>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default LogoutButton;
