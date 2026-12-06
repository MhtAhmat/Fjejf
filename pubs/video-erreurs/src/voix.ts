// Moments (en secondes) où chaque mot est prononcé dans public/voix/voix.mp3.
// Relevés par reconnaissance vocale, orthographe corrigée, puis affinés avec la détection des silences.
export const GROUPES: [number, string][][] = [
  [[0.02, 'Chaque'], [0.38, 'année,']],
  [[0.91, 'beaucoup'], [1.28, 'de'], [1.48, 'candidats'], [1.96, 'échouent']],
  [[2.46, 'au'], [2.52, 'concours'], [2.72, 'CAFOP…']],
  [[3.72, 'à'], [3.8, 'cause'], [3.98, 'de'], [4.22, 'trois'], [4.42, 'erreurs.']],
  [[5.47, 'Erreur'], [5.78, 'numéro'], [5.92, 'un :']],
  [[6.83, 'tout'], [6.94, 'réviser'], [7.42, 'de'], [7.52, 'la'], [7.64, 'même'], [7.82, 'façon,']],
  [[8.26, 'sans'], [8.68, 'regarder'], [9.1, 'les'], [9.24, 'coefficients.']],
  [[10.29, 'Erreur'], [10.54, 'numéro'], [10.78, 'deux :']],
  [[11.55, 'ne'], [11.68, 'jamais'], [12.14, 's’entraîner'], [12.68, 'en'], [12.91, 'temps'], [13.05, 'limité.']],
  [[13.85, 'Le'], [13.96, 'jour'], [14.12, 'J,']],
  [[14.53, 'le'], [14.68, 'temps'], [14.85, 'file'], [15.29, 'très'], [15.44, 'vite.']],
  [[16.27, 'Erreur'], [16.56, 'numéro'], [16.72, 'trois :']],
  [[17.56, 'négliger'], [18.08, 'le'], [18.31, 'test'], [18.46, 'psychotechnique.']],
  [[19.76, 'La'], [19.84, 'solution ?']],
  [[20.75, 'Entraîne-toi'], [21.49, 'comme'], [21.64, 'le'], [21.8, 'jour'], [21.98, 'J.']],
  [[22.59, 'Ton'], [22.64, 'premier'], [22.94, 'examen'], [23.36, 'blanc']],
  [[23.58, 'est'], [23.8, 'gratuit']],
  [[24.2, 'et'], [24.49, 'corrigé'], [24.98, 'en'], [25.25, 'quelques'], [25.4, 'secondes.']],
  [[26.23, 'Le'], [26.32, 'lien'], [26.5, 'est'], [26.74, 'juste'], [26.96, 'en'], [27.1, 'dessous.']],
];

export const FIN_VOIX = 27.31;
export const DUREE_VOIX = 27.56;
