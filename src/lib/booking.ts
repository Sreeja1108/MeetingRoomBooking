import { createStore } from "@/lib/store";

export type Room = {
  id: string;
  name: string;
  capacity: number;
  location: string;
  facilities: string[];
  available: boolean;
};

export type Booking = {
  id: string;
  roomId: string;
  date: string;
  start: string;
  end: string;
  purpose: string;
  owner: string;
  cancelled: boolean;
};

export const rooms = createStore<Room[]>("rooms", () => [
  { id: "r1", name: "Harbour", capacity: 4, location: "Floor 1", facilities: ["Whiteboard", "TV"], available: true },
  { id: "r2", name: "Summit", capacity: 8, location: "Floor 2", facilities: ["Video call", "TV", "Whiteboard"], available: true },
  { id: "r3", name: "Forest", capacity: 12, location: "Floor 2", facilities: ["Video call", "Projector"], available: true },
  { id: "r4", name: "Meadow", capacity: 6, location: "Floor 3", facilities: ["Whiteboard"], available: true },
  { id: "r5", name: "Atrium", capacity: 20, location: "Ground floor", facilities: ["Projector", "Video call", "Stage"], available: true },
  { id: "r6", name: "Cellar", capacity: 3, location: "Floor 1", facilities: ["Phone booth"], available: false },
]);

export const bookings = createStore<Booking[]>("bookings", () => [
  { id: "b1", roomId: "r1", date: "2030-01-07", start: "09:00", end: "10:00", purpose: "Sprint planning", owner: "Anna Lindqvist", cancelled: false },
  { id: "b2", roomId: "r2", date: "2030-01-07", start: "11:00", end: "12:30", purpose: "Client review", owner: "Ben Okafor", cancelled: false },
  { id: "b3", roomId: "r3", date: "2030-01-08", start: "14:00", end: "15:00", purpose: "Design critique", owner: "Priya Shah", cancelled: false },
  { id: "b4", roomId: "r5", date: "2030-01-08", start: "10:00", end: "11:00", purpose: "All hands", owner: "Anna Lindqvist", cancelled: false },
  { id: "b5", roomId: "r4", date: "2030-01-09", start: "13:00", end: "14:30", purpose: "Interview", owner: "Ben Okafor", cancelled: false },
]);

export const SLOT_START = "08:00";
export const SLOT_END = "18:00";

export const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export const isBookableDay = (date: string) => {
  const day = new Date(`${date}T00:00:00`).getDay();
  return day !== 0 && day !== 6;
};

export const isWithinThreeMonths = (date: string) => {
  const today = new Date();
  const limit = new Date(today.getFullYear(), today.getMonth() + 3, today.getDate());
  return new Date(`${date}T00:00:00`) <= limit;
};

export const isPastDate = (date: string) => {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return date < today;
};

/** Returns an error message, or null when the booking may be saved. */
export function validateBooking(
  input: { roomId: string; date: string; start: string; end: string; purpose: string },
  all: Booking[],
): string | null {
  const room = rooms.get().find((r) => r.id === input.roomId);
  if (!room || !room.available) return "This room is unavailable.";
  if (!input.purpose.trim()) return "Enter a meeting purpose.";
  if (isPastDate(input.date)) return "Bookings cannot be made for a past date.";
  if (!isBookableDay(input.date)) return "Bookings are only possible on weekdays.";
  if (!isWithinThreeMonths(input.date)) return "Bookings can be made up to 3 months ahead.";
  if (toMinutes(input.start) < toMinutes(SLOT_START) || toMinutes(input.end) > toMinutes(SLOT_END)) {
    return "Bookings must be between 08:00 and 18:00.";
  }
  if (toMinutes(input.end) <= toMinutes(input.start)) return "The end time must be later than the start time.";
  const clash = all.some(
    (b) =>
      !b.cancelled &&
      b.roomId === input.roomId &&
      b.date === input.date &&
      toMinutes(input.start) < toMinutes(b.end) &&
      toMinutes(b.start) < toMinutes(input.end),
  );
  if (clash) return "This room is already booked at that time.";
  return null;
}
