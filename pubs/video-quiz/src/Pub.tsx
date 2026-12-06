import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Fond} from './Fond';
import {chargerPolices} from './fonts';
import {Accroche, Fin, Message, Quiz, Resultat} from './Scenes';
import {SousTitres} from './SousTitres';
import {DUREE, Format, miseEnPage, T} from './theme';

chargerPolices();

// Niveaux : la voix est la piste principale, les bruitages restent dessous
const SFX = 0.32;
// Voix : -20,7 LUFS ; musique brute : -18,2 LUFS -> gain de -26,5 dB pour être 24 dB sous la voix
const MUSIQUE = 0.047;

const Son: React.FC<{a: number; src: string; v: number}> = ({a, src, v}) => (
  <Sequence from={a} layout="none">
    <Audio src={staticFile('sons/' + src)} volume={v * SFX} />
  </Sequence>
);

export const Pub: React.FC<{format: Format}> = ({format}) => {
  const m = miseEnPage(format);
  return (
    <AbsoluteFill>
      <Fond />
      <Sequence from={0} durationInFrames={T.question}>
        <Accroche m={m} />
      </Sequence>
      <Sequence from={T.question} durationInFrames={T.sortie_quiz + 14 - T.question}>
        <Quiz m={m} />
      </Sequence>
      <Sequence from={T.message1} durationInFrames={T.resultat - T.message1}>
        <Message m={m} />
      </Sequence>
      <Sequence from={T.resultat} durationInFrames={T.fin - T.resultat}>
        <Resultat m={m} />
      </Sequence>
      <Sequence from={T.fin} durationInFrames={DUREE - T.fin}>
        <Fin m={m} />
      </Sequence>
      <SousTitres m={m} />

      {/* Voix off : piste principale */}
      <Audio src={staticFile('voix/voix.mp3')} volume={1} />
      {/* Fond musical léger, libre de droits (synthétisé) */}
      <Audio
        src={staticFile('sons/beat.wav')}
        volume={(f) => MUSIQUE * interpolate(f, [DUREE - 30, DUREE - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
      />

      <Son a={T.accroche1} src="impact.wav" v={0.8} />
      <Son a={T.accroche2} src="whoosh.wav" v={0.7} />
      <Son a={T.question} src="whoosh.wav" v={0.8} />
      {T.reponses.map((t) => (
        <Son key={t} a={t - 2} src="whoosh.wav" v={0.5} />
      ))}
      {T.chiffres.map((t, i) => (
        <Son key={t} a={t} src={i % 2 === 0 ? 'tick.wav' : 'tock.wav'} v={1} />
      ))}
      <Son a={T.piege} src="piege.wav" v={0.9} />
      <Son a={T.bonne} src="success.wav" v={1} />
      <Son a={T.message1} src="whoosh.wav" v={0.6} />
      <Son a={T.resultat} src="whoosh.wav" v={0.6} />
      <Son a={T.texte2 - 5} src="pop.wav" v={0.9} />
      <Son a={T.fin} src="whoosh.wav" v={0.6} />
      <Son a={T.gratuit} src="success.wav" v={0.6} />
    </AbsoluteFill>
  );
};
