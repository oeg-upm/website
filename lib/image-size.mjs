/**
 * Width and height of a site image (PNG, JPEG or GIF), read from the file header with no dependencies.
 * imageSize('/images/news_and_events/x.jpg') → { w, h }, or null when the file is missing or of another type.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './content.mjs';

const cache = new Map();
export function imageSize(url) {
  if (!url || !url.startsWith('/images/')) return null;
  if (cache.has(url)) return cache.get(url);
  let size = null;
  try {
    const b = fs.readFileSync(path.join(ROOT, decodeURI(url)));
    if (b.readUInt32BE(0) === 0x89504e47) size = { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    else if (b.toString('ascii', 0, 3) === 'GIF') size = { w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
    else if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i < b.length - 9;) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) { size = { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) }; break; }
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch { size = null; }
  cache.set(url, size);
  return size;
}
