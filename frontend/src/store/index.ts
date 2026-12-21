import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import bookingReducer from "./bookingSlice";
import roomReducer from "./roomSlice";

export const store = configureStore({
  reducer: { rooms: roomReducer, bookings: bookingReducer },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
