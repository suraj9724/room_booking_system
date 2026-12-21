import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import { BookingForm } from "../components/BookingForm";
import { BookingTable } from "../components/BookingTable";
import { RoomCards } from "../components/RoomCards";
import { createBooking, fetchBookings } from "../store/bookingSlice";
import { fetchRooms, selectRoom } from "../store/roomSlice";
import { useAppDispatch, useAppSelector } from "../store";
import type { BookingFormValues } from "../validations/bookingFormSchema";
import { formatDateTime } from "../utils/formatDateTime";

interface Notice {
  message: string;
  severity: "success" | "error";
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "Could not create booking";
}

export function Dashboard() {
  const dispatch = useAppDispatch();
  const {
    items: rooms,
    status: roomsStatus,
    error: roomsError,
    selectedRoomId,
  } = useAppSelector((state) => state.rooms);
  const {
    page: bookings,
    status: bookingsStatus,
    error: bookingsError,
  } = useAppSelector((state) => state.bookings);
  const [pageNumber, setPageNumber] = useState(1);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    void dispatch(fetchRooms());
  }, [dispatch]);

  useEffect(() => {
    void dispatch(fetchBookings({ roomId: selectedRoomId, page: pageNumber }));
  }, [dispatch, selectedRoomId, pageNumber]);

  useEffect(() => {
    const endTimes = bookings?.items
      .map((booking) => new Date(booking.endTime).getTime())
      .filter(Number.isFinite);
    if (!endTimes?.length) return;

    const nextEndTime = Math.min(...endTimes);
    const refreshTimer = window.setTimeout(() => {
      void dispatch(fetchBookings({ roomId: selectedRoomId, page: pageNumber }));
    }, Math.max(nextEndTime - Date.now(), 0) + 250);

    return () => window.clearTimeout(refreshTimer);
  }, [bookings, dispatch, selectedRoomId, pageNumber]);

  const changeRoom = (roomId: string | null) => {
    dispatch(selectRoom(roomId));
    setPageNumber(1);
  };

  const refreshBookings = () => {
    void dispatch(fetchBookings({ roomId: selectedRoomId, page: pageNumber }));
  };

  const submitBooking = async (values: BookingFormValues) => {
    try {
      await dispatch(
        createBooking({
          roomId: values.roomId,
          userEmail: values.userEmail,
          startTime: new Date(values.startTime).toISOString(),
          endTime: new Date(values.endTime).toISOString(),
        }),
      ).unwrap();

      setNotice({
        message: "Your room booking is confirmed.",
        severity: "success",
      });
      refreshBookings();
      return values.roomId;
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      const roomIsUnavailable = errorMessage.toLowerCase().includes("already booked");
      setNotice({
        message: roomIsUnavailable
          ? `Room is unavailable from ${formatDateTime(values.startTime)} to ${formatDateTime(values.endTime)}.`
          : errorMessage,
        severity: "error",
      });
      refreshBookings();
      return null;
    }
  };

  return (
    <Box className="page">
      <Stack spacing={0.8} sx={{ mb: 3.5 }}>
        <Typography className="eyebrow">
          Workplace tools / room schedule
        </Typography>
        <Typography
          variant="h3"
          fontWeight={760}
          letterSpacing="-.045em"
          sx={{ fontSize: { xs: 34, md: 44 } }}
        >
          Meeting rooms
        </Typography>
        <Typography color="text.secondary">
          Find a space and reserve the time your team needs.
        </Typography>
      </Stack>

      <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>
        Available rooms
      </Typography>
      {roomsStatus === "loading" && rooms.length === 0 && (
        <CircularProgress size={26} />
      )}
      {roomsError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {roomsError}
        </Alert>
      )}
      <RoomCards
        rooms={rooms}
        selectedRoomId={selectedRoomId}
        onSelect={(roomId) =>
          changeRoom(selectedRoomId === roomId ? null : roomId)
        }
      />

      <Box className="dashboard-grid">
        <Card variant="outlined" sx={{ minWidth: 0 }}>
          <CardContent sx={{ p: { xs: 1.5, sm: 2.5 } }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", sm: "center" }}
              spacing={1.5}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  Bookings
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {bookings?.pagination.total ?? 0} reservations
                </Typography>
              </Box>
              <FormControl size="small" sx={{ minWidth: 170 }}>
                <InputLabel id="filter-room-label">Filter room</InputLabel>
                <Select
                  labelId="filter-room-label"
                  label="Filter room"
                  value={selectedRoomId ?? "all"}
                  onChange={(event) =>
                    changeRoom(
                      event.target.value === "all" ? null : event.target.value,
                    )
                  }
                >
                  <MenuItem value="all">All rooms</MenuItem>
                  {rooms.map((room) => (
                    <MenuItem key={room._id} value={room._id}>
                      {room.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            <BookingTable
              bookings={bookings}
              status={bookingsStatus}
              error={bookingsError}
              pageNumber={pageNumber}
              onPageChange={setPageNumber}
            />
          </CardContent>
        </Card>

        <BookingForm
          rooms={rooms}
          selectedRoomId={selectedRoomId}
          onSubmit={submitBooking}
        />
      </Box>

      {notice && (
        <Snackbar
          open
          autoHideDuration={4000}
          onClose={() => setNotice(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={() => setNotice(null)}
            severity={notice.severity}
            variant="filled"
          >
            {notice.message}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
}
