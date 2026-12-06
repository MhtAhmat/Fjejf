import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Mise, T, TEXTE, TITRE} from './theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Zone sûre (au-dessus de la bande des sous-titres)
const Zone: React.FC<{m: Mise; children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({m, children, gap = 0, style}) => (
  <AbsoluteFill
    style={{
      top: m.haut,
      bottom: m.bas + m.bande,
      left: m.cote,
      right: m.cote,
      height: 'auto',
      width: 'auto',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

/* ---------------- Icônes ---------------- */
export const Coche: React.FC<{taille: number; couleur: string}> = ({taille, couleur}) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24">
    <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke={couleur} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Croix: React.FC<{taille: number; couleur: string}> = ({taille, couleur}) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24">
    <path d="M6 6l12 12M18 6L6 18" fill="none" stroke={couleur} strokeWidth={3.2} strokeLinecap="round" />
  </svg>
);

export const Toque: React.FC<{taille: number}> = ({taille}) => (
  <svg width={taille} height={taille} viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="30" fill={C.or} />
    <path d="M12 28 L32 19 L52 28 L32 37 Z" fill={C.sombre} />
    <path d="M20 32 v9 c0 3 6 6 12 6 s12-3 12-6 v-9 l-12 5.5 Z" fill={C.sombre} />
  </svg>
);

/* ================= Scène 1 : calendrier + question ================= */
// Les pages tournent vite puis ralentissent et s'arrêtent sur J-7
export const NB_PAGES = 23;
const DEBUT_PAGES = 6;
export const instantsPages = () =>
  new Array(NB_PAGES).fill(0).map((_, j) => DEBUT_PAGES + (T.arret - 3 - DEBUT_PAGES) * Math.pow((j + 1) / NB_PAGES, 1.9));

const Page: React.FC<{k: number; jour: number; style?: React.CSSProperties}> = ({k, jour, style}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: 70 * k,
      bottom: 0,
      background: C.blanc,
      borderRadius: `0 0 ${36 * k}px ${36 * k}px`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      backfaceVisibility: 'hidden',
      ...style,
    }}
  >
    <div style={{fontFamily: TITRE, fontWeight: 800, fontSize: 150 * k, color: C.sombre, lineHeight: 1, letterSpacing: -4}}>J-{jour}</div>
  </div>
);

export const Accroche: React.FC<{m: Mise}> = ({m}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = m.k;
  const entree = spring({frame: f - T.calendrier, fps, config: {damping: 13, stiffness: 150}});
  const instants = instantsPages();
  let tournees = 0;
  instants.forEach((t) => {
    if (f >= t) tournees++;
  });
  const jour = 30 - tournees;
  // page en train de tourner
  const prochaine = instants[tournees];
  const precedente = tournees === 0 ? DEBUT_PAGES - 2 : instants[tournees - 1];
  const fraction = prochaine !== undefined && f >= DEBUT_PAGES - 2 ? Math.min(1, Math.max(0, (f - precedente) / Math.max(1.5, prochaine - precedente))) : 0;
  const arret = spring({frame: f - T.arret, fps, config: {damping: 8, stiffness: 220}});
  const rebondArret = f >= T.arret ? 1 + 0.08 * Math.sin(Math.min(1, arret) * Math.PI) : 1;
  const sortie = interpolate(f, [T.telephone - 8, T.telephone], [1, 0], clamp);

  const mots = ['Tu', 'connais', 'ta', 'note', 'aujourd’hui'];
  const interro = spring({frame: f - T.interro, fps, config: {damping: 10, stiffness: 180}});
  const rebond = f >= T.interro ? -Math.abs(Math.sin(((f - T.interro) / 14) * Math.PI)) * 14 * Math.exp(-(f - T.interro) / 40) : 0;

  return (
    <Zone m={m} gap={80 * k} style={{opacity: sortie, transform: `scale(${interpolate(sortie, [0, 1], [0.92, 1])})`}}>
      {/* Calendrier */}
      <div
        style={{
          position: 'relative',
          width: 400 * k,
          height: 400 * k,
          flexShrink: 0,
          transform: `translateY(${interpolate(entree, [0, 1], [-200, 0])}px) scale(${entree * rebondArret}) rotate(${interpolate(entree, [0, 1], [-8, -3])}deg)`,
          opacity: entree,
          perspective: 1200,
          filter: 'drop-shadow(0 24px 40px rgba(0,0,0,0.45))',
        }}
      >
        <Page k={k} jour={jour} />
        {fraction > 0 && fraction < 1 && f < T.arret ? (
          <Page
            k={k}
            jour={jour + 1}
            style={{transformOrigin: 'top center', transform: `rotateX(${fraction * 100}deg)`, filter: `brightness(${1 - fraction * 0.3})`}}
          />
        ) : null}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: 84 * k,
            background: C.or,
            borderRadius: `${36 * k}px ${36 * k}px 0 0`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: TITRE,
            fontWeight: 800,
            fontSize: 32 * k,
            color: C.sombre,
            letterSpacing: 1,
          }}
        >
          CONCOURS CAFOP
        </div>
        {[0.28, 0.72].map((x) => (
          <div
            key={x}
            style={{
              position: 'absolute',
              top: -18 * k,
              left: `calc(${x * 100}% - ${10 * k}px)`,
              width: 20 * k,
              height: 48 * k,
              borderRadius: 10 * k,
              background: C.sombre,
              border: `4px solid ${C.blanc}`,
            }}
          />
        ))}
      </div>

      {/* Grand texte */}
      <div style={{fontFamily: TITRE, fontWeight: 800, fontSize: 92 * k, lineHeight: 1.12, color: C.blanc, textAlign: 'center'}}>
        {mots.map((mot, j) => {
          const d = T.mots1[j] - 1;
          const s = spring({frame: f - d, fps, config: {damping: 14, stiffness: 180}});
          return (
            <React.Fragment key={j}>
              <span
                style={{
                  display: 'inline-block',
                  opacity: interpolate(f - d, [0, 4], [0, 1], clamp),
                  transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)`,
                }}
              >
                {mot}
              </span>
              {j === 3 ? <br /> : j < mots.length - 1 ? ' ' : null}
            </React.Fragment>
          );
        })}
        <span
          style={{
            display: 'inline-block',
            marginLeft: 14 * k,
            color: C.or,
            fontSize: 104 * k,
            lineHeight: 1,
            verticalAlign: 'baseline',
            transformOrigin: '50% 90%',
            transform: `translateY(${rebond}px) scale(${interro})`,
            textShadow: '0 0 30px rgba(227,178,79,0.5)',
          }}
        >
          ?
        </span>
      </div>
    </Zone>
  );
};

/* ================= Scènes 2 à 4 : le téléphone ================= */
const LARGEUR_ECRAN = 440;
const HAUTEUR_ECRAN = 952;

const OPTIONS = [
  ['A', 'chevals'],
  ['B', 'chevaux'],
  ['C', 'chevales'],
];
const Y_OPTIONS = 395;
const H_OPTION = 92;
const ECART_OPTION = 22;
const Y_VALIDER = HAUTEUR_ECRAN - 30 - 92;

// Écran du site : question à choix multiple
const EcranQuestion: React.FC<{f: number}> = ({f}) => {
  const {fps} = useVideoConfig();
  const choisi = f >= T.tap1;
  const prog = interpolate(f, [T.progression, T.progression + 14], [0.45, 0.5], {...clamp, easing: Easing.out(Easing.cubic)});
  const numero = f >= T.progression + 4 ? 10 : 9;
  const appuiValider = f >= T.valider && f < T.valider + 6 ? 0.94 : 1;
  const selection = spring({frame: f - T.tap1, fps, config: {damping: 12, stiffness: 240}});
  return (
    <>
      <div style={{position: 'absolute', top: 118, left: 30, right: 30, display: 'flex', justifyContent: 'space-between', whiteSpace: 'nowrap', fontFamily: TEXTE, fontWeight: 600, fontSize: 19, color: 'rgba(255,255,255,0.75)'}}>
        <span>Examen blanc · Français</span>
        <span style={{color: C.or}}>Question {numero}/20</span>
      </div>
      <div style={{position: 'absolute', top: 156, left: 30, right: 30, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.15)'}}>
        <div style={{width: `${prog * 100}%`, height: '100%', borderRadius: 6, background: C.or}} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 200,
          left: 30,
          right: 30,
          height: 150,
          background: C.blanc,
          borderRadius: 26,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 24px',
          textAlign: 'center',
          fontFamily: TEXTE,
          fontWeight: 700,
          fontSize: 31,
          lineHeight: 1.25,
          color: C.sombre,
        }}
      >
        Quel est le pluriel de «&nbsp;cheval&nbsp;»&nbsp;?
      </div>
      {OPTIONS.map(([l, t], j) => {
        const sel = j === 1 && choisi;
        return (
          <div
            key={l}
            style={{
              position: 'absolute',
              top: Y_OPTIONS + j * (H_OPTION + ECART_OPTION),
              left: 30,
              right: 30,
              height: H_OPTION,
              borderRadius: H_OPTION / 2,
              background: sel ? 'rgba(227,178,79,0.22)' : 'rgba(255,255,255,0.08)',
              border: `3px solid ${sel ? C.or : 'rgba(255,255,255,0.22)'}`,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              padding: '0 14px',
              transform: sel ? `scale(${1 + 0.05 * Math.sin(Math.min(1, selection) * Math.PI)})` : 'none',
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: sel ? C.or : 'rgba(255,255,255,0.15)',
                color: sel ? C.sombre : C.blanc,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: TITRE,
                fontWeight: 800,
                fontSize: 26,
              }}
            >
              {l}
            </div>
            <div style={{fontFamily: TEXTE, fontWeight: 600, fontSize: 33, color: C.blanc}}>{t}</div>
          </div>
        );
      })}
      <div
        style={{
          position: 'absolute',
          top: Y_VALIDER,
          left: 30,
          right: 30,
          height: 92,
          borderRadius: 46,
          background: C.or,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: TITRE,
          fontWeight: 800,
          fontSize: 34,
          color: C.sombre,
          transform: `scale(${appuiValider})`,
          boxShadow: '0 10px 30px rgba(227,178,79,0.35)',
        }}
      >
        Valider
      </div>
    </>
  );
};

const Chargement: React.FC<{f: number}> = ({f}) => {
  const op = interpolate(f, [T.chargement, T.chargement + 5], [0, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: C.sombre,
        opacity: op,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 30,
      }}
    >
      <svg width={110} height={110} viewBox="0 0 110 110" style={{transform: `rotate(${(f - T.chargement) * 14}deg)`}}>
        <circle cx="55" cy="55" r="45" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="10" />
        <circle cx="55" cy="55" r="45" fill="none" stroke={C.or} strokeWidth="10" strokeLinecap="round" strokeDasharray="90 300" />
      </svg>
      <div style={{fontFamily: TEXTE, fontWeight: 600, fontSize: 28, color: C.blanc}}>Correction en cours…</div>
    </div>
  );
};

const EcranResultat: React.FC<{f: number}> = ({f}) => {
  const {fps} = useVideoConfig();
  const entree = spring({frame: f - T.resultat, fps, config: {damping: 16, stiffness: 140}});
  const toast = spring({frame: f - T.corrigee, fps, config: {damping: 13, stiffness: 180}});
  const remplissage = interpolate(f, [T.note, T.note + 24], [0, 0.75], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const note = Math.round((remplissage / 0.75) * 15);
  const badge = spring({frame: f - (T.note + 20), fps, config: {damping: 10, stiffness: 200}});
  const d = 280;
  const ep = 24;
  const r = (d - ep) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{position: 'absolute', inset: 0, background: C.nuit, opacity: entree}}>
      <div
        style={{
          position: 'absolute',
          top: 118,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: TEXTE,
          fontWeight: 600,
          fontSize: 24,
          color: 'rgba(255,255,255,0.75)',
        }}
      >
        Résultat de l’examen blanc
      </div>
      <div
        style={{
          position: 'absolute',
          top: 170,
          left: (LARGEUR_ECRAN - d) / 2,
          width: d,
          height: d,
          transform: `scale(${interpolate(entree, [0, 1], [0.8, 1])})`,
        }}
      >
        <svg width={d} height={d} style={{position: 'absolute', inset: 0, transform: 'rotate(-90deg)'}}>
          <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth={ep} />
          <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke={C.or} strokeWidth={ep} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - remplissage)} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITRE, fontWeight: 800, color: C.blanc}}>
          <span style={{fontSize: 96, lineHeight: 1}}>{note}</span>
          <span style={{fontSize: 44, color: 'rgba(255,255,255,0.7)', marginLeft: 4, marginTop: 30}}>/20</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 478, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: C.vert,
            color: C.blanc,
            fontFamily: TEXTE,
            fontWeight: 700,
            fontSize: 34,
            padding: '10px 28px 10px 18px',
            borderRadius: 40,
            transform: `scale(${badge})`,
            boxShadow: '0 8px 24px rgba(23,128,74,0.5)',
          }}
        >
          <Coche taille={38} couleur={C.blanc} />
          Admissible
        </div>
      </div>
      {[
        ['Français', '12/20'],
        ['Maths', '17/20'],
        ['Culture générale', '16/20'],
      ].map(([mat, n], j) => (
        <div
          key={mat}
          style={{
            position: 'absolute',
            top: 580 + j * 76,
            left: 30,
            right: 30,
            height: 62,
            borderRadius: 18,
            background: 'rgba(255,255,255,0.07)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 22px',
            fontFamily: TEXTE,
            fontWeight: 600,
            fontSize: 26,
            color: C.blanc,
            opacity: interpolate(f, [T.note + 10 + j * 4, T.note + 16 + j * 4], [0, 1], clamp),
          }}
        >
          <span>{mat}</span>
          <span style={{color: C.or}}>{n}</span>
        </div>
      ))}
      {/* Bandeau "Copie corrigée" */}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            marginTop: interpolate(toast, [0, 1], [-80, 100]),
            opacity: f >= T.corrigee ? interpolate(f, [T.note - 4, T.note + 4], [1, 0], clamp) : 0,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: C.vert,
            color: C.blanc,
            fontFamily: TEXTE,
            fontWeight: 700,
            fontSize: 28,
            padding: '12px 26px 12px 16px',
            borderRadius: 40,
            boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
          }}
        >
          <Coche taille={34} couleur={C.blanc} />
          Copie corrigée
        </div>
      </div>
    </div>
  );
};

// Doigt : cercle de toucher qui se déplace et tape
const Doigt: React.FC<{f: number}> = ({f}) => {
  const xB = 300;
  const yB = Y_OPTIONS + H_OPTION + ECART_OPTION + H_OPTION / 2;
  const xV = 230;
  const yV = Y_VALIDER + 46;
  const ease = {...clamp, easing: Easing.inOut(Easing.cubic)};
  const x = f < T.valider - 22 ? interpolate(f, [T.tap1 - 22, T.tap1 - 3], [380, xB], ease) : interpolate(f, [T.valider - 22, T.valider - 3], [xB, xV], ease);
  const y = f < T.valider - 22 ? interpolate(f, [T.tap1 - 22, T.tap1 - 3], [760, yB], ease) : interpolate(f, [T.valider - 22, T.valider - 3], [yB, yV], ease);
  const op = interpolate(f, [T.tap1 - 24, T.tap1 - 18, T.valider + 6, T.chargement + 4], [0, 1, 1, 0], clamp);
  const appui = (t: number) => (f >= t - 2 && f < t + 4 ? 0.78 : 1);
  const onde = (t: number) => {
    const p = (f - t) / 14;
    if (p < 0 || p > 1) return null;
    return (
      <div
        style={{
          position: 'absolute',
          left: -40 - 50 * p,
          top: -40 - 50 * p,
          width: 80 + 100 * p,
          height: 80 + 100 * p,
          borderRadius: '50%',
          border: `4px solid ${C.or}`,
          opacity: 1 - p,
        }}
      />
    );
  };
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: op}}>
      {onde(T.tap1)}
      {onde(T.valider)}
      <div
        style={{
          position: 'absolute',
          left: -36,
          top: -36,
          width: 72,
          height: 72,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.45)',
          border: '4px solid rgba(255,255,255,0.95)',
          boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
          transform: `scale(${appui(T.tap1) * appui(T.valider)})`,
        }}
      />
    </div>
  );
};

const Telephone: React.FC<{f: number; k: number}> = ({f, k}) => {
  const {fps} = useVideoConfig();
  const logo = spring({frame: f - T.logo, fps, config: {damping: 12, stiffness: 200}});
  const b = 14;
  return (
    <div
      style={{
        width: (LARGEUR_ECRAN + 2 * b) * k,
        height: (HAUTEUR_ECRAN + 2 * b) * k,
        borderRadius: 66 * k,
        background: '#0A0F1C',
        border: `${2 * k}px solid rgba(227,178,79,0.55)`,
        boxShadow: '0 40px 90px rgba(0,0,0,0.55), 0 0 60px rgba(227,178,79,0.12)',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: b * k,
          top: b * k,
          width: LARGEUR_ECRAN,
          height: HAUTEUR_ECRAN,
          transform: `scale(${k})`,
          transformOrigin: 'top left',
          borderRadius: 52,
          overflow: 'hidden',
          background: `linear-gradient(180deg, ${C.nuit} 0%, ${C.sombre} 100%)`,
        }}
      >
        {f < T.resultat ? <EcranQuestion f={f} /> : null}
        {f >= T.chargement && f < T.resultat + 8 ? <Chargement f={f} /> : null}
        {f >= T.resultat ? <EcranResultat f={f} /> : null}
        {/* En-tête du site, toujours visible */}
        <div
          style={{
            position: 'absolute',
            top: 46,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 10,
            transform: `scale(${logo})`,
          }}
        >
          <Toque taille={38} />
          <div style={{fontFamily: TITRE, fontWeight: 800, fontSize: 25, color: C.blanc}}>
            Admis du <span style={{color: C.or}}>Premier Coup</span>
          </div>
        </div>
        {/* Encoche */}
        <div style={{position: 'absolute', top: 14, left: (LARGEUR_ECRAN - 120) / 2, width: 120, height: 22, borderRadius: 11, background: '#0A0F1C'}} />
        <Doigt f={f} />
      </div>
    </div>
  );
};

const Pastille: React.FC<{texte: string; f: number; debut: number; k: number}> = ({texte, f, debut, k}) => {
  const {fps} = useVideoConfig();
  const s = spring({frame: f - debut, fps, config: {damping: 11, stiffness: 180}});
  const sortie = interpolate(f, [T.valider - 4, T.valider + 6], [1, 0], clamp);
  const flotte = Math.sin((f - debut) / 16) * 6;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14 * k,
        background: C.sombre,
        border: `3px solid ${C.or}`,
        borderRadius: 50 * k,
        padding: `${16 * k}px ${30 * k}px ${16 * k}px ${22 * k}px`,
        fontFamily: TITRE,
        fontWeight: 800,
        fontSize: 42 * k,
        color: C.blanc,
        whiteSpace: 'nowrap',
        boxShadow: '0 14px 34px rgba(0,0,0,0.45)',
        opacity: Math.min(s, sortie),
        transform: `translateY(${flotte}px) scale(${s})`,
      }}
    >
      <div style={{width: 18 * k, height: 18 * k, borderRadius: '50%', background: C.or}} />
      {texte}
    </div>
  );
};

const BARRES = [
  {mat: 'Maths', val: 0.85, couleur: C.vert},
  {mat: 'Culture générale', val: 0.8, couleur: C.vert},
  {mat: 'Français', val: 0.6, couleur: C.rouge},
];

export const Demo: React.FC<{m: Mise}> = ({m}) => {
  const fl = useCurrentFrame();
  const f = fl + T.telephone;
  const {fps, width, height} = useVideoConfig();
  const k = m.k;

  const zoneHaut = m.haut;
  const zoneH = height - m.haut - m.bas - m.bande;
  const pw = (LARGEUR_ECRAN + 28) * k;
  const ph = (HAUTEUR_ECRAN + 28) * k;
  const pTop = zoneHaut + (zoneH - ph) / 2;
  const pLeft = (width - pw) / 2;

  const entree = spring({frame: f - T.telephone, fps, config: {damping: 15, stiffness: 120}});
  const recul = interpolate(f, [T.recul, T.recul + 12], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});

  // Cartes du résultat (au premier plan, en bas de la zone)
  const carteErr = spring({frame: f - T.erreurs, fps, config: {damping: 15, stiffness: 140}});
  const sortieErr = spring({frame: f - (T.reviser - 6), fps, config: {damping: 18, stiffness: 160}});
  const carteRev = spring({frame: f - T.reviser, fps, config: {damping: 15, stiffness: 140}});
  const barre = interpolate(f, [T.erreurs + 8, T.erreurs + 16], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const bonne = spring({frame: f - (T.erreurs + 12), fps, config: {damping: 13, stiffness: 180}});
  const expli = spring({frame: f - (T.erreurs + 20), fps, config: {damping: 15, stiffness: 160}});
  const clignote = 0.55 + 0.45 * Math.cos(((f - T.reviser - 20) / 18) * Math.PI);
  const etiquette = spring({frame: f - (T.reviser + 22), fps, config: {damping: 11, stiffness: 200}});
  const largeurCarte = Math.min(width - 2 * m.cote, 900 * k);
  const basCartes = m.bas + m.bande + 10 * k;

  const carte: React.CSSProperties = {
    position: 'absolute',
    left: (width - largeurCarte) / 2,
    width: largeurCarte,
    bottom: basCartes,
    background: C.sombre,
    border: `3px solid ${C.or}`,
    borderRadius: 40 * k,
    padding: `${36 * k}px ${40 * k}px`,
    boxShadow: '0 30px 70px rgba(0,0,0,0.6)',
  };

  return (
    <AbsoluteFill style={{opacity: 1 - recul}}>
      <div
        style={{
          position: 'absolute',
          left: pLeft,
          top: pTop,
          transform: `translateY(${interpolate(entree, [0, 1], [500, 0]) - recul * 250}px) scale(${interpolate(entree, [0, 1], [0.8, 1]) * (1 - 0.45 * recul)})`,
          opacity: entree,
        }}
      >
        <Telephone f={f} k={k} />
      </div>

      {/* Pastilles des matières autour du téléphone */}
      <div style={{position: 'absolute', right: width - pLeft - 70 * k, top: pTop + 230 * k}}>
        <Pastille texte="Français" f={f} debut={T.pastilles[0]} k={k} />
      </div>
      <div style={{position: 'absolute', left: pLeft + pw - 70 * k, top: pTop + 450 * k}}>
        <Pastille texte="Maths" f={f} debut={T.pastilles[1]} k={k} />
      </div>
      <div style={{position: 'absolute', right: width - pLeft - 150 * k, top: pTop + 670 * k}}>
        <Pastille texte="Culture générale" f={f} debut={T.pastilles[2]} k={k} />
      </div>

      {/* Carte : erreur expliquée */}
      {f >= T.erreurs && f < T.reviser + 12 ? (
        <div
          style={{
            ...carte,
            opacity: carteErr * (1 - sortieErr),
            transform: `translateX(${interpolate(carteErr, [0, 1], [900, 0]) - sortieErr * 900}px)`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 20 * k, marginBottom: 18 * k}}>
            <div style={{width: 60 * k, height: 60 * k, borderRadius: '50%', background: C.rouge, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <Croix taille={40 * k} couleur={C.blanc} />
            </div>
            <div style={{position: 'relative', fontFamily: TEXTE, fontWeight: 700, fontSize: 52 * k, color: C.rouge}}>
              chevals
              <div style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 7 * k, borderRadius: 4, background: C.rouge, transformOrigin: 'left', transform: `scaleX(${barre})`}} />
            </div>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 20 * k, opacity: bonne, transform: `translateX(${interpolate(bonne, [0, 1], [40, 0])}px)`}}>
            <div style={{width: 60 * k, height: 60 * k, borderRadius: '50%', background: C.vert, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <Coche taille={42 * k} couleur={C.blanc} />
            </div>
            <div style={{fontFamily: TEXTE, fontWeight: 700, fontSize: 52 * k, color: '#3BC97A'}}>chevaux</div>
          </div>
          <div
            style={{
              marginTop: 24 * k,
              paddingTop: 20 * k,
              borderTop: '2px solid rgba(255,255,255,0.14)',
              fontFamily: TEXTE,
              fontWeight: 500,
              fontSize: 38 * k,
              lineHeight: 1.3,
              color: C.blanc,
              opacity: expli,
            }}
          >
            Les noms en <b style={{color: C.or}}>-al</b> font leur pluriel en <b style={{color: C.or}}>-aux</b>.
          </div>
        </div>
      ) : null}

      {/* Carte : quoi réviser */}
      {f >= T.reviser ? (
        <div
          style={{
            ...carte,
            opacity: carteRev,
            transform: `translateY(${interpolate(carteRev, [0, 1], [400, 0])}px)`,
          }}
        >
          {BARRES.map((b, j) => {
            const remp = interpolate(f, [T.reviser + 4 + j * 4, T.reviser + 22 + j * 4], [0, b.val], {...clamp, easing: Easing.out(Easing.cubic)});
            const faible = j === BARRES.length - 1;
            return (
              <div key={b.mat} style={{marginBottom: j < BARRES.length - 1 ? 22 * k : 0}}>
                <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: TEXTE, fontWeight: 700, fontSize: 36 * k, color: C.blanc, marginBottom: 10 * k}}>
                  <span>{b.mat}</span>
                  <span style={{color: faible ? C.rouge : 'rgba(255,255,255,0.8)'}}>{Math.round(remp * 20)}/20</span>
                </div>
                <div style={{height: 26 * k, borderRadius: 13 * k, background: 'rgba(255,255,255,0.12)'}}>
                  <div
                    style={{
                      width: `${remp * 100}%`,
                      height: '100%',
                      borderRadius: 13 * k,
                      background: b.couleur,
                      opacity: faible && f > T.reviser + 20 ? clignote : 1,
                      boxShadow: faible ? `0 0 ${20 * clignote}px rgba(214,69,69,0.8)` : 'none',
                    }}
                  />
                </div>
              </div>
            );
          })}
          <div style={{display: 'flex', justifyContent: 'center', marginTop: 26 * k}}>
            <div
              style={{
                background: C.or,
                color: C.sombre,
                fontFamily: TITRE,
                fontWeight: 800,
                fontSize: 40 * k,
                padding: `${12 * k}px ${30 * k}px`,
                borderRadius: 40 * k,
                transform: `scale(${etiquette})`,
                boxShadow: '0 10px 30px rgba(227,178,79,0.4)',
              }}
            >
              À réviser&nbsp;: la dictée
            </div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ================= Scène 5 : avertissement ================= */
export const Avertissement: React.FC<{m: Mise}> = ({m}) => {
  const fl = useCurrentFrame();
  const f = fl + T.recul;
  const {fps} = useVideoConfig();
  const k = m.k;
  const mots = ['Ne', 'découvre', 'pas', 'ton', 'niveau', 'le', 'jour', 'du', 'concours.'];
  const sautes = [2, 4]; // retour à la ligne après ces mots
  const sortie = interpolate(f, [T.fin - 8, T.fin], [1, 0], clamp);
  return (
    <Zone m={m} style={{opacity: sortie, transform: `scale(${interpolate(sortie, [0, 1], [0.94, 1])})`}}>
      <div style={{fontFamily: TITRE, fontWeight: 800, fontSize: 104 * k, lineHeight: 1.12, color: C.blanc, textAlign: 'center'}}>
        {mots.map((mot, j) => {
          const d = T.mots5[j] - 1;
          const s = spring({frame: f - d, fps, config: {damping: 13, stiffness: 170}});
          const or = j >= 6;
          return (
            <React.Fragment key={j}>
              <span
                style={{
                  display: 'inline-block',
                  color: or ? C.or : C.blanc,
                  opacity: interpolate(f - d, [0, 4], [0, 1], clamp),
                  transform: `translateY(${interpolate(s, [0, 1], [50, 0])}px) scale(${or ? interpolate(s, [0, 1], [1.4, 1]) : 1})`,
                  textShadow: or ? '0 0 36px rgba(227,178,79,0.4)' : 'none',
                }}
              >
                {mot}
              </span>
              {sautes.includes(j) ? <br /> : j < mots.length - 1 ? ' ' : null}
            </React.Fragment>
          );
        })}
      </div>
    </Zone>
  );
};

/* ================= Scène 6 : écran final ================= */
export const Fin: React.FC<{m: Mise}> = ({m}) => {
  const fl = useCurrentFrame();
  const f = fl + T.fin;
  const {fps, height} = useVideoConfig();
  const k = m.k;
  const logo = spring({frame: f - T.fin, fps, config: {damping: 15, stiffness: 140}});
  const bouton = spring({frame: f - (T.fin + 3), fps, config: {damping: 10, stiffness: 150}});
  const url = spring({frame: f - (T.fin + 14), fps, config: {damping: 15, stiffness: 140}});
  const fleche = spring({frame: f - (T.lien - 4), fps, config: {damping: 10, stiffness: 180}});
  const pulse = 1 + 0.04 * Math.sin(((f - T.fin) / 18) * Math.PI * 2);
  const reflet = ((f - T.fin - 10) % 40) / 40;
  const disponible = height - m.haut - m.bas - m.bande;
  const gratuit = spring({frame: f - (T.gratuit - 1), fps, config: {damping: 8, stiffness: 220}});
  const gratuitScale = f < T.gratuit - 1 ? 1 : 1 + 0.18 * Math.sin(Math.min(1, gratuit) * Math.PI);
  const saut = Math.abs(Math.sin(((f - T.lien) / 16) * Math.PI)) * 26 * k;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          top: m.haut + 10 * k,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 18 * k,
          opacity: logo,
          transform: `translateY(${interpolate(logo, [0, 1], [-40, 0])}px)`,
        }}
      >
        <Toque taille={70 * k} />
        <div style={{fontFamily: TITRE, fontWeight: 800, fontSize: 54 * k, color: C.blanc, letterSpacing: -0.5}}>
          Admis du <span style={{color: C.or}}>Premier Coup</span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: m.haut + 100 * k,
          height: disponible - 100 * k,
          left: m.cote,
          right: m.cote,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 56 * k,
        }}
      >
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: C.or,
            borderRadius: 80 * k,
            padding: `${52 * k}px ${64 * k}px`,
            textAlign: 'center',
            fontFamily: TITRE,
            fontWeight: 800,
            fontSize: 58 * k,
            lineHeight: 1.1,
            whiteSpace: 'nowrap',
            color: C.sombre,
            transform: `scale(${bouton * pulse})`,
            boxShadow: `0 20px 50px rgba(0,0,0,0.35), 0 0 ${40 + 30 * Math.sin(((f - T.fin) / 18) * Math.PI * 2)}px rgba(227,178,79,0.55)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 120 * k,
              left: `${-30 + reflet * 160}%`,
              background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0) 100%)',
              transform: 'skewX(-20deg)',
              opacity: f > T.fin + 10 ? 1 : 0,
            }}
          />
          <span style={{position: 'relative'}}>
            Ton premier examen
            <br />
            <span style={{fontSize: 100 * k, display: 'inline-block', transform: `scale(${gratuitScale})`}}>est GRATUIT</span>
          </span>
        </div>
        <div
          style={{
            fontFamily: TEXTE,
            fontWeight: 700,
            fontSize: 50 * k,
            color: C.blanc,
            opacity: url,
            transform: `translateY(${interpolate(url, [0, 1], [40, 0])}px)`,
            borderBottom: `4px solid ${C.or}`,
            paddingBottom: 8 * k,
          }}
        >
          admis-premier-coup.vercel.app
        </div>
        {/* Flèche animée vers le bas */}
        <div style={{opacity: fleche, transform: `translateY(${saut}px) scale(${fleche})`}}>
          <svg width={140 * k} height={140 * k} viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" fill="none" stroke={C.or} strokeWidth="6" />
            <path d="M50 26 V70 M32 54 L50 72 L68 54" fill="none" stroke={C.or} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
