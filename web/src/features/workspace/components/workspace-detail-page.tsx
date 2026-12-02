"use client";

import { useEffect, useState } from "react";
import { workspaceService, type WorkspaceDetail } from "../services/workspace.service";

interface WorkspaceDetailPageProps {
  workspaceId: string;
}

const WorkspaceDetailPage = ({ workspaceId }: WorkspaceDetailPageProps) => {
  const [workspace, setWorkspace] = useState<WorkspaceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchWorkspace() {
      try {
        setIsLoading(true);
        setError(null);

        const data = await workspaceService.getById(workspaceId);

        setWorkspace(data);
      } catch (error) {
        console.error("Get workspace detail error:", error);
        setError("Failed to load workspace. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchWorkspace();
  }, [workspaceId]);

  if (isLoading) return <div>Loading workspace...</div>;

  if (error) return <div>{error}</div>;

  if (!workspace) return <div>Workspace not found.</div>;

  return (
    <div>
      <h1>{workspace.name}</h1>

      <p>Members: {workspace._count.members}</p>
      <p>Conversations: {workspace._count.conversations}</p>
    </div>
  );
};

export default WorkspaceDetailPage;
