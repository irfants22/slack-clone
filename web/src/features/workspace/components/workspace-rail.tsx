"use client";

import { useEffect, useState } from "react";
import { type Workspace, workspaceService } from "../services/workspace.service";
import Link from "next/link";

interface WorkspaceRailProps {
  activeWorkspaceId: string;
}

const WorkspaceRail = ({ activeWorkspaceId }: WorkspaceRailProps) => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);

  useEffect(() => {
    async function fetchWorkspaces() {
      try {
        const data = await workspaceService.getAll();
        setWorkspaces(data);
      } catch (error) {
        console.error("Get workspaces error:", error);
      }
    }

    fetchWorkspaces();
  }, []);
  return (
    <aside className="flex h-full w-16 shrink-0 flex-col items-center gap-3 bg-[#1A1D21] py-4 text-white">
      <Link
        href="/workspaces"
        className="flex size-10 items-center justify-center rounded-xl bg-[#611F69] font-bold"
      >
        S
      </Link>

      <div className="h-px w-8 bg-white/20" />

      <div className="flex flex-col items-center gap-3">
        {workspaces.map((workspace) => {
          const isActive = workspace.id === activeWorkspaceId;

          return (
            <Link
              key={workspace.id}
              href={`/workspaces/${workspace.id}`}
              title={workspace.name}
              className={`flex size-10 items-center justify-center rounded-xl font-semibold transition-colors ${isActive ? "rounded-xl bg-[#1164A3] text-white" : "bg-[#35383C] text-gray-300 hover:bg-[#45494D]"}`}
            >
              {workspace.name.charAt(0).toUpperCase()}
            </Link>
          );
        })}
      </div>
    </aside>
  );
};

export default WorkspaceRail;
