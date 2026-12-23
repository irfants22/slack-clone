"use client";

import { useEffect, useState, type ReactNode } from "react";

import WorkspaceRail from "./workspace-rail";
import { workspaceService, type WorkspaceDetail } from "../services/workspace.service";
import WorkspaceSidebar from "./workspace-sidebar";
import { workspaceMemberService, type WorkspaceMember } from "../services/workspace-member.service";
import { getApiError } from "@/lib/utils/get-api-error";

interface WorkspaceDashboardProps {
  children: ReactNode;
  activeWorkspaceId: string;
}

const WorkspaceDashboard = ({ children, activeWorkspaceId }: WorkspaceDashboardProps) => {
  const [workspace, setWorkspace] = useState<WorkspaceDetail | null>(null);
  const [memberProfile, setMemberProfile] = useState<WorkspaceMember | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function fetchWorkspace() {
      try {
        setIsLoading(true);
        setError(null);
        setWorkspace(null);
        setMemberProfile(null);

        const [workspaceData, profileData] = await Promise.all([
          workspaceService.getById(activeWorkspaceId),
          workspaceMemberService.getMe(activeWorkspaceId),
        ]);

        if (!isActive) return;

        setWorkspace(workspaceData);
        setMemberProfile(profileData);
      } catch (error) {
        if (!isActive) return;

        console.error("Get workspace detail error:", error);
        setError(getApiError(error, "Failed to load workspace. Please try again."));
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    fetchWorkspace();

    return () => {
      isActive = false;
    };
  }, [activeWorkspaceId]);

  if (isLoading) return <div>Loading workspace...</div>;

  if (error) return <div>{error}</div>;

  if (!workspace || !memberProfile) return <div>Workspace not found.</div>;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <WorkspaceRail
        activeWorkspaceId={activeWorkspaceId}
        workspace={workspace}
        memberProfile={memberProfile}
        onWorkspaceUpdate={setWorkspace}
      />

      <WorkspaceSidebar workspaceId={activeWorkspaceId} workspaceName={workspace.name} />

      <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
    </div>
  );
};

export default WorkspaceDashboard;
