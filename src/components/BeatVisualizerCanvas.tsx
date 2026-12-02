import React, { useEffect, useRef } from "react";
import { BeatFxMode } from "../utils/albumArt";

interface BeatVisualizerCanvasProps {
  mode: BeatFxMode;
  isPlaying: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  lifespan: number;
  seed: number;
}

interface RainDrop {
  x: number;
  y: number;
  length: number;
  speed: number;
  alpha: number;
  width: number;
}

interface Firefly {
  anchorX: number;
  anchorY: number;
  phase: number;
  speed: number;
  size: number;
}

interface CloudBlob {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  speed: number;
  alpha: number;
  tint: number;
}

interface Droplet {
  x: number;
  y: number;
  speed: number;
  size: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const TAU = Math.PI * 2;
const BEATS_PER_MINUTE = 104;

const CLOUD_TINTS: Array<[number, number, number]> = [
  [196, 181, 253],
  [125, 211, 252],
  [226, 232, 240],
];

const randomBetween = (min: number, max: number) =>
  min + Math.random() * (max - min);

function makeGlowSprite(inner: string, mid: string): HTMLCanvasElement {
  const size = 64;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;

  const context = sprite.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    gradient.addColorStop(0, inner);
    gradient.addColorStop(0.3, mid);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }

  return sprite;
}

