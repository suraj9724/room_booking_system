import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../api/client";
import type { Room } from "../types";

interface RoomsState {
  items: Room[];
  status: "idle" | "loading" | "failed";
  error: string | null;
  selectedRoomId: string | null;
}

const initialState: RoomsState = {
  items: [],
  status: "idle",
  error: null,
  selectedRoomId: null,
};

export const fetchRooms = createAsyncThunk(
  "rooms/fetch",
  async () => (await api.get<Room[]>("/rooms")).data,
);

const roomSlice = createSlice({
  name: "rooms",
  initialState,
  reducers: {
    selectRoom(state, action: { payload: string | null }) {
      state.selectedRoomId = action.payload;
    },
  },
  extraReducers: (builder) =>
    builder
      .addCase(fetchRooms.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.status = "idle";
        state.items = action.payload;
        if (
          state.selectedRoomId &&
          !action.payload.some((room) => room._id === state.selectedRoomId)
        )
          state.selectedRoomId = null;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Could not load rooms";
      }),
});

export const { selectRoom } = roomSlice.actions;
export default roomSlice.reducer;
