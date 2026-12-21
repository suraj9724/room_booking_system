import { Box, Card, CardActionArea, CardContent, Typography } from "@mui/material";
import type { Room } from "../types";

interface RoomCardsProps {
  rooms: Room[];
  selectedRoomId: string | null;
  onSelect: (roomId: string) => void;
}

export function RoomCards({ rooms, selectedRoomId, onSelect }: RoomCardsProps) {
  return (
    <Box className="room-grid">
      {rooms.map((room) => (
        <Card
          key={room._id}
          className="room-card"
          variant="outlined"
          sx={{
            borderColor: selectedRoomId === room._id ? room.color : "divider",
            boxShadow: selectedRoomId === room._id
              ? `0 5px 18px ${room.color}20`
              : "none",
          }}
        >
          <CardActionArea onClick={() => onSelect(room._id)}>
            <CardContent sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2.5,
                  bgcolor: `${room.color}18`,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Box sx={{ width: 14, height: 14, borderRadius: "50%", bgcolor: room.color }} />
              </Box>
              <Box>
                <Typography fontWeight={700}>{room.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {selectedRoomId === room._id ? "Showing bookings" : "Select to filter"}
                </Typography>
              </Box>
            </CardContent>
          </CardActionArea>
        </Card>
      ))}
    </Box>
  );
}
