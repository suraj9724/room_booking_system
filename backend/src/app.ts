import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { bookingRoutes, bookRoomRoutes } from "./routes/bookingRoutes.js";
import { roomRoutes } from "./routes/roomRoutes.js";

export const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/book-room", bookRoomRoutes);

app.use((_request, response) => {
  response.status(404).json({ message: "Route not found" });
});

app.use(errorHandler);
