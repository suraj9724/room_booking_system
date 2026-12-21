import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { bookingFormSchema } from "../validations/bookingFormSchema";
import type { BookingFormValues } from "../validations/bookingFormSchema";
import type { Room } from "../types";

interface BookingFormProps {
  rooms: Room[];
  selectedRoomId: string | null;
  onSubmit: (values: BookingFormValues) => Promise<string | null>;
}

export function BookingForm({ rooms, selectedRoomId, onSubmit }: BookingFormProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      roomId: rooms[0]?._id ?? "",
      userEmail: "",
      startTime: "",
      endTime: "",
    },
  });

  useEffect(() => {
    const roomId = selectedRoomId ?? rooms[0]?._id ?? "";
    reset((values) => ({ ...values, roomId }));
  }, [rooms, reset, selectedRoomId]);

  const submitForm = async (values: BookingFormValues) => {
    const bookedRoomId = await onSubmit(values);
    if (bookedRoomId) {
      reset({ roomId: bookedRoomId, userEmail: "", startTime: "", endTime: "" });
    }
  };

  return (
    <Card variant="outlined">
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Typography variant="h6" fontWeight={700}>Reserve a room</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          Enter your details and meeting time.
        </Typography>
        <Stack
          component="form"
          spacing={1.7}
          onSubmit={handleSubmit(submitForm)}
          noValidate
        >
          <Controller
            name="roomId"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth size="small" error={!!errors.roomId}>
                <InputLabel id="booking-room-label">Room</InputLabel>
                <Select {...field} labelId="booking-room-label" label="Room">
                  {rooms.map((room) => (
                    <MenuItem key={room._id} value={room._id}>{room.name}</MenuItem>
                  ))}
                </Select>
                {errors.roomId && (
                  <Typography variant="caption" color="error">
                    {errors.roomId.message}
                  </Typography>
                )}
              </FormControl>
            )}
          />
          <TextField
            label="Employee email"
            type="email"
            size="small"
            fullWidth
            {...register("userEmail")}
            error={!!errors.userEmail}
            helperText={errors.userEmail?.message}
          />
          <TextField
            label="Start date and time"
            type="datetime-local"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
            {...register("startTime")}
            error={!!errors.startTime}
            helperText={errors.startTime?.message}
          />
          <TextField
            label="End date and time"
            type="datetime-local"
            size="small"
            fullWidth
            InputLabelProps={{ shrink: true }}
            {...register("endTime")}
            error={!!errors.endTime}
            helperText={errors.endTime?.message}
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={isSubmitting || rooms.length === 0}
            sx={{ mt: 0.5, textTransform: "none", fontWeight: 700 }}
          >
            {isSubmitting ? "Booking…" : "Confirm booking"}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
