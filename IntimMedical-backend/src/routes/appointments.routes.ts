import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import {
  getAvailableTimes,
  createPublicBooking,
  listAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from "../controllers/appointments.controller";

const router = Router();

// --- Public endpoints, used by the booking page ---
router.get("/available", getAvailableTimes);
router.post("/book", createPublicBooking);

// --- Admin endpoints, used by the admin panel (require login) ---
router.get("/", requireAuth, listAppointments);
router.post("/", requireAuth, createAppointment);
router.put("/:id", requireAuth, updateAppointment);
router.delete("/:id", requireAuth, deleteAppointment);

export default router;
