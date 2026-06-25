import React, { useEffect, useState } from 'react';

export default function NutrientParticles() {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate randomized initial offsets and drift vectors for 12 particles
    const items = Array.from({ length: 12 }).map((_, i) => {
      const size = Math.random() * 5 + 3; // 3px to 8px size
      const left = Math.random() * 100;   // 0-100% viewport width
      const top = Math.random() * 100;    // 0-100% viewport height
      const delay = Math.random() * -20;  // Pre-seed timelines to avoid startup clustering
      const duration = Math.random() * 20 + 25; // 25s to 45s slow crawl
      const driftX = Math.random() * 80 - 40;   // drift horizontally -40px to 40px
      const driftY = Math.random() * -120 - 40;  // float upwards -160px to -40px
      
      return {
        id: i,
        size,
        left,
        top,
        delay,
        duration,
        driftX,
        driftY
      };
    });
    setParticles(items);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none select-none z-[-8] overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full bg-brand-primary/60 blur-[1px]"
          style={{
            width: `${p.size}px`,
            height: `${p.size}px`,
            left: `${p.left}%`,
            top: `${p.top}%`,
            opacity: 0.08,
            willChange: 'transform',
            animation: `drift-particle-${p.id} ${p.duration}s ease-in-out infinite alternate`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
      
      {/* Generate custom keyframes for each particle dynamically to achieve realistic independent drifting */}
      <style>{`
        ${particles.map((p) => `
          @keyframes drift-particle-${p.id} {
            0% {
              transform: translate3d(0, 0, 0);
            }
            50% {
              transform: translate3d(${p.driftX / 2}px, ${p.driftY / 2}px, 0);
            }
            100% {
              transform: translate3d(${p.driftX}px, ${p.driftY}px, 0);
            }
          }
        `).join('\n')}
      `}</style>
    </div>
  );
}
