import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as appointmentService from "../services/appointment.service";
import { ApiError } from "../middleware/errorHandler";

const dateSchema = z
  .string({ required_error: "A dátum megadása kötelező." })
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Érvénytelen dátum formátum (ÉÉÉÉ-HH-NN).");

const timeSchema = z
  .string({ required_error: "Az időpont megadása kötelező." })
  .regex(/^\d{2}:\d{2}$/, "Érvénytelen időpont formátum (ÓÓ:PP).");

const statusSchema = z.enum(["foglalt", "szabad"]);

const bookingSchema = z.object({
  date: dateSchema,
  time: timeSchema,
  name: z.string().trim().min(1, "A név megadása kötelező."),
  phone: z.string().trim().min(1, "A telefonszám megadása kötelező."),
  email: z.string().trim().email("Érvényes e-mail cím szükséges."),
  notes: z.string().trim().max(1000).optional(),
});

const adminCreateSchema = z.object({
  date: dateSchema,
  time: timeSchema,
  name: z.string().trim().max(200).optional(),
  phone: z.string().trim().max(50).optional(),
  email: z.union([z.string().trim().email(), z.literal("")]).optional(),
  status: statusSchema,
  notes: z.string().trim().max(1000).optional(),
});

const adminUpdateSchema = z.object({
  date: dateSchema.optional(),
  time: timeSchema.optional(),
  name: z.string().trim().max(200).optional(),
  phone: z.string().trim().max(50).optional(),
  email: z.union([z.string().trim().email(), z.literal("")]).optional(),
  status: statusSchema.optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
});

function toApiError(err: unknown): unknown {
  if (err instanceof z.ZodError) {
    return new ApiError(400, err.errors[0]?.message ?? "Érvénytelen kérés.");
  }
  return err;
}

// GET /api/appointments/available?date=YYYY-MM-DD  (public)
export async function getAvailableTimes(req: Request, res: Response, next: NextFunction) {
  try {
    const date = dateSchema.parse(req.query.date);
    const times = await appointmentService.getAvailableTimesForDate(date);
    res.json({ date, times });
  } catch (err) {
    next(toApiError(err));
  }
}

// POST /api/appointments/book  (public)
export async function createPublicBooking(req: Request, res: Response, next: NextFunction) {
  try {
    const data = bookingSchema.parse(req.body);
    const appointment = await appointmentService.createBooking(data);
    res.status(201).json(appointment);
  } catch (err) {
    next(toApiError(err));
  }
}

// GET /api/appointments?date=&status=  (admin)
export async function listAppointments(req: Request, res: Response, next: NextFunction) {
  try {
    const date = req.query.date ? dateSchema.parse(req.query.date) : undefined;
    const status = req.query.status ? statusSchema.parse(req.query.status) : undefined;
    const appointments = await appointmentService.listAppointments({ date, status });
    res.json(appointments);
  } catch (err) {
    next(toApiError(err));
  }
}

// POST /api/appointments  (admin)
export async function createAppointment(req: Request, res: Response, next: NextFunction) {
  try {
    const data = adminCreateSchema.parse(req.body);
    const appointment = await appointmentService.createAppointment(data);
    res.status(201).json(appointment);
  } catch (err) {
    next(toApiError(err));
  }
}

// PUT /api/appointments/:id  (admin)
export async function updateAppointment(req: Request, res: Response, next: NextFunction) {
  try {
    const data = adminUpdateSchema.parse(req.body);
    const appointment = await appointmentService.updateAppointmentById(req.params.id, data);
    res.json(appointment);
  } catch (err) {
    next(toApiError(err));
  }
}

// DELETE /api/appointments/:id  (admin)
export async function deleteAppointment(req: Request, res: Response, next: NextFunction) {
  try {
    await appointmentService.deleteAppointmentById(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(toApiError(err));
  }
}
