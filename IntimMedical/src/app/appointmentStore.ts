import { api } from "./lib/api";

export interface Appointment {
  id: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM"
  name: string;
  phone: string;
  email: string;
  status: "foglalt" | "szabad";
  notes?: string | null;
}

// Default daily appointment slots (kept here so existing UI code that
// imports DEFAULT_TIMES keeps working unchanged). The backend uses the
// exact same list when computing availability.
export const DEFAULT_TIMES = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
];

// ---------------------------------------------------------------------------
// Public endpoints - used by the booking page (no login required)
// ---------------------------------------------------------------------------

/** Returns the list of bookable times for a given "YYYY-MM-DD" date. */
export async function getAvailableTimesForDate(date: string): Promise<string[]> {
  const data = await api.get<{ date: string; times: string[] }>(
    `/appointments/available?date=${encodeURIComponent(date)}`
  );
  return data.times;
}

export interface BookingInput {
  date: string;
  time: string;
  name: string;
  phone: string;
  email: string;
  notes?: string;
}

/** Creates a new patient booking ("foglalt") for the given slot. */
export async function bookAppointment(input: BookingInput): Promise<Appointment> {
  return api.post<Appointment>("/appointments/book", input);
}

// ---------------------------------------------------------------------------
// Admin endpoints - used by the admin panel (require an active login session)
// ---------------------------------------------------------------------------

export interface AppointmentFilters {
  date?: string;
  status?: "foglalt" | "szabad";
}

/** Loads appointments for the admin panel, optionally filtered. */
export async function loadAppointments(filters: AppointmentFilters = {}): Promise<Appointment[]> {
  const params = new URLSearchParams();
  if (filters.date) params.set("date", filters.date);
  if (filters.status) params.set("status", filters.status);
  const query = params.toString() ? `?${params.toString()}` : "";
  return api.get<Appointment[]>(`/appointments${query}`);
}

export interface AdminAppointmentInput {
  date: string;
  time: string;
  name?: string;
  phone?: string;
  email?: string;
  status: "foglalt" | "szabad";
  notes?: string;
}

/** Admin: creates a new appointment row (booking or an extra open slot). */
export async function addAppointment(appt: AdminAppointmentInput): Promise<Appointment> {
  return api.post<Appointment>("/appointments", appt);
}

export type AppointmentUpdate = Partial<Omit<Appointment, "id">> & { id: string };

/** Admin: updates an existing appointment. */
export async function updateAppointment(updated: AppointmentUpdate): Promise<Appointment> {
  const { id, ...rest } = updated;
  return api.put<Appointment>(`/appointments/${id}`, rest);
}

/** Admin: deletes an appointment. */
export async function deleteAppointment(id: string): Promise<void> {
  await api.del<void>(`/appointments/${id}`);
}
