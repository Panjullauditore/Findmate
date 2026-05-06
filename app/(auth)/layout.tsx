import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { AnimatedModel } from "@/components/reactbits/animated-model";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-6">
          <div className="flex items-center justify-center lg:justify-start gap-2 mb-8">
            <Gamepad2 className="h-8 w-8 text-primary" />
            <span className="font-bold text-2xl tracking-tight">FindMate</span>
          </div>
          {children}
        </div>
      </div>
      <div className="hidden lg:flex bg-muted/50 items-center justify-center p-8 relative overflow-hidden bg-background">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:60px_60px] z-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-0" />
        <AnimatedModel />
        <div className="max-w-md text-center space-y-4 z-10 p-8 rounded-3xl bg-background/20 backdrop-blur-md border border-primary/10 shadow-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-primary to-purple-300">
            Find Your Perfect Gaming Duo
          </h1>
          <p className="text-lg text-muted-foreground">
            Connect with players who match your skill, role, and schedule across popular competitive games.
          </p>
        </div>
      </div>
    </div>
  );
}
