import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Mise, T, TEXTE, TITRE} from './theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Secousse amortie qui démarre à l'image "debut"
const secousse = (f: number, debut: number, force: number) => {
  if (f < debut) return {x: 0, y: 0};
  const t = f - debut;
  const amort = Math.exp(-t / 4);
  return {x: Math.sin(t * 2.6) * force * amort, y: Math.cos(t * 3.1) * force * 0.6 * amort};
};

// Zone sûre : conteneur centré entre les marges
const Zone: React.FC<{m: Mise; children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({m, children, gap = 0, style}) => (
  <AbsoluteFill
    style={{
      top: m.haut,
      bottom: m.bas,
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

/* ---------------- 0 à 2 s : ACCROCHE ---------------- */
export const Accroche: React.FC<{m: Mise}> = ({m}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = m.k;
  const entree = (debut: number) => {
    const s = spring({frame: f - debut, fps, config: {damping: 13, stiffness: 180, mass: 0.8}});
    return {
      scale: interpolate(s, [0, 1], [2.4, 1]),
      opacity: interpolate(f - debut, [0, 5], [0, 1], clamp),
    };
  };
  const l1 = entree(0);
  const l2 = entree(T.accroche2);
  const s1 = secousse(f, 7, 16);
  const s2 = secousse(f, T.accroche2 + 7, 22);
  const sortie = interpolate(f, [52, 60], [1, 0], clamp);
  const sortieScale = interpolate(f, [52, 60], [1, 0.9], clamp);
  return (
    <Zone m={m} gap={70 * k} style={{opacity: sortie, transform: `scale(${sortieScale}) translate(${s2.x}px, ${s2.y}px)`}}>
      <div
        style={{
          fontFamily: TITRE,
          fontWeight: 800,
          fontSize: 92 * k,
          lineHeight: 1.12,
          color: C.blanc,
          textAlign: 'center',
          transform: `translate(${s1.x}px, ${s1.y}px) scale(${l1.scale})`,
          opacity: l1.opacity,
          textShadow: '0 8px 30px rgba(0,0,0,0.35)',
        }}
      >
        Question du
        <br />
        concours <span style={{color: C.or}}>CAFOP</span>
      </div>
      <div
        style={{
          fontFamily: TITRE,
          fontWeight: 800,
          fontSize: 124 * k,
          lineHeight: 1.08,
          color: C.or,
          textAlign: 'center',
          transform: `scale(${l2.scale})`,
          opacity: l2.opacity,
          textShadow: `0 0 40px rgba(227,178,79,0.35)`,
        }}
      >
        Tu as
        <br />5 secondes.
      </div>
    </Zone>
  );
};

/* ---------------- Icônes ---------------- */
const Coche: React.FC<{taille: number; couleur: string}> = ({taille, couleur}) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24">
    <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke={couleur} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Etoile: React.FC<{taille: number}> = ({taille}) => (
  <svg width={taille} height={taille} viewBox="0 0 20 20">
    <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" fill={C.or} />
  </svg>
);

// Petit éclat doré
const Eclat: React.FC<{f: number; k: number}> = ({f, k}) => {
  if (f < 0 || f > 30) return null;
  const t = Easing.out(Easing.cubic)(Math.min(1, f / 22));
  const op = interpolate(f, [0, 4, 18, 30], [0, 1, 1, 0], clamp);
  return (
    <>
      {new Array(14).fill(0).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        const d = (60 + 140 * t) * k * (i % 2 ? 0.8 : 1);
        const taille = (i % 2 ? 34 : 50) * k * (1 - 0.35 * t);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: Math.cos(a) * d * 2.5 - taille / 2,
              top: Math.sin(a) * d * 0.9 - taille / 2,
              opacity: op,
              transform: `rotate(${f * 6}deg)`,
              width: taille,
              height: taille,
            }}
          >
            <Etoile taille={taille} />
          </div>
        );
      })}
    </>
  );
};

/* ---------------- 2 à 12 s : QUIZ ---------------- */
const MOTS = ['Quelle', 'est', 'la', 'capitale', 'politique', 'de', 'la', 'Côte', 'd’Ivoire ?'];

