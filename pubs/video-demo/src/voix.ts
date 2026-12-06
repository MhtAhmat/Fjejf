// Moments (en secondes) où chaque mot est prononcé dans public/voix/voix.mp3.
// Relevés par reconnaissance vocale puis affinés avec la détection des silences.
// Un groupe = une ligne de sous-titres.
export const GROUPES: [number, string][][] = [
  [[0.13, 'Le'], [0.2, 'concours'], [0.54, 'CAFOP'], [0.9, 'approche.']],
  [[1.96, 'Mais'], [2.06, 'toi…']],
  [[2.89, 'tu'], [2.96, 'connais'], [3.18, 'ta'], [3.34, 'note'], [3.5, 'aujourd’hui ?']],
  [[4.39, 'Avec'], [4.52, 'Admis'], [4.84, 'du'], [4.96, 'Premier'], [5.22, 'Coup,']],
  [[5.69, 'tu'], [5.78, 'passes'], [5.96, 'un'], [6.12, 'examen'], [6.5, 'blanc']],
  [[6.89, 'comme'], [7.02, 'le'], [7.16, 'jour'], [7.3, 'J.']],
  [[7.84, 'Français,'], [8.54, 'maths,'], [8.97, 'culture'], [9.18, 'générale.']],
  [[10.03, 'Tu'], [10.14, 'valides…'], [10.6, 'et'], [10.88, 'en'], [11.21, 'quelques'], [11.36, 'secondes,']],
  [[12.07, 'ta'], [12.14, 'copie'], [12.44, 'est'], [12.52, 'corrigée.']],
  [[13.3, 'Ta'], [13.36, 'note.']],
  [[13.93, 'Tes'], [14.0, 'erreurs'], [14.32, 'expliquées.']],
  [[14.9, 'Et'], [15.24, 'exactement'], [15.84, 'quoi'], [16.23, 'réviser.']],
  [[17.1, 'Ne'], [17.2, 'découvre'], [17.58, 'pas'], [17.78, 'ton'], [17.94, 'niveau']],
  [[18.16, 'le'], [18.32, 'jour'], [18.46, 'du'], [18.58, 'concours.']],
  [[19.38, 'Ton'], [19.44, 'premier'], [19.74, 'examen'], [20.26, 'est'], [20.38, 'gratuit.']],
  [[21.12, 'Clique'], [21.28, 'sur'], [21.42, 'le'], [21.54, 'lien !']],
];

export const FIN_VOIX = 21.73;
export const DUREE_VOIX = 21.97;
