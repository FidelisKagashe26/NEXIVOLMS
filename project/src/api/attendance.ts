import http from "./http";
import { Paginated } from "./common";

export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export type Attendance = {
  id: string;
  status: AttendanceStatus;
  created_at: string;
  updated_at: string;
  // ongeza fields nyingine zako halisi kama client, meeting, etc
};

export async function listAttendance(params?: Record<string, string>): Promise<Paginated<Attendance>> {
  const { data } = await http.get<Paginated<Attendance>>("/api/v1/attendance/", { params });
  return data;
}

export async function getAttendance(id: string): Promise<Attendance> {
  const { data } = await http.get<Attendance>(`/api/v1/attendance/${id}/`);
  return data;
}

export async function createAttendance(input: Partial<Attendance>): Promise<Attendance> {
  const { data } = await http.post<Attendance>("/api/v1/attendance/", input);
  return data;
}

export async function updateAttendance(id: string, input: Partial<Attendance>): Promise<Attendance> {
  const { data } = await http.patch<Attendance>(`/api/v1/attendance/${id}/`, input);
  return data;
}

export async function deleteAttendance(id: string): Promise<void> {
  await http.delete(`/api/v1/attendance/${id}/`);
}
