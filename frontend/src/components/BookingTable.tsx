import {
  Alert,
  Box,
  CircularProgress,
  LinearProgress,
  Pagination,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import type { BookingPage } from "../types";
import { formatDateTime } from "../utils/formatDateTime";

interface BookingTableProps {
  bookings: BookingPage | null;
  status: "idle" | "loading" | "failed";
  error: string | null;
  pageNumber: number;
  onPageChange: (page: number) => void;
}

export function BookingTable({
  bookings,
  status,
  error,
  pageNumber,
  onPageChange,
}: BookingTableProps) {
  if (status === "loading" && !bookings) {
    return (
      <Box sx={{ py: 5, display: "grid", placeItems: "center" }}>
        <CircularProgress size={26} />
        Loading bookings…
      </Box>
    );
  }

  return (
    <>
      {status === "loading" && <LinearProgress sx={{ mb: 1.5 }} />}
      {error && <Alert severity="error" sx={{ mb: 1.5 }}>{error}</Alert>}
      {bookings?.items.length ? (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Room</TableCell>
                <TableCell>Employee</TableCell>
                <TableCell>Starts</TableCell>
                <TableCell>Ends</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bookings.items.map((booking) => (
                <TableRow key={booking._id} hover>
                  <TableCell>
                    <Stack direction="row" alignItems="center" gap={1}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          bgcolor: booking.roomId.color,
                        }}
                      />
                      {booking.roomId.name}
                    </Stack>
                  </TableCell>
                  <TableCell>{booking.userEmail}</TableCell>
                  <TableCell>{formatDateTime(booking.startTime)}</TableCell>
                  <TableCell>{formatDateTime(booking.endTime)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Box sx={{ py: 5, textAlign: "center" }}>
          <Typography fontWeight={650}>No bookings yet</Typography>
          <Typography variant="body2" color="text.secondary">
            Choose a time slot to make the first reservation.
          </Typography>
        </Box>
      )}

      <Stack direction="row" justifyContent="flex-end" sx={{ pt: 2 }}>
        <Pagination
          count={Math.max(1, bookings?.pagination.totalPages ?? 1)}
          page={pageNumber}
          onChange={(_event, value) => onPageChange(value)}
          size="small"
          color="primary"
        />
      </Stack>
    </>
  );
}
