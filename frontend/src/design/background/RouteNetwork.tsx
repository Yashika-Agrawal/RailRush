import React, { useEffect, useRef } from 'react';
import { useBackgroundMode } from './useBackgroundMode';

interface Point {
  x: number;
  y: number;
}

interface StationNode {
  id: number;
  x: number; // overscanned normalized [-0.05, 1.05]
  y: number; // overscanned normalized [-0.15, 1.15]
  name: string;
  isMajor: boolean;
}

interface RouteEdge {
  from: number;
  to: number;
}

interface ComputedLine {
  a: Point;
  mid: Point;
  b: Point;
  l1: number;
  l2: number;
  len: number;
}

interface Train {
  lineIndex: number;
  progress: number; // 0 to 1
  speed: number;
  direction: 1 | -1;
  trail: { progress: number; alpha: number }[];
}

interface ThemeCanvasTokens {
  lineColor: string;
  nodeColor: string;
  trainColor: string;
  parallaxFactor: number;
}

const dist = (p1: Point, p2: Point): number => Math.hypot(p2.x - p1.x, p2.y - p1.y);

function computeLine(fromNode: StationNode, toNode: StationNode, width: number, height: number): ComputedLine {
  const x1 = fromNode.x * width;
  const y1 = fromNode.y * height;
  const x2 = toNode.x * width;
  const y2 = toNode.y * height;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const sx = Math.sign(dx);
  const sy = Math.sign(dy);

  const a: Point = { x: x1, y: y1 };
  const mid: Point =
    ax >= ay
      ? { x: x1 + sx * (ax - ay), y: y1 }
      : { x: x1, y: y1 + sy * (ay - ax) };
  const b: Point = { x: x2, y: y2 };

  const l1 = dist(a, mid);
  const l2 = dist(mid, b);
  return { a, mid, b, l1, l2, len: l1 + l2 };
}

function pointOnLine(line: ComputedLine, progress: number): Point {
  const d = Math.max(0, Math.min(1, progress)) * line.len;
  if (d <= line.l1) {
    const t = line.l1 > 0 ? d / line.l1 : 0;
    return {
      x: line.a.x + (line.mid.x - line.a.x) * t,
      y: line.a.y + (line.mid.y - line.a.y) * t,
    };
  }
  const t = line.l2 > 0 ? (d - line.l1) / line.l2 : 0;
  return {
    x: line.mid.x + (line.b.x - line.mid.x) * t,
    y: line.mid.y + (line.b.y - line.mid.y) * t,
  };
}

function parseRgba(color: string): [number, number, number, number] | null {
  const match = color.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i
  );
  if (!match) return null;
  return [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    match[4] !== undefined ? Number(match[4]) : 1,
  ];
}

function scaleAlpha(color: string, multiplier: number, maxAlpha = 1): string {
  const parsed = parseRgba(color);
  if (!parsed) return color;
  const nextAlpha = Math.min(maxAlpha, parsed[3] * multiplier);
  return `rgba(${parsed[0]}, ${parsed[1]}, ${parsed[2]}, ${nextAlpha})`;
}

function readThemeTokens(): ThemeCanvasTokens {
  const styles = getComputedStyle(document.documentElement);
  return {
    lineColor: styles.getPropertyValue('--bg-line').trim() || 'rgba(45, 185, 206, 0.12)',
    nodeColor: styles.getPropertyValue('--bg-node').trim() || 'rgba(82, 202, 219, 0.35)',
    trainColor: styles.getPropertyValue('--bg-train').trim() || 'rgba(241, 231, 207, 0.8)',
    parallaxFactor: parseFloat(styles.getPropertyValue('--bg-parallax').trim() || '0.08'),
  };
}

