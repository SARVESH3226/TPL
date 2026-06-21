"use client";

import React, { useEffect, useRef } from "react";

export const CanvasParticles: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle class
    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      color: string;
      alpha: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = Math.random() * 0.4 - 0.2;
        this.speedY = Math.random() * 0.4 - 0.2;
        // 50% gold, 50% blue
        const isGold = Math.random() > 0.5;
        this.color = isGold ? "212, 175, 55" : "0, 82, 255";
        this.alpha = Math.random() * 0.5 + 0.2;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x < 0 || this.x > width) this.speedX *= -1;
        if (this.y < 0 || this.y > height) this.speedY *= -1;
      }

      draw() {
        if (!ctx) return;
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `rgb(${this.color})`;
        ctx.fill();
        ctx.restore();
      }
    }

    // Floating Code Symbols
    const CODE_SYMBOLS = ["{ }", "[ ]", "const", "let", "null", "undefined", "=>", "async", "await", "1", "0"];
    class FloatingSymbol {
      x: number;
      y: number;
      text: string;
      speedY: number;
      opacity: number;
      scale: number;
      color: string;

      constructor() {
        this.x = Math.random() * width;
        this.y = height + Math.random() * 100;
        this.text = CODE_SYMBOLS[Math.floor(Math.random() * CODE_SYMBOLS.length)];
        this.speedY = -(Math.random() * 0.3 + 0.1);
        this.opacity = Math.random() * 0.15 + 0.05;
        this.scale = Math.random() * 12 + 10;
        this.color = Math.random() > 0.5 ? "#d4af37" : "#0052ff";
      }

      update() {
        this.y += this.speedY;
        if (this.y < -50) {
          this.y = height + 50;
          this.x = Math.random() * width;
        }
      }

      draw() {
        if (!ctx) return;
        ctx.save();
        ctx.font = `600 ${this.scale}px var(--font-geist-mono), monospace`;
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
      }
    }

    const particlesArray: Particle[] = [];
    const symbolsArray: FloatingSymbol[] = [];

    const init = () => {
      // 80 particles
      for (let i = 0; i < 80; i++) {
        particlesArray.push(new Particle());
      }
      // 15 floating code symbols
      for (let i = 0; i < 15; i++) {
        symbolsArray.push(new FloatingSymbol());
      }
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);
    init();

    // Draw background grid lines and particles
    const animate = () => {
      ctx.fillStyle = "rgba(2, 2, 4, 0.2)"; // Soft trails
      ctx.fillRect(0, 0, width, height);

      // Draw subtle grid lines (esports stadium feel)
      ctx.strokeStyle = "rgba(255, 255, 255, 0.015)";
      ctx.lineWidth = 1;
      const gridSize = 80;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw code symbols
      symbolsArray.forEach((sym) => {
        sym.update();
        sym.draw();
      });

      // Draw particles
      particlesArray.forEach((p) => {
        p.update();
        p.draw();
      });

      // Draw connections for nearby particles
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          const dist = Math.hypot(
            particlesArray[a].x - particlesArray[b].x,
            particlesArray[a].y - particlesArray[b].y
          );
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            // Mix gradient color
            const alpha = (1 - dist / 100) * 0.08;
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />;
};
