import api from "@/lib/axios";
import { CreateWorkspaceFormValues } from "../schemas/create-workspace.schema";

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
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

  async create(values: CreateWorkspaceFormValues): Promise<CreateWorkspaceResponse> {
    const response = await api.post<ApiResponse<CreateWorkspaceResponse>>("/workspaces", values);

    return response.data.data;
  },
};
