"use client";

import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import Image from "next/image";

import { workspaceMemberService, type WorkspaceMember } from "../services/workspace-member.service";
import { getApiError } from "@/lib/utils/get-api-error";

interface WorkspaceMembersPageProps {
  workspaceId: string;
}

const WorkspaceMembersPage = ({ workspaceId }: WorkspaceMembersPageProps) => {
  const [memberProfile, setMemberProfile] = useState<WorkspaceMember | null>(null);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    const fetchMemberProfile = async () => {
      try {
        setMemberProfile(null);

        const data = await workspaceMemberService.getMe(workspaceId);

        if (isActive) {
          setMemberProfile(data);
        }
      } catch (error) {
        if (!isActive) return;

        console.error("Get workspace member profile error:", error);
      }
    };

    fetchMemberProfile();
    
    return () => {
      isActive = false;
    };
  }, [workspaceId]);

  useEffect(() => {
    let isActive = true;

    const fetchMembers = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const data = await workspaceMemberService.getAll(workspaceId, {
          search: search.trim() || undefined,
        });

        if (isActive) {
          setMembers(data);
        }
      } catch (error) {
        console.error("Get workspace members error:", error);

        if (isActive) {
          setError(getApiError(error, "Failed to load members. Please try again."));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    const timeoutId = setTimeout(fetchMembers, 300);

    return () => {
      isActive = false;
      clearTimeout(timeoutId);
    };
  }, [workspaceId, search]);

  return (
    <div className="mx-auto w-full max-w-6xl px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Directory</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Find and connect with people in your workspace.
        </p>
      </div>

      <div className="border-b">
        <div className="inline-flex items-center gap-2 border-b-2 border-primary px-1 pb-3 text-sm font-semibold">
          <Users className="h-4 w-4" />
          People
        </div>
      </div>

      <div className="mt-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search people"
            maxLength={50}
            className="h-10 w-full rounded-md border bg-background pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold">People</h2>

          {!isLoading && !error && (
            <span className="text-sm text-muted-foreground">
              {members.length} {members.length === 1 ? "member" : "members"}
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-sm text-muted-foreground">Loading members...</div>
        ) : error ? (
          <div className="rounded-lg border p-8 text-center">
            <p className="text-sm text-red-500">{error}</p>
          </div>
        ) : members.length === 0 ? (
          <div className="rounded-lg border p-12 text-center">
            <Users className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
            <p className="font-medium">No people found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try searching with a different name or username.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {members.map((member) => (
              <div
                key={member.id}
                className="overflow-hidden rounded-lg border bg-background transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-3/4 w-full bg-muted">
                  {member.avatarUrl ? (
                    <Image
                      src={member.avatarUrl}
                      alt={member.user.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl font-semibold text-muted-foreground">
                      {member.user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="p-3">
                  <p className="truncate text-sm font-semibold">
                    {member.user.name}
                    {memberProfile?.user.id === member.user.id && " (You)"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkspaceMembersPage;
