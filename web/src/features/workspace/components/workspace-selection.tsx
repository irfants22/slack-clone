"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

import { workspaceService, type Workspace } from "../services/workspace.service";
import CreateWorkspaceForm from "./create-workspace-form";
import { getApiError } from "@/lib/utils/get-api-error";

const WorkspaceSelection = () => {
  const router = useRouter();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkspaces = useCallback(() => {
    return workspaceService.getAll();
  }, []);

  useEffect(() => {
    let isActive = true;

    fetchWorkspaces()
      .then((data) => {
        if (isActive) {
          setWorkspaces(data);
        }
      })
      .catch((error) => {
        if (isActive) {
          setError(getApiError(error, "Failed to load workspaces."));
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [fetchWorkspaces]);

  const handleSelectWorkspace = (workspaceId: string) => {
    router.push(`/workspaces/${workspaceId}`);
  };

  const refreshWorkspaces = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchWorkspaces();
      setWorkspaces(data);
    } catch (error) {
      setError(getApiError(error, "Failed to load workspaces."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    void refreshWorkspaces();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center">
          <h1 className="text-center">Choose a workspace</h1>
          <p className="mt-2 text-gray-500">
            Select a workspace to continue to your conversations.
          </p>
        </div>

        <div className="flex justify-center">
          <Button
            onClick={() => setShowCreateForm((previous) => !previous)}
            className="bg-purple-950 hover:bg-purple-900"
          >
            Create workspace
          </Button>
        </div>

        {showCreateForm && (
          <CreateWorkspaceForm
            onCreated={() => {
              setShowCreateForm(false);
              void refreshWorkspaces();
            }}
            onCancel={() => setShowCreateForm(false)}
          />
        )}

        {isLoading && <p className="text-center text-sm text-gray-500">Loading workspaces...</p>}

        {!isLoading && error && (
          <div className="space-y-3 text-center">
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
            <Button variant="outline" onClick={handleRetry}>
              Try again
            </Button>
          </div>
        )}

        {!isLoading && !error && workspaces.length === 0 && (
          <div className="rounded-xl border border-dashed bg-white p-10 text-center">
            <h2 className="font-semibold text-gray-900">No workspaces yet</h2>
            <p className="mt-2 text-sm text-gray-500">
              Create a workspace to start collaborating with your team.
            </p>
          </div>
        )}

        {!isLoading && !error && workspaces.length > 0 && (
          <div>
            {workspaces.map((workspace) => (
              <button
                key={workspace.id}
                type="button"
                onClick={() => handleSelectWorkspace(workspace.id)}
                className="flex w-full items-center justify-between rounded-xl border bg-white p-5 text-left transition hover:border-purple-400 hover:shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="flex size-12 items-center justify-center rounded-lg bg-purple-100 text-lg font-bold text-purple-950">
                    {workspace.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h2 className="font-semibold text-gray-900">{workspace.name}</h2>
                    <p className="mt-1 text-sm text-gray-500">Workspace</p>
                  </div>
                </div>

                <span className="text-sm font-medium text-purple-950">Open →</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default WorkspaceSelection;
