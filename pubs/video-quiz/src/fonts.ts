import {continueRender, delayRender, staticFile} from 'remotion';

const polices = [
  {family: 'Montserrat', file: 'montserrat-latin-800-normal.woff2', weight: '800'},
  {family: 'Inter', file: 'inter-latin-500-normal.woff2', weight: '500'},
  {family: 'Inter', file: 'inter-latin-600-normal.woff2', weight: '600'},
  {family: 'Inter', file: 'inter-latin-700-normal.woff2', weight: '700'},
];

let charge = false;

export const chargerPolices = () => {
  if (charge || typeof document === 'undefined') return;
  charge = true;
  const handle = delayRender('Chargement des polices');
  Promise.all(
    polices.map((p) => {
      const face = new FontFace(p.family, `url(${staticFile('fonts/' + p.file)}) format('woff2')`, {weight: p.weight});
      return face.load().then((f) => document.fonts.add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
