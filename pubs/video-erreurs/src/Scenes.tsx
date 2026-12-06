import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Mise, T, TEXTE, TITRE} from './theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const secousse = (f: number, debut: number, force: number) => {
  if (f < debut) return {x: 0, y: 0};
  const t = f - debut;
  const amort = Math.exp(-t / 4);
  return {x: Math.sin(t * 2.6) * force * amort, y: Math.cos(t * 3.1) * force * 0.6 * amort};
};

// Zone sûre au-dessus des sous-titres ; le contenu est posé en bas (tiers inférieur)
const Zone: React.FC<{m: Mise; children: React.ReactNode; gap?: number; justify?: React.CSSProperties['justifyContent']; style?: React.CSSProperties}> = ({
  m,
  children,
  gap = 0,
  justify = 'flex-end',
  style,
}) => (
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
      justifyContent: justify,
      gap,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

/* ---------------- Clip vidéo plein écran ---------------- */
// Coupe nette + petit zoom d'entrée, puis très lent zoom continu
export const Clip: React.FC<{src: string; zoomDe?: number; zoomA?: number}> = ({src, zoomDe = 1.0, zoomA = 1.05}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const punch = spring({frame: f, fps, config: {damping: 20, stiffness: 160}});
  const lent = interpolate(f, [0, durationInFrames], [zoomDe, zoomA], clamp);
  const echelle = lent * interpolate(punch, [0, 1], [1.08, 1]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.sombre}}>
      <OffthreadVideo
        src={staticFile('clips/' + src)}
        muted
        style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${echelle})`}}
      />
      {/* Assombrissement du bas pour la lisibilité du texte */}
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(6,24,58,0) 35%, rgba(6,24,58,0.55) 60%, rgba(6,24,58,0.9) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- 1. Accroche ---------------- */
export const Accroche: React.FC<{m: Mise}> = ({m}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = m.k;
  const l1 = spring({frame: f - T.echouer, fps, config: {damping: 15, stiffness: 160}});
  const l2 = spring({frame: f - T.cafop, fps, config: {damping: 15, stiffness: 160}});
  const trois = spring({frame: f - T.trois, fps, config: {damping: 11, stiffness: 170}});
  const err = spring({frame: f - T.erreurs, fps, config: {damping: 13, stiffness: 180}});
  const sec = secousse(f, T.trois + 6, 18);
  const sortie = interpolate(f, [T.e1 - 5, T.e1], [1, 0], clamp);
  return (
    <Zone m={m} gap={0} style={{opacity: sortie, transform: `translate(${sec.x}px, ${sec.y}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26 * k}}>
        <div
          style={{
            fontFamily: TITRE,
            fontWeight: 800,
            fontSize: 330 * k,
            lineHeight: 0.9,
            color: C.or,
            transform: `scale(${interpolate(trois, [0, 1], [3, 1])})`,
            opacity: interpolate(f - T.trois, [0, 4], [0, 1], clamp),
            textShadow: '0 10px 40px rgba(0,0,0,0.5), 0 0 60px rgba(227,178,79,0.45)',
          }}
        >
          3
        </div>
        <div
          style={{
            fontFamily: TITRE,
            fontWeight: 800,
            fontSize: 124 * k,
            lineHeight: 1,
            color: C.blanc,
            letterSpacing: 2,
            opacity: err,
            transform: `translateX(${interpolate(err, [0, 1], [120, 0])}px)`,
            textShadow: '0 8px 30px rgba(0,0,0,0.5)',
          }}
        >
          ERREURS
        </div>
      </div>
      <div
        style={{
          marginTop: 14 * k,
          fontFamily: TITRE,
          fontWeight: 800,
          fontSize: 70 * k,
          lineHeight: 1.15,
          color: C.blanc,
          textAlign: 'center',
          textShadow: '0 6px 24px rgba(0,0,0,0.6)',
        }}
      >
        <span style={{display: 'inline-block', opacity: l1, transform: `translateY(${interpolate(l1, [0, 1], [40, 0])}px)`}}>qui font échouer</span>{' '}
        <span style={{display: 'inline-block', opacity: l2, transform: `translateY(${interpolate(l2, [0, 1], [40, 0])}px)`, color: C.or}}>
          au CAFOP
        </span>
      </div>
    </Zone>
  );
};

