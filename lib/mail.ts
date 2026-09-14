import nodemailer from "nodemailer";

export const sendVerificationEmail = async (email: string, token: string) => {
  try {
    const transporter = nodemailer.createTransport(
      process.env.EMAIL_SERVER_HOST
        ? {
            host: process.env.EMAIL_SERVER_HOST,
            port: Number(process.env.EMAIL_SERVER_PORT || 465),
            secure: process.env.EMAIL_SERVER_SECURE !== "false",
            auth: {
              user: process.env.EMAIL_USER,
              pass: process.env.EMAIL_PASS,
            },
          }
        : {
            service: "gmail",
            auth: {
              user: process.env.EMAIL_USER,
              pass: process.env.EMAIL_PASS,
            },
          }
    );

    const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000"}/verify-email?token=${token}`;

    const mailOptions = {
      from: process.env.EMAIL_FROM || `"FindMate Community" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Verify Your FindMate Account",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; background-color: #f9f9f9; padding: 24px; border-radius: 8px;">
          <h2 style="color: #6d28d9; text-align: center;">Welcome to FindMate! 🎮</h2>
          <p style="font-size: 16px;">Hello there,</p>
          <p style="font-size: 16px;">Thank you for signing up. To complete your registration and secure your profile, please click the verification button below:</p>
          
          <div style="text-align: center; margin: 32px 0;">
            <a href="${verifyUrl}" style="background-color: #6d28d9; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          
          <p style="font-size: 14px; color: #666; text-align: center;">Or copy and paste this link into your browser:<br/> <a href="${verifyUrl}" style="color: #6d28d9;">${verifyUrl}</a></p>
          
          <p style="font-size: 14px; color: #888; text-align: center; margin-top: 40px;">This link will expire in 24 hours. If you did not create an account, you can safely ignore this email.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending verification email:", error);
    throw new Error("Could not send verification email");
  }
};

export const sendPasswordResetEmail = async (email: string, token: string) => {
  try {
    const transporter = nodemailer.createTransport(
      process.env.EMAIL_SERVER_HOST
        ? {
            host: process.env.EMAIL_SERVER_HOST,
            port: Number(process.env.EMAIL_SERVER_PORT || 465),
            secure: process.env.EMAIL_SERVER_SECURE !== "false",
            auth: {
              user: process.env.EMAIL_USER,
              pass: process.env.EMAIL_PASS,
            },
          }
        : {
            service: "gmail",
            auth: {
              user: process.env.EMAIL_USER,
              pass: process.env.EMAIL_PASS,
            },
          }
    );

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000"}/reset-password?token=${token}`;

    const mailOptions = {
      from: process.env.EMAIL_FROM || `"FindMate Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Reset Password Account FindMate Anda",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; background-color: #f9f9f9; padding: 24px; border-radius: 8px;">
          <h2 style="color: #6d28d9; text-align: center;">Reset Password FindMate 🎮</h2>
          <p style="font-size: 16px;">Halo,</p>
          <p style="font-size: 16px;">Kami menerima permintaan untuk mereset password akun FindMate Anda. Klik tombol di bawah ini untuk membuat password baru:</p>
          
          <div style="text-align: center; margin: 32px 0;">
            <a href="${resetUrl}" style="background-color: #6d28d9; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">
              Reset Password
            </a>
          </div>
          
          <p style="font-size: 14px; color: #666; text-align: center;">Atau salin dan tempel link berikut ke browser Anda:<br/> <a href="${resetUrl}" style="color: #6d28d9;">${resetUrl}</a></p>
          
          <p style="font-size: 14px; color: #888; text-align: center; margin-top: 40px;">Link ini berlaku selama 1 jam. Jika Anda tidak melakukan permintaan ini, silakan abaikan email ini.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending password reset email:", error);
    throw new Error("Could not send password reset email");
  }
};

