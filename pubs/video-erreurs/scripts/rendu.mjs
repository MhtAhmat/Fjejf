// Usage : node scripts/rendu.mjs stills   -> images fixes de contrôle
//         node scripts/rendu.mjs video    -> les deux MP4
import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const racine = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const navigateur = process.env.BROWSER ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const mode = process.argv[2] ?? 'stills';

const serveUrl = await bundle({entryPoint: path.join(racine, 'src/index.ts')});
const compos = [
  ['ErreursStory', 'pub-erreurs-1080x1920.mp4'],
  ['ErreursFeed', 'pub-erreurs-1080x1350.mp4'],
];
for (const [id, fichier] of compos) {
  const composition = await selectComposition({serveUrl, id, browserExecutable: navigateur});
  if (mode === 'stills') {
    for (const s of (process.argv[3] ?? '4.8,9.6,15,19,24,27.8').split(',').map(Number)) {
      const output = path.join(racine, 'out/stills', `${id}-${String(s).replace('.', '_')}s.png`);
      await renderStill({composition, serveUrl, output, frame: Math.round(s * 30), browserExecutable: navigateur});
      console.log('image', output);
    }
  } else {
    const final = path.join(racine, 'out', fichier);
    const output = final.replace('.mp4', '.brut.mp4');
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      crf: 18,
      pixelFormat: 'yuv420p',
      audioCodec: 'aac',
      audioBitrate: '192k',
      outputLocation: output,
      browserExecutable: navigateur,
      onProgress: ({progress}) => process.stdout.write(`\r${id} ${Math.round(progress * 100)} %`),
    });
    // Finition : couleurs en yuv420p (lecture sur tous les téléphones) + volume normalisé (-14 LUFS)
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', output, '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-movflags', '+faststart',
      '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', final]);
    fs.unlinkSync(output);
    console.log('\nvidéo', final);
  }
}
