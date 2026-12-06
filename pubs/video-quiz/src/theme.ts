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
export const DUREE = 20 * FPS;

// Repères temporels (en images, 30 i/s)
export const T = {
  accroche2: 22, // "Tu as 5 secondes."
  question: 60, // 2 s
  reponses: 120, // 4 s
  decompte: 150, // 5 s
  fin_decompte: 300, // 10 s
  piege: 300, // 10 s
  bonne: 318, // 10,6 s
  sortie_quiz: 360, // 12 s
  message1: 366,
  message2: 405, // 13,5 s
  resultat: 450, // 15 s
  fin: 540, // 18 s
};

export type Format = 'story' | 'feed';

export type Mise = {
  format: Format;
  k: number; // facteur d'échelle des éléments
  haut: number; // marge sûre en haut
  bas: number; // marge sûre en bas
  cote: number; // marge latérale
};

export const miseEnPage = (format: Format): Mise =>
  format === 'story'
    ? {format, k: 1, haut: 250, bas: 350, cote: 80}
    : {format, k: 0.95, haut: 70, bas: 70, cote: 60};
