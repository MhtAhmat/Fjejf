export const C = {
  nuit: '#0B2A5B',
  sombre: '#06183A',
  or: '#E3B24F',
  blanc: '#FFFFFF',
  vert: '#17804A',
  rouge: '#D64545',
};

export const TITRE = "'Montserrat', sans-serif";
export const TEXTE = "'Inter', sans-serif";

export const FPS = 30;
const i = (sec: number) => Math.round(sec * FPS);

// Durée = durée de la voix + 1 s sur l'écran final
export const DUREE = Math.ceil((27.56 + 1) * FPS);

// Repères temporels (en images), calés sur la voix (voir src/voix.ts)
export const T = {
  // 1. Accroche (clip1)
  echouer: i(1.96), // "échouent"
  cafop: i(2.72), // "CAFOP"
  trois: i(4.22), // "trois"
  erreurs: i(4.42), // "erreurs"
  // 2. Erreur 1 (clip2)
  e1: i(5.47),
  e1_meme: i(6.83), // "tout réviser de la même façon" : balance à l'équilibre
  e1_texte: i(8.26), // "sans regarder les coefficients"
  e1_coef: i(9.24), // "coefficients" : la balance penche
  // 3. Erreur 2 (clip3)
  e2: i(10.29),
  e2_texte: i(11.55), // "ne jamais s'entraîner..."
  horloge: i(14.3), // coupe sur l'horloge, "le temps file très vite"
  // 4. Erreur 3 (clip1 réutilisé, zoom)
  e3: i(16.27),
  e3_texte: i(17.56), // "négliger le test psychotechnique"
  e3_suite: i(18.31), // "test psychotechnique" : suite logique
  // 5. Solution (clip4 puis motion design)
  solution: i(19.74),
  carte: i(22.45), // "Ton premier examen blanc..."
  gratuit: i(23.8),
  corrige: i(24.49),
  // 6. Écran final
  fin: i(26.1),
  lien: i(26.32),
  dessous: i(27.1),
};

export type Format = 'story' | 'feed';

export type Mise = {
  format: Format;
  k: number;
  haut: number;
  bas: number;
  cote: number;
  bande: number;
};

export const miseEnPage = (format: Format): Mise =>
  format === 'story'
    ? {format, k: 0.92, haut: 250, bas: 350, cote: 80, bande: 200}
    : {format, k: 0.84, haut: 60, bas: 50, cote: 60, bande: 170};
