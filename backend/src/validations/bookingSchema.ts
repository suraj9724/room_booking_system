import { Types } from "mongoose";
import { z } from "zod";

export const createBookingSchema = z
  .object({
    roomId: z
      .string()
      .refine((value) => Types.ObjectId.isValid(value), "Invalid room ID"),
    userEmail: z.email().max(254),
    startTime: z.iso.datetime().transform((value) => new Date(value)),
    endTime: z.iso.datetime().transform((value) => new Date(value)),
  })
  .refine((value) => value.startTime < value.endTime, {
    message: "startTime must be earlier than endTime",
    path: ["endTime"],
  });

export const listBookingsSchema = z.object({
  roomId: z
    .string()
    .refine((value) => Types.ObjectId.isValid(value), "Invalid room ID")
    .optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});
