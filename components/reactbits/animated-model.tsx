"use client";

import React, { useEffect, useRef } from "react";

export function AnimatedModel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    window.addEventListener("resize", () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    });

    let angleX = 0;
    let angleY = 0;

    // A simple 3D Torus/Sphere shape generator
    const generateNodes = (count: number) => {
      const nodes = [];
      const golden_ratio_dir = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const radius = Math.sqrt(1 - y * y);
        const theta = golden_ratio_dir * i;
        nodes.push([Math.cos(theta) * radius, y, Math.sin(theta) * radius]);
      }
      return nodes;
    };

    const nodes = generateNodes(120);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Mouse effect rotation speed
      angleX += 0.005;
      angleY += 0.007;

      ctx.save();
      ctx.translate(width / 2, height / 2);

      const sinX = Math.sin(angleX);
      const cosX = Math.cos(angleX);
      const sinY = Math.sin(angleY);
      const cosY = Math.cos(angleY);

      const isDark = document.documentElement.classList.contains("dark");
      const r = isDark ? 147 : 168;
      const g = isDark ? 51 : 85;
      const b = isDark ? 234 : 247;

      // Project and draw
      nodes.forEach((node) => {
        let [nx, ny, nz] = node;

        // Rotate X
        let y1 = ny * cosX - nz * sinX;
        let z1 = ny * sinX + nz * cosX;

        // Rotate Y
        let x2 = nx * cosY + z1 * sinY;
        let z2 = -nx * sinY + z1 * cosY;

        // Perspective
        const scale = 200 / (200 + z2 * 100);
        const xProjected = x2 * 100 * scale;
        const yProjected = y1 * 100 * scale;

        const size = Math.max(0.5, (1 - z2) * 3);

        ctx.beginPath();
        ctx.arc(xProjected, yProjected, size, 0, Math.PI * 2);
        
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.max(0.2, 1 - z2)})`;
        ctx.fill();
        
        // Add a neon glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.8)`;
      });

      ctx.restore();
      requestAnimationFrame(draw);
    };

    const animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 w-full h-full pointer-events-none z-0 mix-blend-screen opacity-70 drop-shadow-[0_0_15px_rgba(147,51,234,0.5)]" 
    />
  );
}
