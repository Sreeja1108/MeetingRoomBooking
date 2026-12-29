import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Building2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInWithPassword } from "@/lib/auth";

const SignIn = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    if (!signInWithPassword(email, password)) {
      setError("Email or password is not correct.");
      return;
    }
    navigate(location.state?.from ?? "/rooms", { replace: true });
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-white p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[#31439b] text-white">
            <Building2 className="size-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#0e0e2c]">RoomBook</h1>
          <p className="mt-1 text-sm text-[#4a4a68]">Sign in to book meeting rooms.</p>
        </div>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-[#ef3733]">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full bg-[#31439b] hover:bg-[#283781]">
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
};

export default SignIn;
