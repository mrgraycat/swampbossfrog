// Patches AdMob application IDs and the app icon into the native projects after
// `npx cap add`. Safe to run more than once. Does nothing to a platform whose
// folder is not there yet, so `npm run native:sync` can call it on a machine
// without Xcode or the Android SDK.
//
// The icon comes from assets/icon.png, the same 1024x1024 picture the web site
// and the Home Screen app use. It is read, scaled and written here with Node's
// own zlib and nothing else: no image tool and no extra package.

import { access, readFile, writeFile } from 'node:fs/promises';
import { deflateSync, inflateSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const IOS_APP_ID = 'ca-app-pub-5050433542107774~6192374682';
const ANDROID_APP_ID = 'ca-app-pub-5050433542107774~3489831904';
const IOS_SKADNETWORK = 'cstr6suwn9.skadnetwork';

const ICON_PATH = join(root, 'assets/icon.png');
// The adaptive icon's background, the game's own deep swamp green.
const ANDROID_BACKGROUND = '#011710';
// Each mipmap folder Capacitor asks for, its legacy icon in dp and the size of
// its adaptive foreground (108 dp).
const ANDROID_MIPMAPS = [
  ['mipmap-mdpi', 48, 108],
  ['mipmap-hdpi', 72, 162],
  ['mipmap-xhdpi', 96, 216],
  ['mipmap-xxhdpi', 144, 324],
  ['mipmap-xxxhdpi', 192, 432]
];

async function readIfPresent(path) {
  try {
    return await readFile(path);
  } catch {
    return null;
  }
}

async function dirExists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function patchIos() {
  const plist = join(root, 'ios/App/App/Info.plist');
  const buf = await readIfPresent(plist);
  if (buf === null) return;
  let text = buf.toString('utf8');
  const added = [];
  let extra = '';
  if (!/<key>GADApplicationIdentifier<\/key>/.test(text)) {
    extra += `\t<key>GADIsAdManagerApp</key>\n\t<true/>\n\t<key>GADApplicationIdentifier</key>\n\t<string>${IOS_APP_ID}</string>\n`;
    added.push('GADApplicationIdentifier');
  }
  // Google's SKAdNetwork ID, for ad attribution and bidding on iOS.
  if (!/<key>SKAdNetworkItems<\/key>/.test(text)) {
    extra += `\t<key>SKAdNetworkItems</key>\n\t<array>\n\t\t<dict>\n\t\t\t<key>SKAdNetworkIdentifier</key>\n\t\t\t<string>${IOS_SKADNETWORK}</string>\n\t\t</dict>\n\t</array>\n`;
    added.push('SKAdNetworkItems');
  }
  // The app ships no encryption of its own, so App Store Connect stops asking
  // the export compliance question on every build.
  if (!/<key>ITSAppUsesNonExemptEncryption<\/key>/.test(text)) {
    extra += '\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n';
    added.push('ITSAppUsesNonExemptEncryption');
  }
  if (extra) {
    text = text.replace(/<\/dict>\s*<\/plist>\s*$/, `${extra}</dict>\n</plist>\n`);
    await writeFile(plist, text);
    console.log(`patched ios/App/App/Info.plist with ${added.join(', ')}`);
  }
}

async function patchAndroid() {
  const manifest = join(root, 'android/app/src/main/AndroidManifest.xml');
  const buf = await readIfPresent(manifest);
  if (buf === null) return;
  let text = buf.toString('utf8');
  if (!/com\.google\.android\.gms\.ads\.APPLICATION_ID/.test(text)) {
    text = text.replace(
      /<\/application>/,
      `    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${ANDROID_APP_ID}" />\n    </application>`
    );
    await writeFile(manifest, text);
    console.log('patched android/app/src/main/AndroidManifest.xml with AdMob APPLICATION_ID');
  }
}

// ---- PNG -----------------------------------------------------------------
// A small PNG reader and writer for the icon: 8-bit RGB or RGBA in, 8-bit RGB
// (opaque, for iOS) or RGBA out.

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function decodePng(buf) {
  if (buf.length < 33 || buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(4) !== 0x0d0a1a0a) {
    throw new Error('not a PNG file');
  }
  let pos = 8;
  let width = 0;
  let height = 0;
  let depth = 0;
  let colorType = 0;
  let interlace = 0;
  const idat = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }
  if (depth !== 8 || interlace !== 0 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`unsupported PNG (depth ${depth}, colour type ${colorType}, interlace ${interlace})`);
  }
  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const raw = inflateSync(Buffer.concat(idat));
  if (raw.length < (stride + 1) * height) throw new Error('truncated PNG data');
  const rgba = Buffer.alloc(width * height * 4);
  let prev = Buffer.alloc(stride);
  const line = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const base = y * (stride + 1);
    const filter = raw[base];
    for (let i = 0; i < stride; i++) {
      const x = raw[base + 1 + i];
      const a = i >= bpp ? line[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      let v;
      if (filter === 0) v = x;
      else if (filter === 1) v = x + a;
      else if (filter === 2) v = x + b;
      else if (filter === 3) v = x + ((a + b) >> 1);
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      } else {
        throw new Error(`bad PNG filter ${filter}`);
      }
      line[i] = v & 255;
    }
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      if (bpp === 4) {
        rgba[o] = line[x * 4];
        rgba[o + 1] = line[x * 4 + 1];
        rgba[o + 2] = line[x * 4 + 2];
        rgba[o + 3] = line[x * 4 + 3];
      } else {
        rgba[o] = line[x * 3];
        rgba[o + 1] = line[x * 3 + 1];
        rgba[o + 2] = line[x * 3 + 2];
        rgba[o + 3] = 255;
      }
    }
    line.copy(prev);
  }
  return { width, height, data: rgba, opaque: colorType === 2, bytes: buf };
}

