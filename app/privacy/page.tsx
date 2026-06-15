import Link from "next/link";
import { ArrowLeft, Database, Eye, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export const metadata = {
  title: "Privacy Policy | FindMate",
  description: "Privacy Policy for FindMate.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center justify-center py-16 px-4">
      {/* Background Gradients */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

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
            <h1 className="text-4xl font-extrabold tracking-tight">Privacy Policy</h1>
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
                <Database className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold">1. Information We Collect</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed pl-11">
              We collect basic profile information when you register, including your email address, username, and gaming preferences (games played, rank, preferred roles).
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                <Eye className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold">2. How We Use Your Data</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed pl-11">
              Your data is solely used to facilitate matchmaking with other gamers and to provide core functionality of FindMate (e.g., chat, reputation). We do not sell your personal data to third parties.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold">3. Data Security</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed pl-11">
              We use industry-standard encryption to protect your passwords and sensitive information. Chat messages are stored securely but can be reviewed by administrators in case of reporting or moderation needs.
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
