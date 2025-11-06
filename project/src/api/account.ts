// src/api/account.ts
import http from "./http";
export type ChangePasswordPayload = { current_password: string; new_password: string };
export async function changePassword(payload: ChangePasswordPayload): Promise<void> {
  await http.post("/api/v1/auth/change-password", payload);
}
