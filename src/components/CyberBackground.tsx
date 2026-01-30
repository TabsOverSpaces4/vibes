import { useEffect, useRef } from 'react';
import './CyberBackground.css';

interface CyberBackgroundProps {
  intensity: number; // 0-100, based on entropy
}

export function CyberBackground({ intensity }: CyberBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Grid lines data
    const gridLines: { x: number; speed: number; opacity: number }[] = [];
    for (let i = 0; i < 20; i++) {
      gridLines.push({
        x: Math.random() * canvas.width,
        speed: 0.5 + Math.random() * 2,
        opacity: 0.1 + Math.random() * 0.3,
      });
    }

    // Floating data fragments
    const fragments: { x: number; y: number; char: string; speed: number; opacity: number }[] = [];
    const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
    for (let i = 0; i < 50; i++) {
      fragments.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        char: chars[Math.floor(Math.random() * chars.length)],
        speed: 0.5 + Math.random() * 2,
        opacity: 0.1 + Math.random() * 0.3,
      });
    }

    const animate = () => {
      time += 0.016;
      ctx.fillStyle = 'rgba(5, 5, 8, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const intensityFactor = intensity / 100;

      // Draw vertical grid lines
      gridLines.forEach(line => {
        line.x += line.speed * (1 + intensityFactor * 2);
        if (line.x > canvas.width) line.x = 0;

        const glitchOffset = intensityFactor > 0.6
          ? Math.sin(time * 20) * (intensityFactor * 10)
          : 0;

        ctx.strokeStyle = `rgba(0, 255, 255, ${line.opacity * (0.5 + intensityFactor * 0.5)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(line.x + glitchOffset, 0);
        ctx.lineTo(line.x + glitchOffset, canvas.height);
        ctx.stroke();
      });

      // Draw falling characters (Matrix-style)
      ctx.font = '14px monospace';
      fragments.forEach(frag => {
        frag.y += frag.speed * (1 + intensityFactor);
        if (frag.y > canvas.height) {
          frag.y = 0;
          frag.x = Math.random() * canvas.width;
          frag.char = chars[Math.floor(Math.random() * chars.length)];
        }

        const color = intensityFactor > 0.8
          ? `rgba(255, 0, 68, ${frag.opacity})`
          : intensityFactor > 0.5
            ? `rgba(255, 136, 0, ${frag.opacity})`
            : `rgba(0, 255, 136, ${frag.opacity})`;

        ctx.fillStyle = color;
        ctx.fillText(frag.char, frag.x, frag.y);
      });

      // Random glitch blocks when high intensity
      if (intensityFactor > 0.4 && Math.random() < intensityFactor * 0.1) {
        const blockX = Math.random() * canvas.width;
        const blockY = Math.random() * canvas.height;
        const blockW = 50 + Math.random() * 150;
        const blockH = 2 + Math.random() * 20;

        ctx.fillStyle = intensityFactor > 0.7
          ? `rgba(255, 0, 68, ${0.1 + Math.random() * 0.3})`
          : `rgba(0, 255, 255, ${0.1 + Math.random() * 0.2})`;
        ctx.fillRect(blockX, blockY, blockW, blockH);
      }

      // Scan line effect
      const scanY = (time * 100) % canvas.height;
      ctx.fillStyle = `rgba(0, 255, 255, ${0.03 + intensityFactor * 0.05})`;
      ctx.fillRect(0, scanY, canvas.width, 2);

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, [intensity]);

  return <canvas ref={canvasRef} className="cyber-background" />;
}
