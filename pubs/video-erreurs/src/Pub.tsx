import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fond} from './Fond';
import {chargerPolices} from './fonts';
import {Accroche, CarteErreur, Clip, Fin, Resultat} from './Scenes';
import {SousTitres} from './SousTitres';
import {C, DUREE, Format, Mise, miseEnPage, T, TITRE} from './theme';

chargerPolices();

const SFX = 0.32;
// Voix : -19,5 LUFS ; musique brute : -18,3 LUFS -> gain de -25,2 dB pour être 24 dB sous la voix
const MUSIQUE = 0.055;

const Son: React.FC<{a: number; src: string; v: number}> = ({a, src, v}) => (
  <Sequence from={Math.round(a)} layout="none">
    <Audio src={staticFile('sons/' + src)} volume={v * SFX} />
  </Sequence>
);

// Petit logo discret en haut à gauche pendant les clips
const Marque: React.FC<{m: Mise}> = ({m}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 8, fps, config: {damping: 15, stiffness: 140}});
  const k = m.k;
  return (
    <div
      style={{
        position: 'absolute',
        top: m.haut + 6,
        left: m.cote - 20,
        display: 'flex',
        alignItems: 'center',
        gap: 10 * k,
        background: 'rgba(6,24,58,0.78)',
        border: `2px solid rgba(227,178,79,0.7)`,
        borderRadius: 40 * k,
        padding: `${8 * k}px ${20 * k}px ${8 * k}px ${10 * k}px`,
        fontFamily: TITRE,
        fontWeight: 800,
        fontSize: 30 * k,
        color: C.blanc,
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [-20, 0])}px)`,
      }}
    >
      <svg width={40 * k} height={40 * k} viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="30" fill={C.or} />
        <path d="M12 28 L32 19 L52 28 L32 37 Z" fill={C.sombre} />
        <path d="M20 32 v9 c0 3 6 6 12 6 s12-3 12-6 v-9 l-12 5.5 Z" fill={C.sombre} />
      </svg>
      <span>
        Admis du <span style={{color: C.or}}>Premier Coup</span>
      </span>
    </div>
  );
};

export const Pub: React.FC<{format: Format}> = ({format}) => {
  const m = miseEnPage(format);
  const clips: [number, number, string, number?, number?][] = [
    [0, T.e1, 'e1-prof.mp4'],
    [T.e1, T.e2, 'e2-tableau.mp4'],
    [T.e2, T.horloge, 'e3-eleve.mp4'],
    [T.horloge, T.e3, 'e3-horloge.mp4'],
    [T.e3, T.solution, 'e4-prof.mp4', 1.0, 1.16],
    [T.solution, T.carte + 6, 'e5-pointe.mp4'],
  ];
  const ticks: number[] = [];
  for (let t = T.e2; t < T.e3 - 5; t += 15) ticks.push(t);
  return (
    <AbsoluteFill style={{backgroundColor: C.sombre}}>
      {clips.map(([a, b, src, z1, z2]) => (
        <Sequence key={src} from={a} durationInFrames={b - a}>
          <Clip src={src} zoomDe={z1} zoomA={z2} />
        </Sequence>
      ))}
      {/* Bascule en motion design */}
      <Sequence from={T.carte}>
        <FonduFond />
      </Sequence>
      <Sequence from={0} durationInFrames={T.carte}>
        <Marque m={m} />
      </Sequence>

      <Sequence from={0} durationInFrames={T.e1}>
        <Accroche m={m} />
      </Sequence>
      <Sequence from={T.e1} durationInFrames={T.e2 - T.e1}>
        <CarteErreur m={m} n={1} debut={T.e1} debutTexte={T.e1_texte} fin={T.e2} icone="balance" texte={<>Ignorer les <span style={{color: C.or}}>coefficients</span></>} />
      </Sequence>
      <Sequence from={T.e2} durationInFrames={T.e3 - T.e2}>
        <CarteErreur m={m} n={2} debut={T.e2} debutTexte={T.e2_texte} fin={T.e3} icone="chrono" texte={<>Ne jamais s’entraîner <span style={{color: C.or}}>chronométré</span></>} />
      </Sequence>
      <Sequence from={T.e3} durationInFrames={T.solution - T.e3}>
        <CarteErreur m={m} n={3} debut={T.e3} debutTexte={T.e3_texte} fin={T.solution} icone="suite" texte={<>Négliger le <span style={{color: C.or}}>test psychotechnique</span></>} />
      </Sequence>
      <Sequence from={T.carte} durationInFrames={T.fin - T.carte}>
        <Resultat m={m} />
      </Sequence>
      <Sequence from={T.fin} durationInFrames={DUREE - T.fin}>
        <Fin m={m} />
      </Sequence>
      <SousTitres m={m} />

      <Audio src={staticFile('voix/voix.mp3')} volume={1} />
      <Audio
        src={staticFile('sons/beat.wav')}
        volume={(f) => MUSIQUE * interpolate(f, [DUREE - 30, DUREE - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
      />

      <Son a={T.trois} src="impact.wav" v={0.8} />
      <Son a={T.erreurs} src="whoosh.wav" v={0.5} />
      {[T.e1, T.e2, T.e3].map((t) => (
        <React.Fragment key={t}>
          <Son a={t} src="whoosh.wav" v={0.6} />
          <Son a={t + 2} src="ding.wav" v={0.9} />
        </React.Fragment>
      ))}
      {ticks.map((t, j) => (
        <Son key={t} a={t} src={j % 2 === 0 ? 'tick.wav' : 'tock.wav'} v={0.55} />
      ))}
      <Son a={T.horloge} src="whoosh.wav" v={0.4} />
      <Son a={T.e1_coef} src="pop.wav" v={0.7} />
      <Son a={T.solution} src="whoosh.wav" v={0.6} />
      <Son a={T.carte} src="whoosh.wav" v={0.7} />
      <Son a={T.gratuit - 4} src="success.wav" v={0.9} />
      <Son a={T.gratuit} src="pop.wav" v={0.8} />
      <Son a={T.fin} src="whoosh.wav" v={0.6} />
      <Son a={T.dessous} src="pop.wav" v={0.8} />
    </AbsoluteFill>
  );
};

// Fond à points dorés qui apparaît en fondu par-dessus le dernier clip
const FonduFond: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'})}}>
      <Fond />
    </AbsoluteFill>
  );
};
