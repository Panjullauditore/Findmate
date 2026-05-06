import Link from "next/link";
import { RegisterForm } from "@/components/forms/register-form";

export const metadata = {
  title: "Register | FindMate",
  description: "Create a new FindMate account",
};

export default function RegisterPage() {
  return (
    <>
      <div className="flex flex-col space-y-2 text-center mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Meet new mates</h1>
        <p className="text-sm text-muted-foreground">
          Create an account to connect with gamers
        </p>
      </div>

      <RegisterForm />

      <p className="px-8 text-center text-sm text-muted-foreground mt-8">
        Already have an account?{" "}
        <Link
          href="/login"
          className="underline underline-offset-4 hover:text-primary"
        >
          Sign in
        </Link>
      </p>

      <p className="px-8 text-center text-[10px] text-muted-foreground mt-4">
        By clicking continue, you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-4 hover:text-primary">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-primary">
          Privacy Policy
        </Link>
        .
      </p>
    </>
  );
}
