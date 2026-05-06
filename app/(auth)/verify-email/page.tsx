import prisma from "@/lib/prisma";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle } from "lucide-react";

export default async function VerifyEmailPage(props: {
  searchParams: Promise<{ token?: string }>;
}) {
  const searchParams = await props.searchParams;
  const token = searchParams.token;

  if (!token) {
    return <ErrorBox message="No verification token was provided." />;
  }

  const verificationToken = await prisma.verificationToken.findUnique({
    where: { token },
  });

  if (!verificationToken) {
    return <ErrorBox message="The token does not exist or has already been used." />;
  }

  if (new Date() > verificationToken.expires) {
    await prisma.verificationToken.delete({ where: { token } });
    return (
      <ErrorBox 
        message="Your verification link has expired. Please register again to generate a new link." 
        actionUrl="/register"
        actionLabel="Go to Register"
      />
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: verificationToken.identifier },
  });

  if (!user) {
    return <ErrorBox message="We could not find the user associated with this token." />;
  }

  // Update user's emailVerified and cleanup token
  await prisma.user.update({
    where: { email: user.email! },
    data: { emailVerified: new Date() },
  });

  await prisma.verificationToken.delete({
    where: { token },
  });

  return (
    <div className="flex items-center justify-center min-h-[60vh] p-4">
      <Card className="w-full max-w-md shadow-lg border-primary/20">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-16 h-16 bg-green-500/10 text-green-500 flex items-center justify-center rounded-full mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <CardTitle className="text-2xl font-bold">Email Verified!</CardTitle>
          <CardDescription>
            Thank you for verifying your email address. Your account is now active and secure.
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-6 flex flex-col items-center">
          <Link href="/login" className={cn(buttonVariants({ variant: "default", className: "w-full rounded-2xl" }))}>
            Login to FindMate
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function ErrorBox({ message, actionUrl = "/login", actionLabel = "Go to Login" }: { message: string, actionUrl?: string, actionLabel?: string }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-4">
      <Card className="w-full max-w-md shadow-lg border-destructive/20 relative overflow-hidden">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-16 h-16 bg-destructive/10 text-destructive flex items-center justify-center rounded-full mb-4">
            <XCircle className="w-8 h-8" />
          </div>
          <CardTitle className="text-2xl font-bold">Invalid Verified Link</CardTitle>
          <CardDescription>
            {message}
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-6 flex flex-col items-center">
          <Link href={actionUrl} className={cn(buttonVariants({ variant: "outline", className: "w-full rounded-full" }))}>
            {actionLabel}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
