import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../api/client";
import type { BookingPage, NewBooking } from "../types";

interface BookingState {
  page: BookingPage | null;
  status: "idle" | "loading" | "failed";
  error: string | null;
}
const initialState: BookingState = { page: null, status: "idle", error: null };

export const fetchBookings = createAsyncThunk(
  "bookings/fetch",
  async (params: { roomId: string | null; page: number }) =>
    (
      await api.get<BookingPage>("/bookings", {
        params: {
          roomId: params.roomId ?? undefined,
          page: params.page,
          limit: 8,
        },
      })
    ).data,
);
export const createBooking = createAsyncThunk(
  "bookings/create",
  async (booking: NewBooking) => (await api.post("/book-room", booking)).data,
);

const bookingSlice = createSlice({
  name: "bookings",
  initialState,
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(fetchBookings.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.status = "idle";
        state.page = action.payload;
      })
      .addCase(fetchBookings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Could not load bookings";
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.error = action.error.message ?? "Could not create booking";
      }),
});
export default bookingSlice.reducer;
