import mongoose from "mongoose";
import {
  connectToDatabase,
  disconnectFromDatabase,
} from "../config/database.js";
import "../config/env.js";
import { Room } from "../models/Room.js";

const predefinedRooms = [
  { name: "Blue Room", color: "#2563eb" },
  { name: "Red Room", color: "#dc2626" },
  { name: "Yellow Room", color: "#ca8a04" },
];

try {
  await connectToDatabase();
  for (const room of predefinedRooms) {
    await Room.updateOne(
      { name: room.name },
      { $setOnInsert: { ...room, bookingVersion: 0 } },
      { upsert: true },
    );
  }
  console.info("Predefined rooms are ready");
} catch (error) {
  console.error("Room seeding failed:", error);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) await disconnectFromDatabase();
}
