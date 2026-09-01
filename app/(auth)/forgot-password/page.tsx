"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const forgotPasswordSchema = z.object({
  email: z.string().email("Format email tidak valid"),
});

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: z.infer<typeof forgotPasswordSchema>) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Gagal mengirimkan permintaan reset password.");
      } else {
        setSubmitted(true);
        toast.success("Permintaan berhasil dikirim!");
      }
    } catch (err) {
      toast.error("Terjadi kesalahan yang tidak terduga.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="flex flex-col space-y-2 text-center mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">Lupa Password</h1>
        <p className="text-sm text-muted-foreground">
          Masukkan alamat email Anda untuk menerima instruksi reset password.
        </p>
      </div>

      {submitted ? (
        <div className="space-y-6 text-center">
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
              <CheckCircle2 className="h-8 w-8" />
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-lg">Periksa Email Anda</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Jika email terdaftar di FindMate, kami telah mengirimkan tautan reset password ke email Anda. Silakan periksa folder masuk atau spam.
            </p>
          </div>
          <div className="pt-4">
            <Link href="/login">
              <Button variant="outline" className="w-full gap-2">
                <ArrowLeft className="h-4 w-4" /> Kembali ke Login
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        placeholder="you@example.com"
                        {...field}
                        disabled={loading}
                        className="pl-10"
                      />
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Mengirim..." : "Kirim Link Reset Password"}
            </Button>
          </form>
        </Form>
      )}

      <p className="px-8 text-center text-sm text-muted-foreground mt-6">
        Ingat password Anda?{" "}
        <Link
          href="/login"
          className="underline underline-offset-4 hover:text-primary"
        >
          Masuk di sini
        </Link>
      </p>
    </>
  );
}
