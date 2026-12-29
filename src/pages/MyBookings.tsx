import { Link } from "react-router-dom";

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from "@/lib/auth";
import { bookings as bookingStore, rooms as roomStore } from "@/lib/booking";

const today = () => new Date().toISOString().slice(0, 10);

const MyBookings = () => {
  const user = useUser();
  const all = bookingStore.use();
  const rooms = roomStore.use();
  const mine = all.filter((b) => b.owner === user?.name);
  const upcoming = mine.filter((b) => !b.cancelled && b.date >= today()).sort((a, b) => a.date.localeCompare(b.date));
  const past = mine.filter((b) => b.cancelled || b.date < today()).sort((a, b) => b.date.localeCompare(a.date));

  const cancel = (id: string) => {
    bookingStore.set((list) => list.map((b) => (b.id === id ? { ...b, cancelled: true } : b)));
  };

  const list = (items: typeof mine, showCancel: boolean) =>
    items.length === 0 ? (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-[#4a4a68]">
        {showCancel ? (
          <>
            You have no upcoming bookings. <Link className="text-[#31439b] underline" to="/rooms">Browse rooms</Link>
          </>
        ) : (
          "No past bookings yet."
        )}
      </div>
    ) : (
      <div className="space-y-3">
        {items.map((b) => (
          <Card key={b.id}>
            <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">{rooms.find((r) => r.id === b.roomId)?.name}</p>
                <p className="text-sm text-[#4a4a68]">
                  {b.date} · {b.start} to {b.end} · {b.purpose}
                </p>
              </div>
              {b.cancelled ? (
                <Badge variant="secondary">Cancelled</Badge>
              ) : showCancel ? (
                <Button variant="outline" size="sm" onClick={() => cancel(b.id)}>Cancel</Button>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    );

  return (
    <PageContainer>
      <PageHeader title="My bookings" description="Your upcoming and past meetings." />
      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming">{list(upcoming, true)}</TabsContent>
        <TabsContent value="past">{list(past, false)}</TabsContent>
      </Tabs>
    </PageContainer>
  );
};

export default MyBookings;