export const RouteNetwork: React.FC<{ density?: 'default' | 'dense' }> = ({
  density = 'default',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isReducedMotion, isMobile, isVisible, dpr, nodeCount, maxFps } = useBackgroundMode();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let lastDrawTime = 0;
    const frameInterval = 1000 / maxFps; // strictly 30fps cap

    let width = (canvas.width = window.innerWidth * dpr);
    let height = (canvas.height = window.innerHeight * dpr);

    // Read CSS tokens once at setup and update on <html data-theme / data-calm-mode> changes
    let tokens = readThemeTokens();

    // Generate station nodes over 1.1x width (-5% to 105%) and 1.3x height (-15% to 115%)
    const cols = isMobile ? 3 : 4;
    const rows = Math.max(1, Math.ceil(nodeCount / cols));
    const nodes: StationNode[] = [];
    const stationNames = [
      'NDLS', 'CNB', 'PRYJ', 'DDU', 'PNBE', 'HWH',
      'CSMT', 'BSL', 'NGP', 'BPL', 'AGC', 'MAS',
      'SBC', 'HYB', 'GHY', 'ADI', 'JP', 'LKO',
    ];

    for (let i = 0; i < nodeCount; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const jitterX = ((i * 37) % 15 - 7) / 100;
      const jitterY = ((i * 53) % 15 - 7) / 100;

      const baseX = cols > 1 ? col / (cols - 1) : 0.5;
      const baseY = rows > 1 ? row / (rows - 1) : 0.5;

      nodes.push({
        id: i,
        x: Math.max(-0.05, Math.min(1.05, -0.05 + (0.08 + baseX * 0.84 + jitterX) * 1.1)),
        y: Math.max(-0.15, Math.min(1.15, -0.15 + (0.08 + baseY * 0.84 + jitterY) * 1.3)),
        name: stationNames[i] || `STN-${i + 1}`,
        isMajor: i % 3 === 0,
      });
    }

    // Link only grid neighbours (right, down, occasional down-right diagonal) — never across row wraps
    const edges: RouteEdge[] = [];
    for (let i = 0; i < nodes.length; i++) {
      const col = i % cols;
      if (col + 1 < cols && i + 1 < nodes.length) {
        edges.push({ from: i, to: i + 1 });
      }
      if (i + cols < nodes.length) {
        edges.push({ from: i, to: i + cols });
      }
      if (col + 1 < cols && i + cols + 1 < nodes.length && i % 3 === 0) {
        edges.push({ from: i, to: i + cols + 1 });
      }
    }

    let computedLines: ComputedLine[] = edges.map((edge) =>
      computeLine(nodes[edge.from], nodes[edge.to], width, height)
    );

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth * dpr;
      height = canvas.height = window.innerHeight * dpr;
      computedLines = edges.map((edge) =>
        computeLine(nodes[edge.from], nodes[edge.to], width, height)
      );
    };
    window.addEventListener('resize', handleResize);

    // Mouse coordinates (lens effect)
    let mouseX = -1000;
    let mouseY = -1000;
    const handleMouseMove = (e: MouseEvent) => {
      if (isMobile) return; // no cursor lens on mobile
      mouseX = e.clientX * dpr;
      mouseY = e.clientY * dpr;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Parallax tracking
    let scrollY = window.scrollY;
    const handleScroll = () => {
      scrollY = window.scrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Generate tiny trains
    const trainCount = isReducedMotion || computedLines.length === 0 ? 0 : isMobile ? 2 : 4;
    const trains: Train[] = [];
    for (let i = 0; i < trainCount; i++) {
      trains.push({
        lineIndex: i % computedLines.length,
        progress: (i * 0.25) % 1,
        speed: 0.0015 + i * 0.0005,
        direction: i % 2 === 0 ? 1 : -1,
        trail: [],
      });
    }

    const draw = () => {
      const { lineColor, nodeColor, trainColor, parallaxFactor } = tokens;
      const opacity = density === 'dense' ? 0.6 : 1.0;

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalAlpha = opacity;

      // Scroll parallax shift clamped to the 15% vertical overscan
      const maxParallax = height * 0.15;
      const parallaxOffset = Math.min(Math.max(0, scrollY * parallaxFactor * dpr), maxParallax);
      const mouseYContent = mouseY + parallaxOffset;
      ctx.translate(0, -parallaxOffset);

      // 1. Draw rail route lines (1.5px with 45-degree bends)
      ctx.lineWidth = 1.5 * dpr;

      computedLines.forEach((line) => {
        let lineBoostMultiplier = 1;
        if (!isReducedMotion && !isMobile) {
          const midX = (line.a.x + line.b.x) / 2;
          const midY = (line.a.y + line.b.y) / 2;
          const distToMouse = Math.hypot(midX - mouseX, midY - mouseYContent);
          if (distToMouse < 160 * dpr) {
            lineBoostMultiplier = 1 + (1 - distToMouse / (160 * dpr)) * 2.5;
          }
        }

        ctx.strokeStyle =
          lineBoostMultiplier > 1 ? scaleAlpha(lineColor, lineBoostMultiplier, 0.5) : lineColor;

        ctx.beginPath();
        ctx.moveTo(line.a.x, line.a.y);
        ctx.lineTo(line.mid.x, line.mid.y);
        ctx.lineTo(line.b.x, line.b.y);
        ctx.stroke();
      });

      // 2. Draw station nodes
      nodes.forEach((node) => {
        const nx = node.x * width;
        const ny = node.y * height;

        let nodeRadius = (node.isMajor ? 4.5 : 3) * dpr;
        let isBrightened = false;

        if (!isReducedMotion && !isMobile) {
          const distToMouse = Math.hypot(nx - mouseX, ny - mouseYContent);
          if (distToMouse < 160 * dpr) {
            nodeRadius += (1 - distToMouse / (160 * dpr)) * 2.5 * dpr;
            isBrightened = true;
          }
        }

        ctx.fillStyle = isBrightened ? scaleAlpha(nodeColor, 2.3, 0.85) : nodeColor;
        ctx.beginPath();
        ctx.arc(nx, ny, nodeRadius, 0, Math.PI * 2);
        ctx.fill();

        // Hollow center accent for key stations using --bg-node with alpha multiplier
        if (node.isMajor) {
          ctx.fillStyle = scaleAlpha(nodeColor, 1.6, 0.65);
          ctx.beginPath();
          ctx.arc(nx, ny, nodeRadius * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // 3. Draw tiny trains moving along polylines with short fading trails
      if (!isReducedMotion) {
        trains.forEach((train) => {
          const line = computedLines[train.lineIndex];
          if (!line) return;

          train.progress += train.speed * train.direction;
          if (train.progress >= 1) {
            train.progress = 1;
            train.direction = -1;
          } else if (train.progress <= 0) {
            train.progress = 0;
            train.direction = 1;
          }

          train.trail.push({ progress: train.progress, alpha: 1 });
          if (train.trail.length > 14) train.trail.shift();

          // Render train trail using the same polyline helper
          train.trail.forEach((point) => {
            point.alpha *= 0.88;
            const pt = pointOnLine(line, point.progress);
            ctx.fillStyle = trainColor;
            ctx.globalAlpha = point.alpha * 0.5 * opacity;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 2.2 * dpr, 0, Math.PI * 2);
            ctx.fill();
          });

          // Train head (light node)
          const head = pointOnLine(line, train.progress);
          ctx.globalAlpha = opacity;
          ctx.fillStyle = trainColor;
          ctx.beginPath();
          ctx.arc(head.x, head.y, 3 * dpr, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      ctx.restore();
    };

    const observer = new MutationObserver(() => {
      tokens = readThemeTokens();
      if (isReducedMotion) {
        draw();
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-calm-mode'],
    });

    // Render loop
    const render = (time: number) => {
      if (!isVisible) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const elapsed = time - lastDrawTime;
      if (elapsed < frameInterval) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      lastDrawTime = time - (elapsed % frameInterval);

      draw();

      // If reduced motion is requested, render just one static frame and stop loop
      if (isReducedMotion) {
        return;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isReducedMotion, isMobile, isVisible, dpr, nodeCount, maxFps, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none transition-opacity duration-base"
      style={{
        zIndex: 'var(--z-background, -1)',
        width: '100vw',
        height: '100vh',
      }}
    />
  );
};
