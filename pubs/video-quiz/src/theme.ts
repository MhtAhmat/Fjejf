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
export const DUREE = Math.ceil((24.53 + 1) * FPS);

// Repères temporels (en images), calés sur la voix (voir src/voix.ts)
export const T = {
  accroche1: i(0.07), // "Question du concours CAFOP"
  accroche2: i(1.84), // "Tu as 5 secondes."
  question: i(3.1), // la carte arrive juste avant "Quelle"
  mots: [3.24, 3.38, 3.44, 3.54, 3.94, 4.36, 4.54, 4.74, 4.9].map(i), // mot par mot
  reponses: [5.75, 6.61, 7.62].map(i), // Abidjan, Yamoussoukro, Bouaké
  chiffres: [8.6, 9.64, 10.48, 11.26, 12.11].map(i), // 5, 4, 3, 2, 1
  fin_decompte: i(12.75),
  rappel_a: i(13.38), // "...dit Abidjan"
  piege: i(14.23), // "piège !"
  bonne: i(16.3), // "Yamoussoukro."
  sortie_quiz: i(17.2),
  message1: i(17.42), // "Au concours,"
  message2: i(18.1), // "chaque point compte."
  resultat: i(19.15),
  texte1: i(19.35), // "Fais un examen blanc complet,"
  texte2: i(20.89), // "corrigé en quelques secondes."
  fin: i(22.45), // "Et ton premier examen..."
  gratuit: i(23.72), // "gratuit !"
};

export type Format = 'story' | 'feed';

export type Mise = {
  format: Format;
  k: number; // facteur d'échelle des éléments
  haut: number; // marge sûre en haut
  bas: number; // marge sûre en bas
  cote: number; // marge latérale
  bande: number; // hauteur réservée aux sous-titres, en bas de la zone sûre
};

export const miseEnPage = (format: Format): Mise =>
  format === 'story'
    ? {format, k: 0.92, haut: 250, bas: 350, cote: 80, bande: 200}
    : {format, k: 0.84, haut: 60, bas: 50, cote: 60, bande: 170};
