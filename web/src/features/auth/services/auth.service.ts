import api from "@/lib/axios";

import type { LoginFormValues } from "../schemas/login.schema";
import type { RegisterFormValues } from "../schemas/register.schema";

export interface AuthUser {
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

export const authService = {
  async register(values: RegisterFormValues) {
    const response = await api.post<ApiResponse<AuthUser>>("/auth/register", values);

    return response.data.data;
  },

  async login(values: LoginFormValues) {
    const response = await api.post<ApiResponse<{ user: AuthUser }>>("/auth/login", values);

    return response.data.data;
  },

  async logout() {
    await api.post("/auth/logout");
  },

  async refresh() {
    await api.post("/auth/refresh");
  },

  async checkSession(): Promise<boolean> {
    const response = await api.get<{
      authenticated: boolean;
    }>("/auth/session");

    return response.data.authenticated;
  },
};
