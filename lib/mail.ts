import nodemailer from "nodemailer";

export const sendVerificationEmail = async (email: string, token: string) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,    // Must be set in .env
        pass: process.env.EMAIL_PASS,    // Must be set in .env (App Password, not normal password)
      },
    });

    const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000"}/verify-email?token=${token}`;

    const mailOptions = {
      from: `"FindMate Community" <${process.env.EMAIL_USER}>`,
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
