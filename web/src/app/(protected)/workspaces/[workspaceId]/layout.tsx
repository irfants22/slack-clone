import WorkspaceDashboard from "@/features/workspace/components/workspace-dashboard";
import type { ReactNode } from "react";

interface WorkspaceLayoutProps {
  children: ReactNode;
  params: Promise<{
    workspaceId: string;
  }>;
}

const WorkspaceLayout = async ({ children, params }: WorkspaceLayoutProps) => {
  const { workspaceId } = await params;

  return <WorkspaceDashboard activeWorkspaceId={workspaceId}>{children}</WorkspaceDashboard>;
};

export default WorkspaceLayout;
