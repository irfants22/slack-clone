"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Settings, ChevronRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import {
  type Workspace,
  type WorkspaceDetail,
  workspaceService,
} from "../services/workspace.service";
import { userService } from "@/features/user/services/user.service";
import {
  updateWorkspaceSchema,
  type UpdateWorkspaceFormValues,
} from "../schemas/update-workspace.schema";

interface WorkspaceRailProps {
  activeWorkspaceId: string;
  workspace: WorkspaceDetail;
  onWorkspaceUpdate: (workspace: WorkspaceDetail) => void;
}

const WorkspaceRail = ({ activeWorkspaceId, workspace, onWorkspaceUpdate }: WorkspaceRailProps) => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const settingsRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    async function fetchCurrentUser() {
      try {
        const user = await userService.getCurrentUser();

        setCurrentUserId(user.id);
      } catch (error) {
        console.error("Get current user error:", error);
      }
    }

    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (!isSettingsOpen) return;

    function handleClickOutside(event: PointerEvent) {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleClickOutside);

    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
    };
  }, [isSettingsOpen]);

  const isOwner = workspace.ownerId === currentUserId;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UpdateWorkspaceFormValues>({
    resolver: zodResolver(updateWorkspaceSchema),
    defaultValues: {
      name: workspace.name,
    },
  });

  const handleUpdateWorkspace = async (values: UpdateWorkspaceFormValues) => {
    try {
      setSubmitError("");

      const updatedWorkspace = await workspaceService.update(activeWorkspaceId, {
        name: values.name,
      });

      setWorkspaces((prev) =>
        prev.map((item) =>
          item.id === updatedWorkspace.id ? { ...item, name: updatedWorkspace.name } : item,
        ),
      );

      onWorkspaceUpdate(updatedWorkspace);

      setIsRenameModalOpen(false);

      reset({ name: updatedWorkspace.name });
    } catch (error) {
      console.error("Update workspace error:", error);

      if (axios.isAxiosError(error)) {
        const errors = error.response?.data?.errors;

        if (Array.isArray(errors) && errors.length > 0) {
          setSubmitError(errors[0]);
          return;
        }
      }

      setSubmitError("Unable to update workspace name. Please try again.");
    }
  };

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

      {isOwner && (
        <div ref={settingsRef} className="relative mt-auto">
          <button
            type="button"
            title="Workspace settings"
            onClick={() => setIsSettingsOpen((prev) => !prev)}
            className="flex size-10 items-center justify-center rounded-xl bg-[#35383C] text-gray-300 transition-colors hover:bg-[#45494D] hover:text-white"
          >
            <Settings className="size-5" />
          </button>

          {isSettingsOpen && (
            <div className="absolute bottom-0 left-full z-50 ml-3 w-64 rounded-lg border border-gray-700 bg-[#222529] py-2 text-white shadow-xl">
              <div className="group relative">
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-white/10"
                >
                  <span>Edit workspace</span>
                  <ChevronRight className="size-4" />
                </button>

                <div className="absolute left-full top-0 hidden pl-1 group-hover:block group-focus-within:block">
                  <div className="w-56 rounded-lg border border-gray-700 bg-[#222529] py-2 text-white shadow-xl">
                    <button
                      type="button"
                      onClick={() => {
                        reset({ name: workspace.name });
                        setSubmitError("");
                        setIsSettingsOpen(false);
                        setIsRenameModalOpen(true);
                      }}
                      className="w-full px-4 py-3 text-left text-sm hover:bg-white/10"
                    >
                      Change name
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {isRenameModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <form
            onSubmit={handleSubmit(handleUpdateWorkspace)}
            className="w-full max-w-md rounded-xl bg-white p-6 text-gray-900 shadow-xl"
          >
            <h2 className="text-lg font-semibold">Change workspace name</h2>

            <p className="mt-2 text-sm text-gray-500">Choose a new name for your workspace.</p>

            <div className="mt-5">
              <label
                htmlFor="workspace-name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Workspace name
              </label>

              <input
                id="workspace-name"
                type="text"
                {...register("name")}
                className={`w-full rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2 ${
                  errors.name
                    ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-100"
                }`}
                placeholder="Enter workspace name"
              />

              {errors.name && <p className="mt-2 text-sm text-red-600">{errors.name.message}</p>}

              {submitError && <p className="mt-2 text-sm text-red-600">{submitError}</p>}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsRenameModalOpen(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </aside>
  );
};

export default WorkspaceRail;