const Reponse: React.FC<{m: Mise; lettre: string; texte: string; index: number; f: number}> = ({m, lettre, texte, index, f}) => {
  const {fps} = useVideoConfig();
  const k = m.k;
  const debut = T.reponses + index * 9;
  const s = spring({frame: f - debut, fps, config: {damping: 16, stiffness: 120}});
  const x = interpolate(s, [0, 1], [1100, 0]);

  // États de la révélation
  const estA = lettre === 'A';
  const estB = lettre === 'B';
  const rouge = estA ? interpolate(f, [T.piege, T.piege + 4, T.bonne + 14, T.bonne + 24], [0, 1, 1, 0], clamp) : 0;
  const vert = estB ? interpolate(f, [T.bonne, T.bonne + 5], [0, 1], clamp) : 0;
  const attenue = estB ? 1 : interpolate(f, [T.bonne + 14, T.bonne + 24], [1, 0.4], clamp);
  const sec = estA ? secousse(f, T.piege, 14) : {x: 0, y: 0};
  const popB = estB ? spring({frame: f - T.bonne, fps, config: {damping: 9, stiffness: 200}}) : 0;
  const scaleB = estB && f >= T.bonne ? 1 + 0.07 * Math.sin(Math.min(1, popB) * Math.PI) : 1;
  const badge = estA ? spring({frame: f - T.piege - 2, fps, config: {damping: 11, stiffness: 220}}) : 0;
  const badgeOp = estA ? interpolate(f, [T.piege + 2, T.piege + 5, T.bonne + 14, T.bonne + 24], [0, 1, 1, 0], clamp) : 0;

  const fondNeutre = 'rgba(255,255,255,0.08)';
  const fond = vert > 0 ? C.vert : rouge > 0 ? C.rouge : fondNeutre;
  const opFond = vert > 0 ? vert : rouge > 0 ? rouge : 1;
  const h = 128 * k;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: h,
        transform: `translate(${x + sec.x}px, ${sec.y}px) scale(${scaleB})`,
        opacity: attenue,
      }}
    >
      {/* fond neutre + fond coloré en fondu */}
      <div style={{position: 'absolute', inset: 0, borderRadius: h / 2, background: fondNeutre, border: `3px solid rgba(255,255,255,0.22)`}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: h / 2,
          background: fond,
          opacity: fond === fondNeutre ? 0 : opFond,
          border: `3px solid rgba(255,255,255,0.35)`,
          boxShadow: vert > 0 ? `0 0 ${50 * vert}px rgba(23,128,74,0.7)` : rouge > 0 ? `0 0 ${40 * rouge}px rgba(214,69,69,0.6)` : 'none',
        }}
      />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: `0 ${22 * k}px`, gap: 30 * k}}>
        <div
          style={{
            position: 'relative',
            width: 88 * k,
            height: 88 * k,
            flexShrink: 0,
            borderRadius: '50%',
            background: vert > 0.5 ? C.blanc : C.or,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: TITRE,
            fontWeight: 800,
            fontSize: 48 * k,
            color: C.sombre,
          }}
        >
          {vert > 0.5 ? <Coche taille={62 * k} couleur={C.vert} /> : lettre}
        </div>
        <div style={{fontFamily: TEXTE, fontWeight: 700, fontSize: 56 * k, color: C.blanc, letterSpacing: -0.5}}>{texte}</div>
      </div>
      {estB ? (
        <div style={{position: 'absolute', left: '50%', top: '50%'}}>
          <Eclat f={f - T.bonne} k={k} />
        </div>
      ) : null}
      {estA ? (
        <div
          style={{
            position: 'absolute',
            right: 34 * k,
            top: '50%',
            transform: `translateY(-50%) scale(${badge}) rotate(-4deg)`,
            opacity: badgeOp,
            background: C.blanc,
            color: C.rouge,
            fontFamily: TITRE,
            fontWeight: 800,
            fontSize: 46 * k,
            padding: `${12 * k}px ${30 * k}px`,
            borderRadius: 40 * k,
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
          }}
        >
          Piège&nbsp;!
        </div>
      ) : null}
    </div>
  );
};

