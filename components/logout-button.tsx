"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  return (
    <Button
      variant="ghost"
      className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      <LogOut className="mr-3 h-5 w-5" />
      Log Out
    </Button>
  );
}
