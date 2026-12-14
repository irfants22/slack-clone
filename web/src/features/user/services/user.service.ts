import api from "@/lib/axios";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  status: string | null;
  lastActiveAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  data: T;
}

export const userService = {
  async getCurrentUser(): Promise<CurrentUser> {
    const response = await api.get<ApiResponse<CurrentUser>>("/users/me");

    return response.data.data;
  },
};
