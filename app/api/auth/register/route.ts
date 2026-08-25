import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/mail";
import { registerSchema, getFirstZodError } from "@/lib/validation";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { sanitizeInput } from "@/lib/sanitize";

export async function POST(req: Request) {
  try {
    // Rate limit: 5 registrations per IP per 15 minutes
    const ip = getClientIp(req);
    const { success: allowed } = rateLimit(`register:${ip}`, 5, 60_000 * 15);
    if (!allowed) {
      return NextResponse.json(
        { message: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();

    // Server-side validation with Zod
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { username, email, password } = parsed.data;
    const sanitizedUsername = sanitizeInput(username, 20);

    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username: sanitizedUsername }],
      },
    });

    if (existingUser) {
      // Generic message to prevent user enumeration (H-2)
      return NextResponse.json(
        { message: "If this email/username is available, you will receive a verification email." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        username: sanitizedUsername,
        password: hashedPassword,
        fullName: sanitizedUsername,
      },
    });

    // Generate Verification Token
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token,
        expires: new Date(Date.now() + 1000 * 60 * 60 * 24), // 24 hrs
      },
    });

    // Dispatch Email
    try {
      if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        await sendVerificationEmail(email, token);
      } else {
        // M-4: Do not log the token to prevent leakage in production logs
        console.warn("EMAIL_USER or EMAIL_PASS not set! Skipping actual email send.");
      }
    } catch (mailError) {
      console.error("Failed to send verification email:", mailError);
      // We don't block registration on mail failure, but ideally we'd cue a retry or notify.
    }

    return NextResponse.json(
      { message: "User created successfully. Please check your email to verify your account." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
