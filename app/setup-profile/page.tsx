"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Gamepad2, Info } from "lucide-react";

export default function SetupProfilePage() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (username.length < 3) {
      toast.error("Username must be at least 3 characters long.");
      return;
    }
    
    // Alphanumeric only
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      toast.error("Username can only contain letters, numbers, and underscores.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/users/setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to set username.");
      }

      toast.success("Profile setup complete!");
      // Update the local session state
      await update({ username: data.user.username });
      
      // Redirect to dashboard
      window.location.href = "/dashboard";
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Cool background effects */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px]" />
      </div>

      <div className="z-10 w-full max-w-md">
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-10 w-10 text-primary" />
            <span className="font-bold text-3xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
              FindMate
            </span>
          </div>
        </div>

        <Card className="border-primary/20 shadow-2xl shadow-primary/5 bg-card/80 backdrop-blur-xl">
          <CardHeader className="space-y-2 text-center">
            <CardTitle className="text-2xl font-bold">Choose a Username</CardTitle>
            <CardDescription>
              You're almost there! Choose a unique username so other gamers can find you.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="GamerTag2077"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-background/50 h-12"
                  disabled={loading}
                />
              </div>
              <div className="bg-primary/10 text-primary-foreground p-3 rounded-lg flex items-start gap-3 border border-primary/20 text-sm">
                <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <p className="text-muted-foreground">
                  Your username is permanent and will be used as your unique identifier across FindMate.
                </p>
              </div>
              <Button type="submit" className="w-full h-12 text-md font-bold" disabled={loading || !username}>
                {loading ? "Saving..." : "Start Gaming"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
