import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useUser } from "@/lib/auth";
import {
  bookings as bookingStore,
  rooms as roomStore,
  validateBooking,
  isBookableDay,
  isPastDate,
  toMinutes,
  SLOT_START,
  SLOT_END,
} from "@/lib/booking";

const slots = Array.from(
  { length: (toMinutes(SLOT_END) - toMinutes(SLOT_START)) / 15 },
  (_, i) => toMinutes(SLOT_START) + i * 15,
);
const fmt = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const today = new Date().toISOString().slice(0, 10);

const Schedule = () => {
  const [params, setParams] = useSearchParams();
  const user = useUser();
  const rooms = roomStore.use();
  const all = bookingStore.use();
  const [date, setDate] = useState(today);
  const [roomId, setRoomId] = useState(params.get("room") ?? rooms[0]?.id ?? "");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("10:00");
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  const dayBookings = all.filter((b) => b.roomId === roomId && b.date === date && !b.cancelled);
  const closed = !isBookableDay(date) || isPastDate(date);

  const book = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const input = { roomId, date, start, end, purpose };
    const problem = validateBooking(input, bookingStore.get());
    if (problem) {
      setError(problem);
      setConfirmed(null);
      return;
    }
    bookingStore.set((list) => [
      ...list,
      { id: `b${Date.now()}`, ...input, owner: user.name, cancelled: false },
    ]);
    setPurpose("");
    setError(null);
    setConfirmed(`Booked ${rooms.find((r) => r.id === roomId)?.name} on ${date}, ${start} to ${end}.`);
    setParams({ room: roomId });
  };

  return (
    <PageContainer>
      <PageHeader title="Schedule" description="See a room's day and book a free slot." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="room">Room</Label>
                <select
                  id="room"
                  className="h-10 w-full rounded-md border bg-[#ecf1f4] px-3 text-sm"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>
            {closed && (
              <p className="text-sm text-[#ef3733]">Bookings cannot be made on this day (weekend or past date).</p>
            )}
            <div className="space-y-2">
              <p className="text-sm font-medium">Day timeline (08:00 to 18:00)</p>
              <div className="grid grid-cols-8 gap-1 sm:grid-cols-12 lg:grid-cols-16">
                {slots.map((m) => {
                  const owner = dayBookings.find((b) => toMinutes(b.start) <= m && m < toMinutes(b.end));
                  return (
                    <div
                      key={m}
                      title={owner ? `${fmt(m)} booked: ${owner.purpose} (${owner.owner})` : `${fmt(m)} free`}
                      className={`h-8 rounded text-[10px] leading-8 text-center ${owner ? "bg-[#31439b] text-white" : "bg-[#eceff8] text-[#4a4a68]"}`}
                    >
                      {m % 60 === 0 ? fmt(m).slice(0, 2) : ""}
                    </div>
                  );
                })}
              </div>
              <ul className="space-y-1 text-sm">
                {dayBookings.length === 0 ? (
                  <li className="text-[#4a4a68]">No bookings on this day. The room is free.</li>
                ) : (
                  dayBookings.map((b) => (
                    <li key={b.id}>
                      {b.start} to {b.end}: {b.purpose} ({b.owner})
                    </li>
                  ))
                )}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <form className="space-y-4" onSubmit={book}>
              <h2 className="text-lg font-semibold">Book this room</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="start">Start</Label>
                  <Input id="start" type="time" step={900} value={start} onChange={(e) => setStart(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end">End</Label>
                  <Input id="end" type="time" step={900} value={end} onChange={(e) => setEnd(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="purpose">Purpose</Label>
                <Input id="purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Team sync" />
              </div>
              {error && <p className="text-sm text-[#ef3733]">{error}</p>}
              {confirmed && <p className="text-sm text-[#028c83]">{confirmed}</p>}
              <Button type="submit" className="w-full bg-[#31439b] hover:bg-[#283781]" disabled={closed}>
                Book room
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
};

export default Schedule;
