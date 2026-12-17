import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { wordmark, z } from '../src/components/brand/mark.mjs';

const dir = 'public/brand/';
const monogram =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" role="img" aria-label="Genzora Studios"><rect width="140" height="140" rx="26" fill="#101012"/><path transform="translate(-268 20)" fill="#D3FF42" d="' +
  z +
  '"/></svg>';
const mono = (color) => wordmark({ mono: color, lockup: false });
const files = {
  lockup: wordmark(),
  wordmark: wordmark({ lockup: false }),
  light: wordmark({ base: '#101012' }),
  white: mono('#fff'),
  black: mono('#000'),
  monogram: monogram,
  favicon: monogram,
  navigation: wordmark(),
  mobile: wordmark(),
  watermark: mono('#fff').replace('<svg ', '<svg opacity=".68" '),
};
for (const [name, svg] of Object.entries(files)) await writeFile(dir + name + '.svg', svg);
for (const width of [32, 180, 512, 1024])
  await sharp(Buffer.from(monogram), { density: 600 })
    .resize(width)
    .png()
    .toFile(dir + 'profile-' + width + '.png');
const og =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#101012"/><path d="M50 115V50H115M1085 50H1150V115M1150 515V580H1085M115 580H50V515" stroke="#D3FF42" stroke-width="3" fill="none"/>' +
  wordmark().replace('<svg ', '<svg x="145" y="213" width="910" height="204" ') +
  '</svg>';
await sharp(Buffer.from(og))
  .png()
  .toFile(dir + 'share.png');
