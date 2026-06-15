import Link from "next/link";
import { ArrowLeft, ShieldCheck, Scale, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export const metadata = {
  title: "Terms of Service | FindMate",
  description: "Terms of Service for using FindMate.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center justify-center py-16 px-4">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Main Container */}
      <div className="w-full max-w-3xl space-y-8 z-10">
        {/* Header Logo */}
        <div className="flex flex-col items-center gap-4 text-center">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo size={40} className="h-10 w-10 animate-pulse" />
            <span className="font-bold text-3xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
              FindMate
            </span>
          </Link>
          <div className="space-y-1">
            <h1 className="text-4xl font-extrabold tracking-tight">Terms of Service</h1>
            <p className="text-sm text-muted-foreground">
              Last Updated: {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Content Card */}
        <div className="rounded-3xl border border-primary/10 bg-card/40 backdrop-blur-xl p-8 md:p-10 shadow-2xl space-y-8">
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold">1. Acceptance of Terms</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed pl-11">
              By creating an account and using FindMate, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our service.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                <Scale className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold">2. User Accounts</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed pl-11">
              You are responsible for maintaining the security of your account and your unique username. You must not use usernames that are offensive, impersonate others, or violate trademarks. FindMate reserves the right to suspend or ban accounts that violate community guidelines.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                <Compass className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold">3. Community Conduct</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed pl-11">
              FindMate is built for gamers to connect. Harassment, hate speech, spam, and toxic behavior will not be tolerated. We reserve the right to review text interactions and reviews to ensure a safe environment.
            </p>
          </section>
        </div>

        {/* Return Button */}
        <div className="text-center pt-4">
          <Link href="/">
            <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Return to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
