import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Mise, TITRE} from './theme';
import {FIN_VOIX, GROUPES} from './voix';

// Sous-titres mot par mot : texte blanc, mot prononcé en or
export const SousTitres: React.FC<{m: Mise}> = ({m}) => {
  const f = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const t = f / fps;
  const k = m.k;

  const debuts = GROUPES.map((g) => g[0][0]);
  let gi = -1;
  debuts.forEach((d, j) => {
    if (t >= d - 0.03) gi = j;
  });
  if (gi < 0) return null;
  const groupe = GROUPES[gi];
  const finGroupe = gi + 1 < GROUPES.length ? debuts[gi + 1] : FIN_VOIX + 0.4;
  if (t > finGroupe) return null;

  let actif = 0;
  groupe.forEach(([d], j) => {
    if (t >= d - 0.03) actif = j;
  });
  const entree = spring({frame: f - Math.round(groupe[0][0] * fps), fps, config: {damping: 16, stiffness: 260}});

  return (
    <div
      style={{
        position: 'absolute',
        left: m.cote - 20,
        right: m.cote - 20,
        top: height - m.bas - m.bande,
        height: m.bande,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          fontFamily: TITRE,
          fontWeight: 800,
          fontSize: 70 * k,
          lineHeight: 1.18,
          textAlign: 'center',
          color: C.blanc,
          background: 'rgba(6,24,58,0.72)',
          borderRadius: 28 * k,
          padding: `${12 * k}px ${22 * k}px`,
          opacity: entree,
          transform: `translateY(${interpolate(entree, [0, 1], [24, 0])}px)`,
          textShadow: '0 3px 0 rgba(0,0,0,0.55), 0 0 12px rgba(0,0,0,0.5)',
        }}
      >
        {groupe.map(([d, mot], j) => {
          const sp = spring({frame: f - Math.round(d * fps), fps, config: {damping: 12, stiffness: 300}});
          const estActif = j === actif;
          const dit = t >= d - 0.03;
          return (
            <React.Fragment key={j}>
              <span
                style={{
                  display: 'inline-block',
                  margin: '0 0.13em',
                  color: estActif ? C.or : C.blanc,
                  opacity: dit ? 1 : 0.45,
                  transform: estActif ? `translateY(${interpolate(sp, [0, 1], [-10, 0])}px)` : 'none',
                }}
              >
                {mot}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
