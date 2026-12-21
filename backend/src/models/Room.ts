import { Schema, model } from "mongoose";

export interface RoomDocument {
  name: string;
  color: string;
  bookingVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

const roomSchema = new Schema<RoomDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    color: { type: String, required: true },
    bookingVersion: { type: Number, default: 0, required: true },
  },
  { timestamps: true },
);

export const Room = model<RoomDocument>("Room", roomSchema, "rooms");
