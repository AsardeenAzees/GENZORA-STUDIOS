// Node 24. Only give this script photographs approved for the public website.
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir, mkdir, rename } from 'node:fs/promises';
import { join } from 'node:path';

const manifest = 'src/config/photos.json';
const destination = 'public/images';
const entries = JSON.parse(await readFile(manifest, 'utf8'));
const [id, file] = process.argv.slice(2);
const published = entries.filter((p) => p.published === true);
const hash = (buffer) => createHash('sha256').update(buffer).digest('hex');
const formats = { webp: 'webp', avif: 'heif', jpg: 'jpeg' };
const filename = (key, width, ext) => key + '-' + width + '.' + ext;

async function prepare(photo, input) {
  if (!photo?.published || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(photo.id)) {
    throw new Error('Add a public entry with a unique, lowercase slug to ' + manifest + ' first.');
  }
  const source = await readFile(input);
  const metadata = await sharp(source).metadata();
  if (
    !['jpeg', 'png', 'webp', 'tiff', 'heif'].includes(metadata.format) ||
    (metadata.format === 'heif' && metadata.compression !== 'av1') ||
    (metadata.pages ?? 1) > 1
  ) {
    throw new Error('Expected a single JPEG, PNG, TIFF, WebP or AVIF photograph.');
  }
  // Orient before fitting inside a bounding box. The default Sharp encoders
  // discard EXIF, IPTC and XMP. No metadata is copied into the output.
  const { data, info } = await sharp(source)
    .autoOrient()
    .resize({ width: 2160, height: 2160, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#101012' })
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  if (width < 480) throw new Error('Please provide a photograph at least 480 pixels wide.');
  const sizes = [160, 480, 672, 960, 1440].filter((w) => w < width * 0.88).concat(width);
  const files = new Map();
  for (const w of sizes) {
    const image = sharp(data, { raw: { width, height, channels } }).resize(w);
    files.set(filename(photo.id, w, 'webp'), await image.clone().webp({ quality: 86 }).toBuffer());
    files.set(
      filename(photo.id, w, 'avif'),
      await image.clone().avif({ quality: 61, effort: 3 }).toBuffer(),
    );
    files.set(
      filename(photo.id, w, 'jpg'),
      await image.clone().jpeg({ quality: 85, mozjpeg: true }).toBuffer(),
    );
  }
  const largest = filename(photo.id, width, 'webp');
  const digest = hash(files.get(largest));
  const duplicate = published.find((p) => p !== photo && p.sha256 === digest);
  if (duplicate) throw new Error('Duplicate photograph of ' + duplicate.id);
  await mkdir(destination, { recursive: true });
  for (const [name, buffer] of files) await writeFile(join(destination, name), buffer);
  Object.assign(photo, {
    src: '/images/' + largest,
    width,
    height,
    aspectRatio: width / height,
    sizes,
    sha256: digest,
  });
  await writeFile(manifest + '.tmp', JSON.stringify(entries, null, 2) + '\n');
  await rename(manifest + '.tmp', manifest);
  console.log(photo.id, width + '×' + height, sizes.join(', '));
}

async function check() {
  const expected = new Set();
  const digests = new Set();
  const errors = [];
  for (const photo of published) {
    if (!Array.isArray(photo.sizes) || !photo.sizes.length || photo.sizes.at(-1) !== photo.width) {
      errors.push('Run media preparation for ' + photo.id);
      continue;
    }
    for (const w of photo.sizes)
      for (const [ext, format] of Object.entries(formats)) {
        const name = filename(photo.id, w, ext);
        if (!/^[a-z0-9-]+\.[a-z]+$/.test(name)) throw new Error('Invalid file name ' + name);
        expected.add(name);
        try {
          const data = await readFile(join(destination, name));
          const m = await sharp(data).metadata();
          if (
            m.format !== format ||
            m.width !== w ||
            m.height !== Math.round((w * photo.height) / photo.width) ||
            m.exif ||
            m.iptc ||
            m.xmp
          )
            errors.push('Check format, dimensions or private metadata on ' + name);
          if (w === photo.width && ext === 'webp') {
            const digest = hash(data);
            if (digest !== photo.sha256 || digests.has(digest))
              errors.push('Changed or duplicate ' + name);
            digests.add(digest);
          }
        } catch (error) {
          errors.push(name + ' missing or unreadable. ' + error.message);
        }
      }
  }
  for (const name of await readdir(destination)) {
    if (!expected.has(name)) errors.push('Review unlisted public file ' + name);
  }
  if (errors.length) throw new Error(errors.join('\n'));
  console.log('Checked ' + expected.size + ' files for ' + published.length + ' photographs.');
}

if (new Set(entries.map((p) => p.id)).size !== entries.length)
  throw new Error('Duplicate ID in ' + manifest);
if (!id || id === '--check') {
  await check();
} else if (id === '--all' && file) {
  for (const entry of published) await prepare(entry, join(file, entry.id + '.jpg'));
  await check();
} else if (file) {
  await prepare(
    published.find((p) => p.id === id),
    file,
  );
} else {
  throw new Error('Use npm run media -- <id> <approved-file> or npm run media -- --check');
}
