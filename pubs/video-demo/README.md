# Pub vidéo « Démo du site »

Vidéo motion design (environ 23 s), faite avec Remotion, dans le même style que `pubs/video-quiz`. Indépendante du site.

La voix off (`public/voix/voix.mp3`) est la piste principale. Les moments de chaque mot sont dans `src/voix.ts` ; animations et sous-titres en dépendent. Son final normalisé à -14 LUFS.

- `npm install`
- `npm run sons` : génère les sons (synthèse, sans droits)
- `npm run stills` : images de contrôle dans `out/stills`
- `npm run render` : exporte `out/pub-demo-1080x1920.mp4` et `out/pub-demo-1080x1350.mp4`
