import type { ReactNode } from "react";
import WorkspaceRail from "./workspace-rail";

interface WorkspaceDashboardProps {
  children: ReactNode;
  activeWorkspaceId: string;
}

const WorkspaceDashboard = ({ children, activeWorkspaceId }: WorkspaceDashboardProps) => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <WorkspaceRail activeWorkspaceId={activeWorkspaceId} />

      <aside className="w-64 shrink-0 border-r bg-[#F8F8F8]">Channel Sidebar</aside>

      <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
    </div>
  );
};

export default WorkspaceDashboard;
