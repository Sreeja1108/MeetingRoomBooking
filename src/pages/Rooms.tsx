import { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { rooms as roomStore } from "@/lib/booking";

const Rooms = () => {
  const rooms = roomStore.use();
  const [query, setQuery] = useState("");
  const [minCapacity, setMinCapacity] = useState(0);

  const shown = rooms.filter(
    (r) =>
      r.capacity >= minCapacity &&
      (r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.location.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <PageContainer>
      <PageHeader title="Meeting rooms" description="Find a room and see when it is free." />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8c8ca1]" />
          <Input
            className="pl-9"
            placeholder="Search by name or location"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {[0, 4, 8, 12].map((n) => (
            <Button
              key={n}
              variant={minCapacity === n ? "default" : "outline"}
              size="sm"
              onClick={() => setMinCapacity(n)}
            >
              {n === 0 ? "Any size" : `${n}+ people`}
            </Button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-[#4a4a68]">
          No rooms match your filters.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((room) => (
            <Card key={room.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-lg">
                  {room.name}
                  {!room.available && <Badge variant="secondary">Unavailable</Badge>}
                </CardTitle>
                <p className="text-sm text-[#4a4a68]">
                  {room.location} · up to {room.capacity} people
                </p>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {room.facilities.map((f) => (
                    <Badge key={f} variant="outline">{f}</Badge>
                  ))}
                </div>
                <Button asChild variant="outline" className="w-full">
                  <Link to={`/schedule?room=${room.id}`}>View schedule</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </PageContainer>
  );
};

export default Rooms;
