"use client";

import React from "react";
import { motion } from "framer-motion";
import { Gamepad2, Settings } from "lucide-react";
import { Particles } from "@/components/reactbits/particles";
import { Logo } from "@/components/logo";

export function Maintenance() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-background">
      {/* Background Particles */}
      <Particles />

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px] pointer-events-none z-0" />

      {/* Glowing blurred blobs */}
      <div className="absolute top-1/4 left-1/4 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-primary/20 blur-[100px] sm:blur-[130px] rounded-full mix-blend-screen pointer-events-none z-0 animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-purple-500/15 blur-[100px] sm:blur-[130px] rounded-full mix-blend-screen pointer-events-none z-0 animate-pulse" />

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-lg px-6 text-center">
        {/* Logo or Brand */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-center mb-8"
        >
          <Logo size={40} className="h-9 w-9 sm:h-10 sm:w-10 text-primary" />
          <span className="ml-3 text-2xl sm:text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-400">
            FindMate
          </span>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-950/60 p-8 sm:p-10 shadow-2xl backdrop-blur-xl"
        >
          {/* Top Decorative bar */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-primary via-purple-500 to-pink-500" />

          {/* Icon Area */}
          <div className="relative flex justify-center mb-6">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
              className="absolute inset-0 m-auto h-16 w-16 bg-primary/10 rounded-full blur-xl"
            />
            <div className="relative p-4 bg-primary/10 border border-primary/20 rounded-2xl text-primary">
              <Gamepad2 className="h-8 w-8 animate-bounce" style={{ animationDuration: '3s' }} />
            </div>
            {/* Small floating gear */}
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
              className="absolute -top-1 right-[40%] p-1.5 bg-purple-500/20 border border-purple-500/30 rounded-lg text-purple-400"
            >
              <Settings className="h-4 w-4" />
            </motion.div>
          </div>

          {/* Status Indicator */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mb-5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            System Upgrading
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-4">
            Under{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
              Maintenance
            </span>
          </h1>

          {/* Description */}
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-6">
            We are performing scheduled maintenance to upgrade our gaming community features and server performance. We will be back online shortly.
          </p>

          {/* Divider */}
          <div className="w-full h-px bg-white/[0.08] mb-6" />

          {/* Footer of Card */}
          <p className="text-xs text-muted-foreground/60">
            Thank you for your patience. Follow us for updates.
          </p>
        </motion.div>

        {/* Small Bottom Copyright */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-xs text-muted-foreground/45 mt-8"
        >
          © {new Date().getFullYear()} FindMate. All rights reserved.
        </motion.p>
      </div>
    </div>
  );
}
