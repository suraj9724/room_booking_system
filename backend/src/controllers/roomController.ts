import type { Request, Response } from "express";
import { Room } from "../models/Room.js";

export async function getRooms(
  _request: Request,
  response: Response,
): Promise<void> {
  const rooms = await Room.find().sort({ name: 1 }).lean();
  response.json(rooms);
}
