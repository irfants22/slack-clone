import api from "@/lib/axios";

export interface WorkspaceMemberUser {
  id: string;
  name: string;
  email: string;
  status: string | null;
  lastActiveAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  username: string;
  avatarUrl: string | null;
  role: string;
  user: WorkspaceMemberUser;
  joinedAt: string;
  updatedAt: string;
}

export interface GetWorkspaceMembersParams {
  limit?: number;
  search?: string;
  cursor?: string;
}

interface ApiResponse<T> {
  data: T;
  meta: {
    hasMore: boolean;
    nextCursor: string | null
  }
}

export const workspaceMemberService = {
  async getAll(
    workspaceId: string,
    params?: GetWorkspaceMembersParams,
  ): Promise<WorkspaceMember[]> {
    const response = await api.get<ApiResponse<WorkspaceMember[]>>(
      `/workspace/${encodeURIComponent(workspaceId)}/members`,
      { params },
    );

    return response.data.data;
  },
};