/* ---------------- Petites animations ---------------- */
// Balance : à l'équilibre, puis penche vers le côté "coef 4"
const Balance: React.FC<{f: number; k: number}> = ({f, k}) => {
  const {fps} = useVideoConfig();
  const p = spring({frame: f - T.e1_coef, fps, config: {damping: 7, stiffness: 90}});
  const angle = f < T.e1_coef ? Math.sin(f / 10) * 2 : 16 * p;
  const rad = (angle * Math.PI) / 180;
  const L = 62;
  const cx = 80;
  const cy = 42;
  const bout = (s: number) => ({x: cx + s * L * Math.cos(rad), y: cy + s * L * Math.sin(rad)});
  const g = bout(-1);
  const d = bout(1);
  const plateau = (x: number, y: number, txt: string) => (
    <g>
      <line x1={x} y1={y} x2={x - 22} y2={y + 46} stroke={C.or} strokeWidth={3} />
      <line x1={x} y1={y} x2={x + 22} y2={y + 46} stroke={C.or} strokeWidth={3} />
      <path d={`M${x - 30} ${y + 46} Q${x} ${y + 70} ${x + 30} ${y + 46} Z`} fill={C.or} />
      <text x={x} y={y + 40} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={20} fill={C.blanc}>
        {txt}
      </text>
    </g>
  );
  return (
    <svg width={190 * k} height={190 * k} viewBox="0 0 160 160">
      <path d="M80 42 V140 M52 140 H108" stroke={C.or} strokeWidth={7} strokeLinecap="round" />
      <line x1={g.x} y1={g.y} x2={d.x} y2={d.y} stroke={C.or} strokeWidth={7} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={8} fill={C.or} />
      {plateau(g.x, g.y, '×1')}
      {plateau(d.x, d.y, '×4')}
    </svg>
  );
};

// Chronomètre en or qui tourne vite (encore plus vite sur "le temps file")
const Chrono: React.FC<{f: number; k: number}> = ({f, k}) => {
  const base = Math.max(0, f - T.e2);
  const rapide = Math.max(0, f - T.horloge);
  const angle = base * 18 + rapide * 22;
  return (
    <svg width={180 * k} height={180 * k} viewBox="0 0 120 120">
      <rect x="52" y="4" width="16" height="12" rx="3" fill={C.or} />
      <line x1="90" y1="22" x2="98" y2="14" stroke={C.or} strokeWidth="6" strokeLinecap="round" />
      <circle cx="60" cy="66" r="44" fill="rgba(6,24,58,0.6)" stroke={C.or} strokeWidth="7" />
      {new Array(12).fill(0).map((_, j) => {
        const a = (j / 12) * Math.PI * 2;
        return <line key={j} x1={60 + Math.sin(a) * 34} y1={66 - Math.cos(a) * 34} x2={60 + Math.sin(a) * 39} y2={66 - Math.cos(a) * 39} stroke={C.or} strokeWidth={j % 3 === 0 ? 4 : 2} />;
      })}
      <line x1="60" y1="66" x2="60" y2="32" stroke={C.blanc} strokeWidth="5" strokeLinecap="round" transform={`rotate(${angle} 60 66)`} />
      <circle cx="60" cy="66" r="6" fill={C.or} />
    </svg>
  );
};

// Suite logique : ● ▲ ■ ● ▲ puis ? qui devient ■
const Forme: React.FC<{type: number; taille: number; couleur: string}> = ({type, taille, couleur}) => (
  <svg width={taille} height={taille} viewBox="0 0 40 40">
    {type === 0 ? <circle cx="20" cy="20" r="16" fill={couleur} /> : null}
    {type === 1 ? <path d="M20 4 L37 35 H3 Z" fill={couleur} /> : null}
    {type === 2 ? <rect x="5" y="5" width="30" height="30" rx="4" fill={couleur} /> : null}
  </svg>
);