const Decompte: React.FC<{m: Mise; f: number}> = ({m, f}) => {
  const {fps} = useVideoConfig();
  const k = m.k;
  const d = 330 * k;
  const ep = 24 * k;
  const r = (d - ep) / 2;
  const circ = 2 * Math.PI * r;
  const entree = spring({frame: f - (T.decompte - 10), fps, config: {damping: 14, stiffness: 140}});
  const sortie = interpolate(f, [T.fin_decompte, T.fin_decompte + 12], [1, 0], clamp);
  const reste = interpolate(f, [T.decompte, T.fin_decompte], [1, 0], clamp);
  const lf = f - T.decompte;
  const chiffre = Math.max(1, 5 - Math.floor(Math.max(0, lf) / 30));
  const local = Math.max(0, lf) % 30;
  const pop = spring({frame: local, fps, config: {damping: 10, stiffness: 220}});
  const scaleChiffre = f < T.decompte ? 0.6 : interpolate(pop, [0, 1], [1.45, 1]);
  const pulse = 1 + 0.03 * Math.exp(-local / 6);
  return (
    <div
      style={{
        position: 'relative',
        width: d,
        height: d,
        flexShrink: 0,
        transform: `scale(${entree * (0.6 + 0.4 * sortie) * pulse})`,
        opacity: Math.min(entree, sortie),
      }}
    >
      <div style={{position: 'absolute', inset: ep, borderRadius: '50%', background: 'rgba(6,24,58,0.65)', boxShadow: `0 0 60px rgba(227,178,79,0.25)`}} />
      <svg width={d} height={d} style={{position: 'absolute', inset: 0, transform: 'rotate(-90deg)'}}>
        <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={ep} />
        <circle
          cx={d / 2}
          cy={d / 2}
          r={r}
          fill="none"
          stroke={C.or}
          strokeWidth={ep}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - reste)}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: TITRE,
          fontWeight: 800,
          fontSize: 170 * k,
          color: C.or,
          transform: `scale(${scaleChiffre})`,
          opacity: f < T.decompte ? 0 : 1,
        }}
      >
        {chiffre}
      </div>
    </div>
  );
};

