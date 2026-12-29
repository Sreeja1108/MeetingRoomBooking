import { useState } from "react";

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { bookings as bookingStore, rooms as roomStore, type Room } from "@/lib/booking";

const emptyForm = { name: "", capacity: "", location: "", facilities: "" };

const Admin = () => {
  const rooms = roomStore.use();
  const all = bookingStore.use();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const edit = (room: Room) => {
    setEditingId(room.id);
    setForm({
      name: room.name,
      capacity: String(room.capacity),
      location: room.location,
      facilities: room.facilities.join(", "),
    });
    setError(null);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const capacity = Number(form.capacity);
    if (!form.name.trim()) return setError("Enter a room name.");
    if (!Number.isInteger(capacity) || capacity < 1) return setError("Capacity must be a positive whole number.");
    const room = {
      name: form.name.trim(),
      capacity,
      location: form.location.trim(),
      facilities: form.facilities.split(",").map((f) => f.trim()).filter(Boolean),
    };
    if (editingId) {
      roomStore.set((list) => list.map((r) => (r.id === editingId ? { ...r, ...room } : r)));
    } else {
      roomStore.set((list) => [...list, { id: `r${Date.now()}`, available: true, ...room }]);
    }
    setForm(emptyForm);
    setEditingId(null);
    setError(null);
  };

  const toggleAvailable = (id: string) => {
    roomStore.set((list) => list.map((r) => (r.id === id ? { ...r, available: !r.available } : r)));
  };

  return (
    <PageContainer>
      <PageHeader title="Admin" description="Manage rooms and see every booking." />
      <Tabs defaultValue="rooms">
        <TabsList>
          <TabsTrigger value="rooms">Rooms</TabsTrigger>
          <TabsTrigger value="bookings">All bookings</TabsTrigger>
        </TabsList>

        <TabsContent value="rooms" className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-3">
            {rooms.map((room) => (
              <Card key={room.id}>
                <CardContent className="flex flex-col gap-2 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">{room.name}</p>
                    <p className="text-sm text-[#4a4a68]">
                      {room.location} · {room.capacity} people · {room.facilities.join(", ") || "No facilities"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={room.available ? "outline" : "secondary"}>
                      {room.available ? "Available" : "Unavailable"}
                    </Badge>
                    <Button variant="outline" size="sm" onClick={() => toggleAvailable(room.id)}>
                      {room.available ? "Mark unavailable" : "Mark available"}
                    </Button>
                    <Button size="sm" onClick={() => edit(room)}>Edit</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardContent className="pt-6">
              <form className="space-y-4" onSubmit={save}>
                <h2 className="text-lg font-semibold">{editingId ? "Edit room" : "Add room"}</h2>
                <div className="space-y-2">
                  <Label htmlFor="name">Room name</Label>
                  <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input id="capacity" inputMode="numeric" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="facilities">Facilities (comma separated)</Label>
                  <Input id="facilities" value={form.facilities} onChange={(e) => setForm({ ...form, facilities: e.target.value })} />
                </div>
                {error && <p className="text-sm text-[#ef3733]">{error}</p>}
                <Button type="submit" className="w-full bg-[#31439b] hover:bg-[#283781]">
                  {editingId ? "Save changes" : "Add room"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bookings">
          <div className="space-y-3">
            {all.length === 0 ? (
              <p className="text-sm text-[#4a4a68]">No bookings yet.</p>
            ) : (
              [...all]
                .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`))
                .map((b) => (
                  <Card key={b.id}>
                    <CardContent className="pt-6">
                      <p className="font-semibold">
                        {rooms.find((r) => r.id === b.roomId)?.name} · {b.date} · {b.start} to {b.end}
                      </p>
                      <p className="text-sm text-[#4a4a68]">
                        {b.purpose} · {b.owner} {b.cancelled && <Badge variant="secondary">Cancelled</Badge>}
                      </p>
                    </CardContent>
                  </Card>
                ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
};

export default Admin;
