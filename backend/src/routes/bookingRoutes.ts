import { Router } from "express";
import {
  getBookings,
  createBooking,
} from "../controllers/bookingController.js";

export const bookingRoutes = Router();
bookingRoutes.get("/", getBookings);

export const bookRoomRoutes = Router();
bookRoomRoutes.post("/", createBooking);
