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
export const DUREE = Math.ceil((21.97 + 1) * FPS);

// Repères temporels (en images), calés sur la voix (voir src/voix.ts)
export const T = {
  // Scène 1
  calendrier: i(0.13), // "Le concours CAFOP approche."
  arret: i(2.89), // les pages s'arrêtent sur "tu connais"
  mots1: [2.89, 2.96, 3.18, 3.34, 3.5].map(i), // "Tu connais ta note aujourd'hui"
  interro: i(3.7), // le "?" en or rebondit
  // Scène 2
  telephone: i(4.39), // "Avec"
  logo: i(4.52), // "Admis du Premier Coup"
  tap1: i(6.3), // le doigt choisit une réponse ("examen blanc")
  progression: i(6.5),
  pastilles: [7.84, 8.54, 8.97].map(i), // Français, Maths, Culture générale
  // Scène 3
  valider: i(10.14), // "valides"
  chargement: i(10.25), // 1 s de chargement
  resultat: i(11.25), // l'écran passe au résultat
  corrigee: i(12.52), // "corrigée"
  // Scène 4
  note: i(13.3), // "Ta note"
  erreurs: i(13.93), // "Tes erreurs expliquées"
  reviser: i(15.84), // "quoi réviser"
  // Scène 5
  recul: i(16.9),
  mots5: [17.1, 17.2, 17.58, 17.78, 17.94, 18.16, 18.32, 18.46, 18.58].map(i),
  // Scène 6
  fin: i(19.3), // "Ton premier examen est gratuit."
  gratuit: i(20.38),
  lien: i(21.12), // "Clique sur le lien !"
};

export type Format = 'story' | 'feed';

export type Mise = {
  format: Format;
  k: number;
  haut: number;
  bas: number;
  cote: number;
  bande: number; // hauteur réservée aux sous-titres
};

export const miseEnPage = (format: Format): Mise =>
  format === 'story'
    ? {format, k: 0.92, haut: 250, bas: 350, cote: 80, bande: 200}
    : {format, k: 0.84, haut: 60, bas: 50, cote: 60, bande: 170};
