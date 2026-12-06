# Pub vidéo « Quiz CAFOP »

Vidéo motion design (environ 25,5 s), faite avec Remotion. Indépendante du site.

La voix off (`public/voix/voix.mp3`) est la piste principale. Les moments de chaque mot sont dans `src/voix.ts` ; toutes les animations et les sous-titres en dépendent. Son final normalisé à -14 LUFS.

- `npm install`
- `npm run sons` : génère les sons (synthèse, sans droits) dans `public/sons`
- `npm run stills` : images de contrôle à 1, 3, 7, 11, 16 et 19 s dans `out/stills`
- `npm run render` : exporte `out/pub-quiz-cafop-1080x1920.mp4` et `out/pub-quiz-cafop-1080x1350.mp4`

Textes et repères temporels : `src/Scenes.tsx` et `src/theme.ts`.
