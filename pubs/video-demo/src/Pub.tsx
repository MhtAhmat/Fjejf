import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Fond} from './Fond';
import {chargerPolices} from './fonts';
import {Accroche, Avertissement, Demo, Fin, instantsPages} from './Scenes';
import {SousTitres} from './SousTitres';
import {DUREE, Format, miseEnPage, T} from './theme';

chargerPolices();

// La voix est la piste principale ; bruitages dessous
const SFX = 0.32;
// Voix : -21,9 LUFS ; musique brute : -18,3 LUFS -> gain de -27,6 dB pour être 24 dB sous la voix
const MUSIQUE = 0.042;

const Son: React.FC<{a: number; src: string; v: number}> = ({a, src, v}) => (
  <Sequence from={Math.round(a)} layout="none">
    <Audio src={staticFile('sons/' + src)} volume={v * SFX} />
  </Sequence>
);

// Un bruit de page au plus toutes les 2 images
const sonsPages = () => {
  const res: number[] = [];
  instantsPages().forEach((t) => {
    const fr = Math.round(t);
    if (res.length === 0 || fr - res[res.length - 1] >= 2) res.push(fr);
  });
  return res;
};

export const Pub: React.FC<{format: Format}> = ({format}) => {
  const m = miseEnPage(format);
  return (
    <AbsoluteFill>
      <Fond />
      <Sequence from={0} durationInFrames={T.telephone}>
        <Accroche m={m} />
      </Sequence>
      <Sequence from={T.telephone} durationInFrames={T.recul + 14 - T.telephone}>
        <Demo m={m} />
      </Sequence>
      <Sequence from={T.recul} durationInFrames={T.fin - T.recul}>
        <Avertissement m={m} />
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

      <Son a={T.calendrier} src="whoosh.wav" v={0.8} />
      {sonsPages().map((t) => (
        <Son key={t} a={t} src="page.wav" v={0.7} />
      ))}
      <Son a={T.arret} src="impact.wav" v={0.6} />
      <Son a={T.interro} src="pop.wav" v={0.9} />
      <Son a={T.telephone} src="whoosh.wav" v={0.8} />
      <Son a={T.logo} src="pop.wav" v={0.7} />
      <Son a={T.tap1} src="clic.wav" v={1.2} />
      {T.pastilles.map((t) => (
        <Son key={t} a={t} src="pop.wav" v={0.8} />
      ))}
      <Son a={T.valider} src="clic.wav" v={1.2} />
      <Son a={T.resultat} src="whoosh.wav" v={0.6} />
      <Son a={T.corrigee} src="pop.wav" v={0.8} />
      <Son a={T.note} src="success.wav" v={1} />
      <Son a={T.erreurs} src="whoosh.wav" v={0.6} />
      <Son a={T.reviser} src="whoosh.wav" v={0.6} />
      <Son a={T.recul} src="whoosh.wav" v={0.7} />
      <Son a={T.fin} src="whoosh.wav" v={0.6} />
      <Son a={T.gratuit} src="success.wav" v={0.6} />
      <Son a={T.lien} src="pop.wav" v={0.8} />
    </AbsoluteFill>
  );
};
