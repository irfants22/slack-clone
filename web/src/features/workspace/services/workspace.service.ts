import api from "@/lib/axios";
import type { CreateWorkspaceFormValues } from "../schemas/create-workspace.schema";

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
}

export interface WorkspaceDetail extends Workspace {
  updatedAt: string;
  _count: {
    members: number;
    conversations: number;
  };
}

export interface UpdateWorkspaceValues {
  name: string;
}

interface ApiResponse<T> {
  data: T;
}

export interface CreateWorkspaceResponse {
  workspace: Workspace & {
    updatedAt: string;
    _count: {
      members: number;
      conversations: number;
    };
  };
  member: {
    id: string;
    username: string;
    role: string;
  };
  defaultChannel: {
    id: string;
    name: string;
    type: string;
  };
}

export const workspaceService = {
  async getAll(): Promise<Workspace[]> {
    const response = await api.get<ApiResponse<Workspace[]>>("/workspaces");

    return response.data.data;
  },

  async getById(workspaceId: string): Promise<WorkspaceDetail> {
    const response = await api.get<ApiResponse<WorkspaceDetail>>(`/workspaces/${encodeURIComponent(workspaceId)}`);

    return response.data.data;
  },

  async create(values: CreateWorkspaceFormValues): Promise<CreateWorkspaceResponse> {
    const response = await api.post<ApiResponse<CreateWorkspaceResponse>>("/workspaces", values);

    return response.data.data;
  },

  async update(workspaceId: string, values: UpdateWorkspaceValues): Promise<WorkspaceDetail> {
    const response = await api.patch<ApiResponse<WorkspaceDetail>>(`/workspaces/${encodeURIComponent(workspaceId)}`, values);

    return response.data.data;
  },

  async delete(workspaceId: string): Promise<string> {
    const response = await api.delete<ApiResponse<string>>(`/workspaces/${encodeURIComponent(workspaceId)}`);

    return response.data.data;
  },
};
