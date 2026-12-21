import type { Request, Response } from "express";
import mongoose, { Types } from "mongoose";
import { HttpError } from "../middlewares/errorHandler.js";
import { Booking } from "../models/Booking.js";
import { Room } from "../models/Room.js";
import {
  createBookingSchema,
  listBookingsSchema,
} from "../validations/bookingSchema.js";

export async function getBookings(
  request: Request,
  response: Response,
): Promise<void> {
  const query = listBookingsSchema.parse(request.query);
  const filter = {
    endTime: { $gt: new Date() },
    ...(query.roomId ? { roomId: new Types.ObjectId(query.roomId) } : {}),
  };

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate("roomId", "name color")
      .sort({ startTime: 1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  response.json({
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  });
}

export async function createBooking(
  request: Request,
  response: Response,
): Promise<void> {
  const input = createBookingSchema.parse(request.body);
  if (!(await Room.exists({ _id: input.roomId }))) {
    throw new HttpError(404, "Room not found");
  }

  const session = await mongoose.startSession();
  try {
    const booking = await session.withTransaction(async () => {
      const room = await Room.findByIdAndUpdate(
        input.roomId,
        { $inc: { bookingVersion: 1 } },
        { returnDocument: "after", session },
      );
      if (!room) throw new HttpError(404, "Room not found");

      const overlap = await Booking.findOne({
        roomId: room._id,
        startTime: { $lt: input.endTime },
        endTime: { $gt: input.startTime },
      }).session(session);
      if (overlap) {
        throw new HttpError(
          409,
          "This room is already booked for the selected time",
        );
      }

      const [createdBooking] = await Booking.create(
        [{ ...input, userEmail: input.userEmail.toLowerCase() }],
        { session },
      );
      return createdBooking;
    });

    response.status(201).json({
      message: "Room booked successfully",
      booking,
    });
  } finally {
    await session.endSession();
  }
}