export const Quiz: React.FC<{m: Mise}> = ({m}) => {
  // Le cadre global est décalé : la séquence commence à T.question
  const fl = useCurrentFrame();
  const f = fl + T.question;
  const {fps} = useVideoConfig();
  const k = m.k;

  const carte = spring({frame: f - T.question, fps, config: {damping: 15, stiffness: 130}});
  const sortie = spring({frame: f - T.sortie_quiz, fps, config: {damping: 18, stiffness: 140}});

  // Surlignage doré sous "capitale politique"
  const surligne = interpolate(f, [T.question + 40, T.question + 52], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

  return (
    <Zone
      m={m}
      gap={48 * k}
      style={{
        transform: `translateY(${-260 * sortie}px)`,
        opacity: 1 - sortie,
      }}
    >
      <div
        style={{
          width: '100%',
          background: C.blanc,
          borderRadius: 48 * k,
          padding: `${50 * k}px ${48 * k}px`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
          transform: `translateY(${interpolate(carte, [0, 1], [120, 0])}px) scale(${interpolate(carte, [0, 1], [0.85, 1])})`,
          opacity: carte,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            fontFamily: TEXTE,
            fontWeight: 700,
            fontSize: 66 * k,
            lineHeight: 1.22,
            color: C.sombre,
            textAlign: 'center',
            letterSpacing: -0.8,
          }}
        >
          {MOTS.map((mot, i) => {
            const debut = T.question + 6 + i * 5;
            const s = spring({frame: f - debut, fps, config: {damping: 14, stiffness: 180}});
            const cle = i === 3 || i === 4;
            return (
              <React.Fragment key={i}>
                <span
                  style={{
                    display: 'inline-block',
                    position: 'relative',
                    opacity: interpolate(f - debut, [0, 4], [0, 1], clamp),
                    transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)`,
                    color: cle ? C.nuit : C.sombre,
                  }}
                >
                  {cle ? (
                    <span
                      style={{
                        position: 'absolute',
                        left: -4,
                        right: -4,
                        bottom: 6 * k,
                        height: 22 * k,
                        background: C.or,
                        opacity: 0.55,
                        borderRadius: 6,
                        transformOrigin: 'left',
                        transform: `scaleX(${surligne})`,
                        zIndex: 0,
                      }}
                    />
                  ) : null}
                  <span style={{position: 'relative'}}>{mot}</span>
                </span>
                {i < MOTS.length - 1 ? ' ' : null}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div style={{width: '100%', display: 'flex', flexDirection: 'column', gap: 26 * k, flexShrink: 0}}>
        <Reponse m={m} lettre="A" texte="Abidjan" index={0} f={f} />
        <Reponse m={m} lettre="B" texte="Yamoussoukro" index={1} f={f} />
        <Reponse m={m} lettre="C" texte="Bouaké" index={2} f={f} />
      </div>

      <Decompte m={m} f={f} />
    </Zone>
  );
};

/* ---------------- 12 à 15 s : MESSAGE ---------------- */
export const Message: React.FC<{m: Mise}> = ({m}) => {
  const fl = useCurrentFrame();
  const f = fl + T.message1;
  const {fps} = useVideoConfig();
  const k = m.k;
  const a1 = spring({frame: f - T.message1, fps, config: {damping: 14, stiffness: 140}});
  const a2 = spring({frame: f - T.message2, fps, config: {damping: 14, stiffness: 140}});
  const barre = interpolate(f, [T.message1 + 14, T.message1 + 24], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const sortie = interpolate(f, [T.resultat - 8, T.resultat], [1, 0], clamp);
  const texte: React.CSSProperties = {fontFamily: TITRE, fontWeight: 800, textAlign: 'center', lineHeight: 1.15};
  return (
    <Zone m={m} gap={90 * k} style={{opacity: sortie, transform: `scale(${interpolate(sortie, [0, 1], [0.94, 1])})`}}>
      <div
        style={{
          ...texte,
          fontSize: 88 * k,
          color: C.blanc,
          opacity: a1,
          transform: `translateY(${interpolate(a1, [0, 1], [80, 0])}px)`,
        }}
      >
        Beaucoup
        <br />
        répondent{' '}
        <span style={{position: 'relative', color: C.rouge, display: 'inline-block'}}>
          Abidjan
          <span
            style={{
              position: 'absolute',
              left: -6,
              right: -6,
              top: '52%',
              height: 10 * k,
              borderRadius: 6,
              background: C.rouge,
              transformOrigin: 'left',
              transform: `scaleX(${barre}) rotate(-3deg)`,
            }}
          />
        </span>
        .
      </div>
      <div
        style={{
          ...texte,
          fontSize: 88 * k,
          color: C.blanc,
          opacity: a2,
          transform: `translateY(${interpolate(a2, [0, 1], [80, 0])}px) scale(${interpolate(a2, [0, 1], [0.9, 1])})`,
        }}
      >
        Au concours,
        <br />
        <span style={{color: C.or}}>
          chaque point
          <br />
          compte.
        </span>
      </div>
    </Zone>
  );
};

/* ---------------- 15 à 18 s : RÉSULTAT ---------------- */
export const Resultat: React.FC<{m: Mise}> = ({m}) => {
  const fl = useCurrentFrame();
  const f = fl + T.resultat;
  const {fps} = useVideoConfig();
  const k = m.k;
  const carte = spring({frame: f - T.resultat, fps, config: {damping: 14, stiffness: 140}});
  const remplissage = interpolate(f, [T.resultat + 12, T.resultat + 45], [0, 0.75], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const note = Math.round((remplissage / 0.75) * 15);
  const badge = spring({frame: f - (T.resultat + 46), fps, config: {damping: 10, stiffness: 200}});
  const t1 = spring({frame: f - (T.resultat + 22), fps, config: {damping: 15, stiffness: 140}});
  const t2 = spring({frame: f - (T.resultat + 34), fps, config: {damping: 15, stiffness: 140}});
  const sortie = interpolate(f, [T.fin - 8, T.fin], [1, 0], clamp);

  const d = 300 * k;
  const ep = 26 * k;
  const r = (d - ep) / 2;
  const circ = 2 * Math.PI * r;

  return (
    <Zone m={m} gap={60 * k} style={{opacity: sortie, transform: `scale(${interpolate(sortie, [0, 1], [0.94, 1])})`}}>
      <div
        style={{
          width: 640 * k,
          padding: `${50 * k}px ${40 * k}px ${46 * k}px`,
          borderRadius: 48 * k,
          background: C.sombre,
          border: `3px solid ${C.or}`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.4), 0 0 50px rgba(227,178,79,0.18)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 36 * k,
          opacity: carte,
          transform: `translateY(${interpolate(carte, [0, 1], [140, 0])}px) scale(${interpolate(carte, [0, 1], [0.8, 1])})`,
        }}
      >
        <div style={{position: 'relative', width: d, height: d}}>
          <svg width={d} height={d} style={{position: 'absolute', inset: 0, transform: 'rotate(-90deg)'}}>
            <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth={ep} />
            <circle
              cx={d / 2}
              cy={d / 2}
              r={r}
              fill="none"
              stroke={C.or}
              strokeWidth={ep}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - remplissage)}
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'center',
              paddingTop: d * 0.33,
              fontFamily: TITRE,
              fontWeight: 800,
              color: C.blanc,
            }}
          >
            <span style={{fontSize: 104 * k, lineHeight: 1}}>{note}</span>
            <span style={{fontSize: 50 * k, color: 'rgba(255,255,255,0.7)', marginLeft: 4}}>/20</span>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14 * k,
            background: C.vert,
            color: C.blanc,
            fontFamily: TEXTE,
            fontWeight: 700,
            fontSize: 50 * k,
            padding: `${14 * k}px ${38 * k}px ${14 * k}px ${26 * k}px`,
            borderRadius: 60 * k,
            transform: `scale(${badge})`,
            boxShadow: '0 8px 30px rgba(23,128,74,0.5)',
          }}
        >
          <Coche taille={52 * k} couleur={C.blanc} />
          Admissible
        </div>
      </div>
      <div style={{textAlign: 'center'}}>
        <div
          style={{
            fontFamily: TITRE,
            fontWeight: 800,
            fontSize: 68 * k,
            lineHeight: 1.15,
            color: C.blanc,
            opacity: t1,
            transform: `translateY(${interpolate(t1, [0, 1], [50, 0])}px)`,
          }}
        >
          Fais un examen blanc
          <br />
          complet.
        </div>
        <div
          style={{
            marginTop: 26 * k,
            fontFamily: TEXTE,
            fontWeight: 600,
            fontSize: 52 * k,
            lineHeight: 1.25,
            color: C.or,
            opacity: t2,
            transform: `translateY(${interpolate(t2, [0, 1], [50, 0])}px)`,
          }}
        >
          Corrigé en quelques secondes.
        </div>
      </div>
    </Zone>
  );
};

/* ---------------- 18 à 20 s : FIN ---------------- */
export const Fin: React.FC<{m: Mise}> = ({m}) => {
  const fl = useCurrentFrame();
  const f = fl + T.fin;
  const {fps, height} = useVideoConfig();
  const k = m.k;
  const logo = spring({frame: f - T.fin, fps, config: {damping: 15, stiffness: 140}});
  const bouton = spring({frame: f - (T.fin + 6), fps, config: {damping: 10, stiffness: 150}});
  const url = spring({frame: f - (T.fin + 16), fps, config: {damping: 15, stiffness: 140}});
  const pulse = 1 + 0.04 * Math.sin(((f - T.fin) / 18) * Math.PI * 2);
  const reflet = ((f - T.fin - 10) % 40) / 40; // reflet qui traverse le bouton
  const disponible = height - m.haut - m.bas;

  return (
    <AbsoluteFill>
      {/* Logo en haut de la zone sûre */}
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
        <svg width={70 * k} height={70 * k} viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="30" fill={C.or} />
          <path d="M12 28 L32 19 L52 28 L32 37 Z" fill={C.sombre} />
          <path d="M20 32 v9 c0 3 6 6 12 6 s12-3 12-6 v-9 l-12 5.5 Z" fill={C.sombre} />
        </svg>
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
          gap: 70 * k,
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
            <span style={{fontSize: 100 * k}}>est GRATUIT</span>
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
      </div>
    </AbsoluteFill>
  );
};
