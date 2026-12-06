import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from './theme';

// Fond bleu nuit avec petits points dorés discrets qui bougent très lentement
export const Fond: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const n = Math.round((width * height) / 30000);
  const points = new Array(n).fill(0).map((_, i) => {
    const x0 = random(`x${i}`) * width;
    const y0 = random(`y${i}`) * height;
    const taille = 2 + random(`s${i}`) * 5;
    const vitesse = 0.12 + random(`v${i}`) * 0.25;
    const phase = random(`p${i}`) * Math.PI * 2;
    const y = (((y0 - f * vitesse) % (height + 20)) + height + 20) % (height + 20) - 10;
    const x = x0 + Math.sin(f / 90 + phase) * 14;
    const scintille = 0.5 + 0.5 * Math.sin(f / 25 + phase * 3);
    const opacite = (0.12 + random(`o${i}`) * 0.3) * (0.6 + 0.4 * scintille);
    return {x, y, taille, opacite};
  });
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 40%, ${C.nuit} 0%, ${C.nuit} 35%, ${C.sombre} 100%)`,
      }}
    >
      {points.map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: p.y,
            width: p.taille,
            height: p.taille,
            borderRadius: '50%',
            background: C.or,
            opacity: p.opacite,
            boxShadow: `0 0 ${p.taille * 2}px ${C.or}`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
