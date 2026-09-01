import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/mail";
import { forgotPasswordSchema, getFirstZodError } from "@/lib/validation";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const { success: allowed } = rateLimit(`forgot-password:${ip}`, 5, 60_000 * 15);
    if (!allowed) {
      return NextResponse.json(
        { message: "Terlalu banyak permintaan. Silakan coba lagi nanti." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { email } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Always respond with success to prevent user enumeration
    if (user) {
      // Delete existing reset tokens for this email
      await prisma.passwordResetToken.deleteMany({
        where: { email },
      });

      // Generate secure reset token
      const token = crypto.randomBytes(32).toString("hex");
      const expires = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

      await prisma.passwordResetToken.create({
        data: {
          email,
          token,
          expires,
        },
      });

      // Dispatch Email
      try {
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
          await sendPasswordResetEmail(email, token);
        } else {
          console.warn("EMAIL_USER or EMAIL_PASS not set! Skipping password reset email dispatch.");
        }
      } catch (mailError) {
        console.error("Failed to send password reset email:", mailError);
      }
    }

    return NextResponse.json(
      { message: "Jika email Anda terdaftar, instruksi reset password telah dikirim ke email Anda." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan internal pada server" },
      { status: 500 }
    );
  }
}
