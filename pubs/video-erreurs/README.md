# Pub vidéo « Les 3 erreurs »

Vidéo (environ 28,5 s) : clips IA + motion design, faite avec Remotion, même identité que `pubs/video-quiz` et `pubs/video-demo`. Indépendante du site.

- `sources/clips-ia.mp4` : les 4 clips IA fournis, à la suite (clip1 0-10 s, clip2 10-20 s, clip3 20-30 s, clip4 30-40 s).
- `bash scripts/clips.sh` : découpe, étalonnage chaud, 1080x1920 à 30 i/s -> `public/clips`.
- La voix off (`public/voix/voix.mp3`) est la piste principale ; moments des mots dans `src/voix.ts`.
- `npm install`, `npm run sons`, `npm run stills`, `npm run render` (comme les autres pubs).
