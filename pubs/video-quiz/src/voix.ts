// Moments (en secondes) où chaque mot est prononcé dans public/voix/voix.mp3.
// Relevés par reconnaissance vocale puis affinés avec la détection des silences.
// Un groupe = une ligne de sous-titres.
export const GROUPES: [number, string][][] = [
  [[0.07, 'Question'], [0.34, 'du'], [0.56, 'concours'], [0.92, 'CAFOP.']],
  [[1.84, 'Tu'], [1.98, 'as'], [2.06, '5'], [2.4, 'secondes.']],
  [[3.24, 'Quelle'], [3.38, 'est'], [3.44, 'la'], [3.54, 'capitale']],
  [[3.94, 'politique'], [4.36, 'de'], [4.54, 'la'], [4.74, 'Côte'], [4.9, 'd’Ivoire ?']],
  [[5.75, 'Abidjan,'], [6.61, 'Yamoussoukro']],
  [[7.55, 'ou'], [7.68, 'Bouaké ?']],
  [[8.6, '5,'], [9.64, '4,'], [10.48, '3,'], [11.26, '2,'], [12.11, '1 !']],
  [[12.82, 'Si'], [13.0, 'tu'], [13.14, 'as'], [13.26, 'dit'], [13.38, 'Abidjan,']],
  [[14.23, 'piège !']],
  [[15.14, 'La'], [15.28, 'bonne'], [15.48, 'réponse,']],
  [[16.1, 'c’est'], [16.3, 'Yamoussoukro.']],
  [[17.42, 'Au'], [17.55, 'concours,']],
  [[18.1, 'chaque'], [18.45, 'point'], [18.65, 'compte.']],
  [[19.35, 'Fais'], [19.5, 'un'], [19.62, 'examen'], [19.98, 'blanc'], [20.3, 'complet,']],
  [[20.89, 'corrigé'], [21.28, 'en'], [21.5, 'quelques'], [21.7, 'secondes.']],
  [[22.52, 'Et'], [22.6, 'ton'], [22.72, 'premier'], [23.0, 'examen']],
  [[23.62, 'est'], [23.72, 'gratuit !']],
];

export const FIN_VOIX = 24.27; // dernier son de la voix
export const DUREE_VOIX = 24.53; // durée du fichier
