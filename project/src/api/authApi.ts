// src/api/authApi.ts
import { http } from "@/lib/http";
import { clearTokens } from "@/lib/auth";

export type ChangePasswordBody = {
  old_password: string;
  new_password1: string;
  new_password2: string;
};

/** Backend inarudisha 204 No Content */
export async function changePassword(body: ChangePasswordBody): Promise<void> {
  await http.post("/api/v1/auth/change-password", body);
}

export function logout(): void {
  clearTokens();
}
