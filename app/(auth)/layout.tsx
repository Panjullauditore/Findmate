import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AnimatedModel } from "@/components/reactbits/animated-model";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex flex-col items-center justify-center p-8 relative">
        <Link href="/" className="absolute top-4 left-4 lg:top-8 lg:left-8">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Return to Home
          </Button>
        </Link>
        <div className="w-full max-w-sm space-y-6">
          <div className="flex items-center justify-center lg:justify-start gap-2 mb-8">
            <Logo size={32} className="h-8 w-8" />
            <span className="font-bold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
              FindMate
            </span>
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
