import { z } from "zod";

export const bookingFormSchema = z
  .object({
    roomId: z.string().min(1, "Choose a room"),
    userEmail: z.email("Enter a valid email address"),
    startTime: z.string().min(1, "Choose a start time"),
    endTime: z.string().min(1, "Choose an end time"),
  })
  .refine(
    (values) =>
      new Date(values.startTime).getTime() < new Date(values.endTime).getTime(),
    { message: "End time must be after start time", path: ["endTime"] },
  );

export type BookingFormValues = z.infer<typeof bookingFormSchema>;
