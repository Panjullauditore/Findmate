"use client";

import { useEffect, useState } from "react";

export function DarkMatterBorder({ isRight = false }: { isRight?: boolean }) {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; delay: number; size: number; tx: number; ty: number }[]>([]);

  useEffect(() => {
    // Generate random particles around the whole border area
    const newParticles = Array.from({ length: 45 }).map((_, i) => {
      // Random position around the perimeter (roughly)
      const isHorizontal = Math.random() > 0.5;
      const x = isHorizontal ? Math.random() * 100 : (Math.random() > 0.5 ? 0 : 100);
      const y = !isHorizontal ? Math.random() * 100 : (Math.random() > 0.5 ? 0 : 100);
      
      // Determine direction to float (away from center)
      const tx = x > 50 ? (Math.random() * 15 + 5) : -(Math.random() * 15 + 5);
      const ty = y > 50 ? (Math.random() * 15 + 5) : -(Math.random() * 15 + 5);

      return {
        id: i,
        x,
        y,
        tx,
        ty,
        delay: Math.random() * 3, // Staggered delays so they don't all spawn at once
        size: Math.random() * 2 + 0.5, // Keep them small so they aren't distracting
      };
    });
    setParticles(newParticles);
  }, []);

  return (
    <div className={`absolute -inset-[2px] rounded-[inherit] overflow-visible pointer-events-none`}>
      {/* Outer glowing aura wrapping the whole bubble (Purple) */}
      <div className="absolute inset-0 rounded-[inherit] border border-primary/60 shadow-[0_0_12px_rgba(147,51,234,0.4),inset_0_0_8px_rgba(147,51,234,0.2)] animate-pulse" />
      
      {/* Secondary shifting border to make it look like moving matter */}
      <div className="absolute inset-0 rounded-[inherit] border border-fuchsia-400/30 shadow-[0_0_6px_rgba(192,38,211,0.5)] opacity-50 animate-[pulse_3s_ease-in-out_infinite]" />
      
      {/* Dark Matter / Particles emitting OUTWARDS */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute bg-gradient-to-tr from-primary to-fuchsia-300 rounded-full shadow-[0_0_6px_rgba(192,38,211,0.8)] opacity-0"
          style={{
            top: `${p.y}%`,
            left: `${p.x}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationName: 'darkMatterEmit',
            animationDuration: '3s',
            animationTimingFunction: 'ease-out',
            animationIterationCount: 'infinite',
            animationDelay: `${p.delay}s`,
            transform: `translate(-50%, -50%)`,
            // @ts-ignore
            '--tx': `${p.tx}px`,
            '--ty': `${p.ty}px`,
          }}
        />
      ))}
    </div>
  );
}