const Suite: React.FC<{f: number; k: number}> = ({f, k}) => {
  const {fps} = useVideoConfig();
  const types = [0, 1, 2, 0, 1, 2];
  const taille = 74 * k;
  const reponse = spring({frame: f - (T.e3_suite + 26), fps, config: {damping: 9, stiffness: 200}});
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18 * k, marginTop: 26 * k}}>
      {types.map((t, j) => {
        const s = spring({frame: f - (T.e3_suite + j * 4), fps, config: {damping: 11, stiffness: 220}});
        const derniere = j === types.length - 1;
        return (
          <div key={j} style={{position: 'relative', width: taille, height: taille, transform: `scale(${s})`}}>
            {derniere ? (
              <>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 14 * k,
                    border: `4px dashed ${C.or}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: TITRE,
                    fontWeight: 800,
                    fontSize: 50 * k,
                    color: C.or,
                    opacity: 1 - reponse,
                  }}
                >
                  ?
                </div>
                <div style={{position: 'absolute', inset: 0, transform: `scale(${reponse})`, filter: 'drop-shadow(0 0 14px rgba(227,178,79,0.9))'}}>
                  <Forme type={t} taille={taille} couleur={C.or} />
                </div>
              </>
            ) : (
              <Forme type={t} taille={taille} couleur={C.blanc} />
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- 2 à 4. Cartes "ERREUR N°x" ---------------- */
export const CarteErreur: React.FC<{m: Mise; n: number; debut: number; debutTexte: number; texte: React.ReactNode; fin: number; icone: 'balance' | 'chrono' | 'suite'}> = ({
  m,
  n,
  debut,
  debutTexte,
  texte,
  fin,
  icone,
}) => {
  const fl = useCurrentFrame();
  const f = fl + debut;
  const {fps} = useVideoConfig();
  const k = m.k;
  const carte = spring({frame: f - debut, fps, config: {damping: 15, stiffness: 170}});
  const badge = spring({frame: f - debut - 2, fps, config: {damping: 9, stiffness: 240}});
  const t = spring({frame: f - debutTexte, fps, config: {damping: 15, stiffness: 160}});
  const ic = spring({frame: f - (icone === 'balance' ? T.e1_meme : debut + 8), fps, config: {damping: 12, stiffness: 180}});
  const sortie = interpolate(f, [fin - 5, fin], [1, 0], clamp);
  return (
    <Zone m={m} gap={22 * k} style={{opacity: sortie}}>
      {/* Badge + petite animation : arrivent sur "Erreur numéro..." */}
      <div style={{width: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', opacity: carte}}>
        <div
          style={{
            background: C.rouge,
            color: C.blanc,
            fontFamily: TITRE,
            fontWeight: 800,
            fontSize: 58 * k,
            letterSpacing: 1,
            padding: `${14 * k}px ${34 * k}px`,
            borderRadius: 50 * k,
            transform: `scale(${badge}) rotate(-2deg)`,
            transformOrigin: 'left bottom',
            boxShadow: '0 12px 34px rgba(0,0,0,0.45)',
          }}
        >
          ERREUR N°{n}
        </div>
        {icone !== 'suite' ? (
          <div
            style={{
              transform: `scale(${ic})`,
              opacity: Math.min(1, ic),
              background: 'rgba(6,24,58,0.85)',
              border: `3px solid ${C.or}`,
              borderRadius: '50%',
              padding: 14 * k,
              display: 'flex',
              boxShadow: '0 12px 34px rgba(0,0,0,0.45)',
            }}
          >
            {icone === 'balance' ? <Balance f={f} k={k} /> : <Chrono f={f} k={k} />}
          </div>
        ) : null}
      </div>
      {/* Carte : arrive quand la voix dit l'erreur */}
      <div
        style={{
          width: '100%',
          background: 'rgba(6,24,58,0.9)',
          border: `3px solid ${C.or}`,
          borderRadius: 40 * k,
          padding: `${34 * k}px ${40 * k}px ${38 * k}px`,
          boxShadow: '0 30px 70px rgba(0,0,0,0.55)',
          opacity: t,
          transform: `translateY(${interpolate(t, [0, 1], [120, 0])}px) scale(${interpolate(t, [0, 1], [0.94, 1])})`,
        }}
      >
        <div style={{fontFamily: TITRE, fontWeight: 800, fontSize: 80 * k, lineHeight: 1.1, color: C.blanc}}>{texte}</div>
        {icone === 'suite' ? <Suite f={f} k={k} /> : null}
      </div>
    </Zone>
  );
};

/* ---------------- 5. Carte de résultat (motion design) ---------------- */
const Coche: React.FC<{taille: number; couleur: string}> = ({taille, couleur}) => (
  <svg width={taille} height={taille} viewBox="0 0 24 24">
    <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke={couleur} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Resultat: React.FC<{m: Mise}> = ({m}) => {
  const fl = useCurrentFrame();
  const f = fl + T.carte;
  const {fps} = useVideoConfig();
  const k = m.k;
  const carte = spring({frame: f - T.carte, fps, config: {damping: 14, stiffness: 140}});
  const remplissage = interpolate(f, [T.carte + 6, T.gratuit - 2], [0, 0.75], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const note = Math.round((remplissage / 0.75) * 15);
  const badge = spring({frame: f - (T.gratuit - 4), fps, config: {damping: 10, stiffness: 200}});
  const tampon = spring({frame: f - T.gratuit, fps, config: {damping: 9, stiffness: 200}});
  const t2 = spring({frame: f - (T.corrige - 1), fps, config: {damping: 15, stiffness: 140}});
  const sortie = interpolate(f, [T.fin - 6, T.fin], [1, 0], clamp);
  const d = 330 * k;
  const ep = 28 * k;
  const r = (d - ep) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <Zone m={m} justify="center" gap={56 * k} style={{opacity: sortie, transform: `scale(${interpolate(sortie, [0, 1], [0.94, 1])})`}}>
      <div
        style={{
          position: 'relative',
          width: 660 * k,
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
          transform: `translateY(${interpolate(carte, [0, 1], [160, 0])}px) scale(${interpolate(carte, [0, 1], [0.8, 1])})`,
        }}
      >
        <div style={{position: 'relative', width: d, height: d}}>
          <svg width={d} height={d} style={{position: 'absolute', inset: 0, transform: 'rotate(-90deg)'}}>
            <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth={ep} />
            <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke={C.or} strokeWidth={ep} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - remplissage)} />
          </svg>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'baseline', justifyContent: 'center', paddingTop: d * 0.32, fontFamily: TITRE, fontWeight: 800, color: C.blanc}}>
            <span style={{fontSize: 112 * k, lineHeight: 1}}>{note}</span>
            <span style={{fontSize: 54 * k, color: 'rgba(255,255,255,0.7)', marginLeft: 4}}>/20</span>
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
            fontSize: 52 * k,
            padding: `${14 * k}px ${38 * k}px ${14 * k}px ${26 * k}px`,
            borderRadius: 60 * k,
            transform: `scale(${badge})`,
            boxShadow: '0 8px 30px rgba(23,128,74,0.5)',
          }}
        >
          <Coche taille={54 * k} couleur={C.blanc} />
          Admissible
        </div>
        {/* Tampon "GRATUIT" sur "gratuit" */}
        <div
          style={{
            position: 'absolute',
            top: -34 * k,
            right: -40 * k,
            background: C.or,
            color: C.sombre,
            fontFamily: TITRE,
            fontWeight: 800,
            fontSize: 46 * k,
            padding: `${12 * k}px ${26 * k}px`,
            borderRadius: 18 * k,
            transform: `rotate(12deg) scale(${interpolate(tampon, [0, 1], [2.2, 1])})`,
            opacity: interpolate(f - T.gratuit, [0, 3], [0, 1], clamp),
            boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
          }}
        >
          GRATUIT
        </div>
      </div>
      <div
        style={{
          fontFamily: TEXTE,
          fontWeight: 600,
          fontSize: 56 * k,
          color: C.or,
          textAlign: 'center',
          opacity: t2,
          transform: `translateY(${interpolate(t2, [0, 1], [40, 0])}px)`,
        }}
      >
        Corrigé en quelques secondes.
      </div>
    </Zone>
  );
};

/* ---------------- 6. Écran final ---------------- */
const Toque: React.FC<{taille: number}> = ({taille}) => (
  <svg width={taille} height={taille} viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="30" fill={C.or} />
    <path d="M12 28 L32 19 L52 28 L32 37 Z" fill={C.sombre} />
    <path d="M20 32 v9 c0 3 6 6 12 6 s12-3 12-6 v-9 l-12 5.5 Z" fill={C.sombre} />
  </svg>
);

export const Fin: React.FC<{m: Mise}> = ({m}) => {
  const fl = useCurrentFrame();
  const f = fl + T.fin;
  const {fps, height} = useVideoConfig();
  const k = m.k;
  const logo = spring({frame: f - T.fin, fps, config: {damping: 15, stiffness: 140}});
  const bouton = spring({frame: f - (T.fin + 2), fps, config: {damping: 10, stiffness: 150}});
  const url = spring({frame: f - (T.lien - 1), fps, config: {damping: 15, stiffness: 140}});
  const fleche = spring({frame: f - (T.dessous - 2), fps, config: {damping: 10, stiffness: 180}});
  const pulse = 1 + 0.04 * Math.sin(((f - T.fin) / 18) * Math.PI * 2);
  const reflet = ((f - T.fin - 10) % 40) / 40;
  const disponible = height - m.haut - m.bas - m.bande;
  const saut = Math.abs(Math.sin(((f - T.dessous) / 16) * Math.PI)) * 26 * k;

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
