export interface Room {
  _id: string;
  name: string;
  color: string;
  bookingVersion: number;
}

export interface Booking {
  _id: string;
  roomId: Pick<Room, "_id" | "name" | "color">;
  userEmail: string;
  startTime: string;
  endTime: string;
}

export interface BookingPage {
  items: Booking[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface NewBooking {
  roomId: string;
  userEmail: string;
  startTime: string;
  endTime: string;
}
