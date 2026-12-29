import { useNavigate } from "react-router-dom";
import { Building2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth";

const SignIn = () => {
  const navigate = useNavigate();
  const continueWithGoogle = () => {
    signIn({ name: "Anna Lindqvist", email: "anna@roombook.test", role: "employee" });
    navigate("/rooms", { replace: true });
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-white p-4">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[#31439b] text-white">
          <Building2 className="size-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#0e0e2c]">RoomBook</h1>
          <p className="mt-1 text-sm text-[#4a4a68]">Sign in to book meeting rooms.</p>
        </div>
        <Button className="w-full bg-[#31439b] hover:bg-[#283781]" onClick={continueWithGoogle}>
          Continue with Google
        </Button>
      </div>
    </div>
  );
};

export default SignIn;
