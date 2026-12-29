import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CalendarClock, DoorOpen, ListChecks, Shield } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { RequireSignIn, signOut, useUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import SignIn from "./pages/SignIn";
import Rooms from "./pages/Rooms";
import Schedule from "./pages/Schedule";
import MyBookings from "./pages/MyBookings";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const SignOutButton = () => {
  const user = useUser();
  if (!user) return null;
  return (
    <Button variant="ghost" size="sm" onClick={signOut}>
      Sign out
    </Button>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<SignIn />} />
          <Route
            path="/*"
            element={
              <RequireSignIn>
                <AppShell
                  appName="RoomBook"
                  nav={[
                    { label: "Rooms", href: "/rooms", icon: DoorOpen },
                    { label: "Schedule", href: "/schedule", icon: CalendarClock },
                    { label: "My bookings", href: "/my-bookings", icon: ListChecks },
                    { label: "Admin", href: "/admin", icon: Shield },
                  ]}
                  topBar={<SignOutButton />}
                >
                  <Routes>
                    <Route path="/" element={<Navigate to="/rooms" replace />} />
                    <Route path="/rooms" element={<Rooms />} />
                    <Route path="/schedule" element={<Schedule />} />
                    <Route path="/my-bookings" element={<MyBookings />} />
                    <Route path="/admin" element={<Admin />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </AppShell>
              </RequireSignIn>
            }
          />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