function encodePng(width, height, rgba, opaque) {
  const bpp = opaque ? 3 : 4;
  const stride = width * bpp;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    let d = y * (stride + 1) + 1;
    for (let x = 0; x < width; x++) {
      const s = (y * width + x) * 4;
      raw[d++] = rgba[s];
      raw[d++] = rgba[s + 1];
      raw[d++] = rgba[s + 2];
      if (!opaque) raw[d++] = rgba[s + 3];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = opaque ? 2 : 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

// An area average downscale, weighted by alpha, so a large icon in gives a
// clean small one out.
function resample(src, sw, sh, dw, dh) {
  if (sw === dw && sh === dh) return Buffer.from(src);
  const out = Buffer.alloc(dw * dh * 4);
  for (let y = 0; y < dh; y++) {
    const y0 = Math.floor((y * sh) / dh);
    const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * sh) / dh));
    for (let x = 0; x < dw; x++) {
      const x0 = Math.floor((x * sw) / dw);
      const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * sw) / dw));
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      let n = 0;
      for (let sy = y0; sy < y1; sy++) {
        let i = (sy * sw + x0) * 4;
        for (let sx = x0; sx < x1; sx++, i += 4) {
          const al = src[i + 3];
          r += src[i] * al;
          g += src[i + 1] * al;
          b += src[i + 2] * al;
          a += al;
          n++;
        }
      }
      const o = (y * dw + x) * 4;
      if (a > 0) {
        out[o] = Math.round(r / a);
        out[o + 1] = Math.round(g / a);
        out[o + 2] = Math.round(b / a);
        out[o + 3] = Math.round(a / n);
      }
    }
  }
  return out;
}

// Fades the corners of a square icon to nothing, for Android's round icon.
function roundMask(rgba, size) {
  const c = (size - 1) / 2;
  const r = size / 2 - 0.5;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - c, y - c);
      const o = (y * size + x) * 4 + 3;
      if (d >= r + 0.5) rgba[o] = 0;
      else if (d > r - 0.5) rgba[o] = Math.round((r + 0.5 - d) * 255);
    }
  }
  return rgba;
}

// The adaptive icon's foreground: the picture at 66% in the middle of a clear
// canvas, inside the safe zone the launcher masks.
function paddedIcon(icon, size) {
  const inner = Math.round(size * 0.66);
  const small = resample(icon.data, icon.width, icon.height, inner, inner);
  const out = Buffer.alloc(size * size * 4);
  const off = Math.round((size - inner) / 2);
  for (let y = 0; y < inner; y++) {
    small.copy(out, ((off + y) * size + off) * 4, y * inner * 4, (y + 1) * inner * 4);
  }
  return out;
}

async function installIosIcons(icon) {
  const dir = join(root, 'ios/App/App/Assets.xcassets/AppIcon.appiconset');
  const contents = await readIfPresent(join(dir, 'Contents.json'));
  if (contents === null) return;
  let images = [];
  try {
    const json = JSON.parse(contents.toString('utf8'));
    if (Array.isArray(json.images)) images = json.images;
  } catch {
    images = [];
  }
  const jobs = [];
  for (const img of images) {
    if (!img || !img.filename) continue;
    const dims = String(img.size || '1024x1024').split('x').map((v) => parseFloat(v));
    const scale = parseInt(String(img.scale || '1x'), 10) || 1;
    const px = Math.round((dims[0] || 1024) * scale);
    const py = Math.round((dims[1] || dims[0] || 1024) * scale);
    if (px > 0 && py > 0) jobs.push({ filename: img.filename, px, py });
  }
  if (!jobs.length) jobs.push({ filename: 'AppIcon-512@2x.png', px: 1024, py: 1024 });
  for (const job of jobs) {
    const path = join(dir, job.filename);
    if (icon.opaque && job.px === icon.width && job.py === icon.height) {
      // Already the right size and opaque: the file goes in untouched.
      await writeFile(path, icon.bytes);
    } else {
      const px = resample(icon.data, icon.width, icon.height, job.px, job.py);
      // No alpha channel: the App Store rejects an app icon that has one.
      await writeFile(path, encodePng(job.px, job.py, px, true));
    }
  }
  console.log(`installed ${jobs.length} iOS app icon(s)`);
}

async function installAndroidIcons(icon) {
  const res = join(root, 'android/app/src/main/res');
  if (!(await dirExists(res))) return;
  let folders = 0;
  for (const [folder, legacy, adaptive] of ANDROID_MIPMAPS) {
    const dir = join(res, folder);
    if (!(await dirExists(dir))) continue;
    const square = resample(icon.data, icon.width, icon.height, legacy, legacy);
    await writeFile(join(dir, 'ic_launcher.png'), encodePng(legacy, legacy, square, true));
    const round = roundMask(Buffer.from(square), legacy);
    await writeFile(join(dir, 'ic_launcher_round.png'), encodePng(legacy, legacy, round, false));
    const fg = paddedIcon(icon, adaptive);
    await writeFile(join(dir, 'ic_launcher_foreground.png'), encodePng(adaptive, adaptive, fg, false));
    folders++;
  }
  if (await dirExists(join(res, 'values'))) {
    await writeFile(
      join(res, 'values/ic_launcher_background.xml'),
      `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${ANDROID_BACKGROUND}</color>\n</resources>\n`
    );
  }
  if (folders) console.log(`installed Android icons in ${folders} mipmap folder(s)`);
}

await patchIos();
await patchAndroid();
try {
  const icon = decodePng(await readFile(ICON_PATH));
  await installIosIcons(icon);
  await installAndroidIcons(icon);
} catch (err) {
  console.warn(`app icon was not installed: ${err && err.message ? err.message : err}`);
}
