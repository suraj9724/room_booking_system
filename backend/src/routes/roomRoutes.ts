import { Router } from "express";
import { getRooms } from "../controllers/roomController.js";

export const roomRoutes = Router();
roomRoutes.get("/", getRooms);
