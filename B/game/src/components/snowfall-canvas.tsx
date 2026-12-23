"use client";

import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  symbol: string;
  angle: number;
  spin: number;
  sway: number;
  swaySpeed: number;
};

const SYMBOLS = ["❄", "❅", "❆"];
const FLAKE_COUNT = 60;

export function SnowfallCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let previousTime = 0;
    const flakes: Flake[] = [];

    const reset = (flake: Flake, initial = false) => {
      flake.x = Math.random() * width;
      flake.y = initial ? Math.random() * height : -24;
      flake.size = 10 + Math.random() * 12;
      flake.speed = 0.35 + Math.random() * 0.5;
      flake.opacity = 0.15 + Math.random() * 0.45;
      flake.symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      flake.angle = Math.random() * Math.PI * 2;
      flake.spin = (Math.random() - 0.5) * 0.012;
      flake.sway = Math.random() * Math.PI * 2;
      flake.swaySpeed = 0.01 + Math.random() * 0.01;
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (flakes.length === 0) {
        for (let index = 0; index < FLAKE_COUNT; index += 1) {
          const flake = {} as Flake;
          reset(flake, true);
          flakes.push(flake);
        }
      }
    };

    const animate = (time: number) => {
      const delta = previousTime ? Math.min((time - previousTime) / 16.67, 2) : 1;
      previousTime = time;
      context.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += flake.speed * delta;
        flake.sway += flake.swaySpeed * delta;
        flake.angle += flake.spin * delta;
        flake.x += Math.sin(flake.sway) * 0.38 * delta;
        if (flake.y > height + 24) reset(flake);
        if (flake.x < -24) flake.x = width + 24;
        else if (flake.x > width + 24) flake.x = -24;

        context.save();
        context.translate(flake.x, flake.y);
        context.rotate(flake.angle);
        context.font = `${flake.size}px sans-serif`;
        context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(flake.symbol, 0, 0);
        context.restore();
      }
      frame = window.requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    frame = window.requestAnimationFrame(animate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />;
}
