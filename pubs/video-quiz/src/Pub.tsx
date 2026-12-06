import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Fond} from './Fond';
import {chargerPolices} from './fonts';
import {Accroche, Fin, Message, Quiz, Resultat} from './Scenes';
import {DUREE, Format, miseEnPage, T} from './theme';

chargerPolices();

const Son: React.FC<{a: number; src: string; v: number}> = ({a, src, v}) => (
  <Sequence from={a} layout="none">
    <Audio src={staticFile('sons/' + src)} volume={v} />
  </Sequence>
);

export const Pub: React.FC<{format: Format}> = ({format}) => {
  const m = miseEnPage(format);
  const ticks = [0, 1, 2, 3, 4].map((i) => T.decompte + i * 30);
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

      {/* Fond rythmé discret, baissé pendant le compte à rebours */}
      <Audio
        src={staticFile('sons/beat.wav')}
        volume={(f) =>
          interpolate(f, [0, T.decompte - 5, T.decompte + 5, T.fin_decompte, T.fin_decompte + 15, DUREE], [0.3, 0.3, 0.14, 0.14, 0.3, 0.3], {
            extrapolateRight: 'clamp',
          })
        }
      />
      <Son a={0} src="impact.wav" v={0.7} />
      <Son a={T.accroche2} src="impact.wav" v={0.55} />
      <Son a={T.accroche2} src="whoosh.wav" v={0.35} />
      <Son a={T.question} src="whoosh.wav" v={0.5} />
      <Son a={T.reponses} src="whoosh.wav" v={0.3} />
      <Son a={T.reponses + 9} src="whoosh.wav" v={0.3} />
      <Son a={T.reponses + 18} src="whoosh.wav" v={0.3} />
      {ticks.map((t, i) => (
        <Son key={t} a={t} src={i % 2 === 0 ? 'tick.wav' : 'tock.wav'} v={0.75} />
      ))}
      <Son a={T.piege} src="piege.wav" v={0.55} />
      <Son a={T.bonne} src="success.wav" v={0.7} />
      <Son a={T.message1} src="whoosh.wav" v={0.4} />
      <Son a={T.message2} src="whoosh.wav" v={0.4} />
      <Son a={T.resultat} src="whoosh.wav" v={0.4} />
      <Son a={T.resultat + 46} src="pop.wav" v={0.6} />
      <Son a={T.fin} src="whoosh.wav" v={0.45} />
      <Son a={T.fin + 6} src="success.wav" v={0.35} />
    </AbsoluteFill>
  );
};
