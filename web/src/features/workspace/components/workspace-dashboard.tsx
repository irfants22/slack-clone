"use client";

import { useEffect, useState, type ReactNode } from "react";
import WorkspaceRail from "./workspace-rail";
import { workspaceService, type WorkspaceDetail } from "../services/workspace.service";
import WorkspaceSidebar from "./workspace-sidebar";

interface WorkspaceDashboardProps {
  children: ReactNode;
  activeWorkspaceId: string;
}

const WorkspaceDashboard = ({ children, activeWorkspaceId }: WorkspaceDashboardProps) => {
  const [workspace, setWorkspace] = useState<WorkspaceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchWorkspace() {
      try {
        setIsLoading(true);
        setError(null);

        const data = await workspaceService.getById(activeWorkspaceId);

        setWorkspace(data);
      } catch (error) {
        console.error("Get workspace detail error:", error);
        setError("Failed to load workspace. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchWorkspace();
  }, [activeWorkspaceId]);

  if (isLoading) return <div>Loading workspace...</div>;

  if (error) return <div>{error}</div>;

  if (!workspace) return <div>Workspace not found.</div>;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <WorkspaceRail
        activeWorkspaceId={activeWorkspaceId}
        workspace={workspace}
        onWorkspaceUpdate={setWorkspace}
      />

      <WorkspaceSidebar workspaceId={activeWorkspaceId} workspaceName={workspace.name} />

      <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
    </div>
  );
};

export default WorkspaceDashboard;
