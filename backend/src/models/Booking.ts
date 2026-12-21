import { Schema, model, Types } from "mongoose";

export interface BookingDocument {
  roomId: Types.ObjectId;
  userEmail: string;
  startTime: Date;
  endTime: Date;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<BookingDocument>(
  {
    roomId: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: true,
      index: true,
    },
    userEmail: { type: String, required: true, lowercase: true, trim: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
  },
  { timestamps: true },
);

bookingSchema.index({ roomId: 1, startTime: 1, endTime: 1 });

export const Booking = model<BookingDocument>("Booking", bookingSchema);