export const BeatVisualizerCanvas: React.FC<BeatVisualizerCanvasProps> = ({
  mode,
  isPlaying,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playingRef = useRef(isPlaying);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mode === "off") return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const sparkGlow = makeGlowSprite(
      "rgba(255, 244, 214, 0.95)",
      "rgba(255, 156, 64, 0.5)"
    );
    const fireflyGlow = makeGlowSprite(
      "rgba(240, 255, 190, 0.95)",
      "rgba(163, 230, 53, 0.5)"
    );
    const dropletGlow = makeGlowSprite(
      "rgba(224, 247, 255, 0.95)",
      "rgba(56, 189, 248, 0.45)"
    );

    let width = 1;
    let height = 1;
    let animationFrame = 0;
    let lastFrameTime = performance.now();
    let elapsed = 0;
    let beatTime = 0;
    let energy = 0;

    let sparks: SparkParticle[] = [];
    let rainDrops: RainDrop[] = [];
    let fireflies: Firefly[] = [];
    let clouds: CloudBlob[] = [];
    let droplets: Droplet[] = [];
    let ripples: Ripple[] = [];

    const spawnSpark = (initial: boolean): SparkParticle => ({
      x: randomBetween(0, width),
      y: initial ? randomBetween(0, height) : height + randomBetween(6, 70),
      vx: randomBetween(-12, 12),
      vy: -randomBetween(40, 120),
      size: randomBetween(1.1, 3.2),
      life: initial ? randomBetween(0, 0.9) : 0,
      lifespan: randomBetween(3.4, 7.5),
      seed: randomBetween(0, TAU),
    });

    const spawnRainDrop = (initial: boolean): RainDrop => ({
      x: randomBetween(-40, width + 40),
      y: initial ? randomBetween(-height, height) : randomBetween(-height * 0.5, -20),
      length: randomBetween(10, 28),
      speed: randomBetween(420, 900),
      alpha: randomBetween(0.16, 0.5),
      width: randomBetween(0.7, 1.6),
    });

    const spawnFirefly = (initial: boolean): Firefly => ({
      anchorX: initial ? randomBetween(0, width) : -40,
      anchorY: randomBetween(height * 0.12, height * 0.95),
      phase: randomBetween(0, TAU),
      speed: randomBetween(0.35, 0.9),
      size: randomBetween(1.1, 2.6),
    });

    const spawnCloud = (initial: boolean): CloudBlob => {
      const radiusX = randomBetween(120, 320);
      return {
        x: initial
          ? randomBetween(-radiusX, width + radiusX)
          : -radiusX - randomBetween(0, 200),
        y: randomBetween(height * 0.1, height * 0.9),
        radiusX,
        radiusY: radiusX * randomBetween(0.4, 0.65),
        speed: randomBetween(4, 14),
        alpha: randomBetween(0.035, 0.075),
        tint: Math.floor(randomBetween(0, CLOUD_TINTS.length)),
      };
    };

    const spawnDroplet = (initial: boolean): Droplet => ({
      x: randomBetween(0, width),
      y: initial ? randomBetween(-height, height) : randomBetween(-height * 0.4, -20),
      speed: randomBetween(90, 210),
      size: randomBetween(1.2, 3),
    });

    const initParticles = () => {
      sparks = Array.from({ length: 70 }, () => spawnSpark(true));
      rainDrops = Array.from({ length: 90 }, () => spawnRainDrop(true));
      fireflies = Array.from({ length: 42 }, () => spawnFirefly(true));
      clouds = Array.from({ length: 9 }, () => spawnCloud(true));
      droplets = Array.from({ length: 28 }, () => spawnDroplet(true));
      ripples = [];
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);

      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      initParticles();
    };

    const drawSparks = (
      delta: number,
      time: number,
      beat: number,
      level: number
    ) => {
      for (let index = 0; index < sparks.length; index++) {
        const particle = sparks[index];
        particle.life += delta / particle.lifespan;
        particle.y +=
          particle.vy * delta * (0.7 + beat * 1.1 + level * 0.25);
        particle.x +=
          (particle.vx + Math.sin(time * 1.7 + particle.seed) * 14) * delta;

        if (particle.life >= 1 || particle.y < -80) {
          sparks[index] = spawnSpark(false);
          continue;
        }

        const fade = Math.sin(
          Math.PI * Math.min(1, Math.max(0, particle.life))
        );
        const alpha =
          fade * (0.22 + beat * 0.55) * (0.55 + level * 0.45);
        const radius = particle.size * (4 + beat * 2.4);

        context.globalAlpha = alpha;
        context.drawImage(
          sparkGlow,
          particle.x - radius,
          particle.y - radius,
          radius * 2,
          radius * 2
        );

        context.globalAlpha = Math.min(1, alpha * 1.8);
        context.fillStyle = "#fff3d6";
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size * 0.65, 0, TAU);
        context.fill();
      }
    };

    const drawRain = (delta: number, beat: number, level: number) => {
      context.lineCap = "round";

      for (let index = 0; index < rainDrops.length; index++) {
        const drop = rainDrops[index];
        const speed = drop.speed * (0.85 + beat * 0.3 + level * 0.15);
        drop.y += speed * delta;
        drop.x -= speed * 0.12 * delta;

        if (drop.y > height + drop.length || drop.x < -60) {
          rainDrops[index] = spawnRainDrop(false);
          continue;
        }

        context.strokeStyle = `rgba(125, 211, 252, ${
          drop.alpha * (0.5 + level * 0.5 + beat * 0.3)
        })`;
        context.lineWidth = drop.width;
        context.beginPath();
        context.moveTo(drop.x, drop.y);
        context.lineTo(drop.x + drop.length * 0.12, drop.y - drop.length);
        context.stroke();
      }

      const mist = context.createLinearGradient(0, height - 110, 0, height);
      mist.addColorStop(0, "rgba(56, 189, 248, 0)");
      mist.addColorStop(1, `rgba(56, 189, 248, ${0.035 + beat * 0.09})`);
      context.fillStyle = mist;
      context.fillRect(0, height - 110, width, 110);
    };

    const drawFireflies = (
      delta: number,
      time: number,
      beat: number,
      level: number
    ) => {
      for (const firefly of fireflies) {
        firefly.anchorX +=
          Math.sin(time * 0.12 + firefly.phase) * 6 * delta;
        firefly.anchorY +=
          Math.cos(time * 0.1 + firefly.phase * 1.7) * 4 * delta;

        if (firefly.anchorX < -60) firefly.anchorX = width + 60;
        if (firefly.anchorX > width + 60) firefly.anchorX = -60;
        if (firefly.anchorY < -60) firefly.anchorY = height + 60;
        if (firefly.anchorY > height + 60) firefly.anchorY = -60;

        const sway = 1 + beat * 0.55;
        const x =
          firefly.anchorX +
          Math.sin(time * firefly.speed + firefly.phase) * 38 * sway +
          Math.sin(time * firefly.speed * 0.43 + firefly.phase * 2) * 16;
        const y =
          firefly.anchorY +
          Math.cos(time * firefly.speed * 0.8 + firefly.phase * 1.6) * 28 * sway;
        const twinkle =
          0.18 + 0.18 * Math.sin(time * 1.8 + firefly.phase * 3);
        const alpha = Math.max(
          0,
          Math.min(0.85, (twinkle + beat * 0.35) * (0.45 + level * 0.55))
        );
        const radius = firefly.size * (7 + beat * 4);

        context.globalAlpha = alpha;
        context.drawImage(
          fireflyGlow,
          x - radius,
          y - radius,
          radius * 2,
          radius * 2
        );

        context.globalAlpha = Math.min(1, alpha * 1.5);
        context.fillStyle = "#f7ffd9";
        context.beginPath();
        context.arc(x, y, firefly.size * 0.55, 0, TAU);
        context.fill();
      }
    };

    const drawClouds = (delta: number, beat: number, level: number) => {
      context.globalCompositeOperation = "screen";

      for (let index = 0; index < clouds.length; index++) {
        const cloud = clouds[index];
        cloud.x += cloud.speed * delta * (0.6 + level * 0.7);

        if (cloud.x - cloud.radiusX > width + 40) {
          clouds[index] = spawnCloud(false);
          continue;
        }

        const alpha =
          cloud.alpha * (0.7 + beat * 0.6) * (0.55 + level * 0.45);
        const [red, green, blue] = CLOUD_TINTS[cloud.tint];
        const gradient = context.createRadialGradient(
          cloud.x,
          cloud.y,
          0,
          cloud.x,
          cloud.y,
          cloud.radiusX
        );
        gradient.addColorStop(0, `rgba(${red}, ${green}, ${blue}, ${alpha})`);
        gradient.addColorStop(
          0.55,
          `rgba(${red}, ${green}, ${blue}, ${alpha * 0.45})`
        );
        gradient.addColorStop(1, `rgba(${red}, ${green}, ${blue}, 0)`);

        context.fillStyle = gradient;
        context.beginPath();
        context.ellipse(
          cloud.x,
          cloud.y,
          cloud.radiusX,
          cloud.radiusY,
          0,
          0,
          TAU
        );
        context.fill();
      }
    };

    const drawDroplets = (delta: number, beat: number, level: number) => {
      const surface = height - 16;

      for (let index = 0; index < droplets.length; index++) {
        const droplet = droplets[index];
        droplet.y +=
          droplet.speed * delta * (0.8 + beat * 0.9 + level * 0.35);

        if (droplet.y >= surface) {
          if (ripples.length < 26) {
            ripples.push({
              x: droplet.x,
              y: surface,
              radius: 2,
              maxRadius: randomBetween(18, 52),
              alpha: 0.55,
            });
          }
          droplets[index] = spawnDroplet(false);
          continue;
        }

        const alpha =
          Math.min(0.8, (0.3 + beat * 0.35) * (0.5 + level * 0.5));
        const radius = droplet.size * 7;

        context.globalAlpha = alpha;
        context.drawImage(
          dropletGlow,
          droplet.x - radius,
          droplet.y - radius,
          radius * 2,
          radius * 2
        );

        context.globalAlpha = Math.min(1, alpha * 1.8);
        context.fillStyle = "rgba(224, 247, 255, 0.9)";
        context.beginPath();
        context.ellipse(
          droplet.x,
          droplet.y,
          droplet.size * 0.55,
          droplet.size * 1.25,
          0,
          0,
          TAU
        );
        context.fill();
      }

      for (let index = ripples.length - 1; index >= 0; index--) {
        const ripple = ripples[index];
        ripple.radius +=
          (ripple.maxRadius - ripple.radius) * Math.min(1, delta * 2.2);
        ripple.alpha -= delta * 0.55;

        if (ripple.alpha <= 0.01) {
          ripples.splice(index, 1);
          continue;
        }

        context.strokeStyle = `rgba(125, 211, 252, ${Math.max(
          0,
          ripple.alpha
        )})`;
        context.lineWidth = 1;
        context.beginPath();
        context.ellipse(
          ripple.x,
          ripple.y,
          ripple.radius,
          ripple.radius * 0.28,
          0,
          0,
          TAU
        );
        context.stroke();
      }

      const shimmer = context.createLinearGradient(
        0,
        surface - 30,
        0,
        height
      );
      shimmer.addColorStop(0, "rgba(56, 189, 248, 0)");
      shimmer.addColorStop(1, `rgba(56, 189, 248, ${0.03 + beat * 0.07})`);
      context.fillStyle = shimmer;
      context.fillRect(0, surface - 30, width, 46);
    };

    const frame = (now: number) => {
      const delta = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      elapsed += delta;

      const playing = playingRef.current;
      energy +=
        ((playing ? 1 : 0.08) - energy) * Math.min(1, delta * 2.4);
      beatTime += delta * (playing ? 1 : 0.16);

      const beatPosition =
        (beatTime * (BEATS_PER_MINUTE / 60)) % 1;
      const beat =
        Math.pow(1 - beatPosition, 3) * (0.35 + energy * 0.65);

      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";
      context.globalAlpha = 1;

      if (mode === "sparks") {
        drawSparks(delta, elapsed, beat, energy);
      } else if (mode === "rain") {
        drawRain(delta, beat, energy);
      } else if (mode === "fireflies") {
        drawFireflies(delta, elapsed, beat, energy);
      } else if (mode === "cloudy") {
        drawClouds(delta, beat, energy);
      } else if (mode === "droplets") {
        drawDroplets(delta, beat, energy);
      }

      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
      animationFrame = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener("resize", resize);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        return;
      }

      if (animationFrame === 0) {
        lastFrameTime = performance.now();
        animationFrame = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    animationFrame = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
      context.clearRect(0, 0, width, height);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full"
      aria-hidden="true"
    />
  );
};
