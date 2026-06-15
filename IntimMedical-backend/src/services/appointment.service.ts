import { Prisma, AppointmentStatus } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { DEFAULT_TIMES } from "../constants";
import { ApiError } from "../middleware/errorHandler";

/**
 * Returns the list of bookable time slots for a given date, exactly the
 * same way the original front-end `getAvailableTimesForDate` did:
 *  - start with the default daily slots
 *  - add any extra slots the admin explicitly opened ("szabad")
 *  - remove any slots that are already booked ("foglalt")
 */
export async function getAvailableTimesForDate(date: string): Promise<string[]> {
  const appts = await prisma.appointment.findMany({ where: { date } });

  const foglaltTimes = appts.filter((a) => a.status === "foglalt").map((a) => a.time);
  const szabadExtraTimes = appts.filter((a) => a.status === "szabad").map((a) => a.time);

  const allTimes = Array.from(new Set([...DEFAULT_TIMES, ...szabadExtraTimes]));

  return allTimes.filter((t) => !foglaltTimes.includes(t)).sort();
}

export interface ListFilters {
  date?: string;
  status?: AppointmentStatus;
}

export async function listAppointments(filters: ListFilters) {
  return prisma.appointment.findMany({
    where: {
      ...(filters.date ? { date: filters.date } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    },
    orderBy: [{ date: "asc" }, { time: "asc" }],
  });
}

export interface BookingInput {
  date: string;
  time: string;
  name: string;
  phone: string;
  email: string;
  notes?: string;
}

/**
 * Creates a public booking. Validates that the requested slot is currently
 * available, then upserts the appointment row as "foglalt" - this covers
 * both the case where no row existed yet for this slot (a default slot) and
 * the case where the admin had opened an extra "szabad" slot that is now
 * being booked.
 */
export async function createBooking(input: BookingInput) {
  return prisma.$transaction(async (tx) => {
    const appts = await tx.appointment.findMany({ where: { date: input.date } });
    const foglaltTimes = appts.filter((a) => a.status === "foglalt").map((a) => a.time);
    const szabadExtraTimes = appts.filter((a) => a.status === "szabad").map((a) => a.time);
    const allTimes = new Set([...DEFAULT_TIMES, ...szabadExtraTimes]);

    if (!allTimes.has(input.time) || foglaltTimes.includes(input.time)) {
      throw new ApiError(409, "A kiválasztott időpont már nem elérhető. Kérjük válasszon másikat.");
    }

    return tx.appointment.upsert({
      where: { date_time: { date: input.date, time: input.time } },
      update: {
        status: "foglalt",
        name: input.name,
        phone: input.phone,
        email: input.email,
        notes: input.notes,
      },
      create: {
        date: input.date,
        time: input.time,
        status: "foglalt",
        name: input.name,
        phone: input.phone,
        email: input.email,
        notes: input.notes,
      },
    });
  });
}

export interface AdminAppointmentInput {
  date: string;
  time: string;
  name?: string;
  phone?: string;
  email?: string;
  status: AppointmentStatus;
  notes?: string;
}

export async function createAppointment(input: AdminAppointmentInput) {
  try {
    return await prisma.appointment.create({
      data: {
        date: input.date,
        time: input.time,
        name: input.name ?? "",
        phone: input.phone ?? "",
        email: input.email ?? "",
        status: input.status,
        notes: input.notes,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ApiError(409, "Erre a dátumra és időpontra már létezik bejegyzés.");
    }
    throw err;
  }
}

export interface AdminAppointmentUpdate {
  date?: string;
  time?: string;
  name?: string;
  phone?: string;
  email?: string;
  status?: AppointmentStatus;
  notes?: string | null;
}

export async function updateAppointmentById(id: string, input: AdminAppointmentUpdate) {
  try {
    return await prisma.appointment.update({
      where: { id },
      data: input,
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2002") {
        throw new ApiError(409, "Erre a dátumra és időpontra már létezik másik bejegyzés.");
      }
      if (err.code === "P2025") {
        throw new ApiError(404, "Az időpont nem található.");
      }
    }
    throw err;
  }
}

export async function deleteAppointmentById(id: string) {
  try {
    await prisma.appointment.delete({ where: { id } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      throw new ApiError(404, "Az időpont nem található.");
    }
    throw err;
  }
}
