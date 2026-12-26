// Copies only what the game needs to run offline into dist/, the Capacitor
// webDir. The site's pages, docs, ads.txt and CNAME stay on the web: the native
// app is the game alone. Run by `npm run native:build`, which `npx cap sync`
// and the scripts in package.json call first.

import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = join(root, 'dist');

const FILES = ['index.html', 'manifest.json'];
const DIRS = ['src', 'styles', 'vendor', 'assets'];

async function main() {
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  for (const file of FILES) {
    await cp(join(root, file), join(out, file));
  }
  for (const dir of DIRS) {
    await cp(join(root, dir), join(out, dir), { recursive: true });
  }
  // The native shell uses AdMob, not AdSense. The web copy at the site root
  // keeps the AdSense tags untouched; only this offline bundle leaves the
  // AdSense script out so the WebView never loads it inside the app.
  const indexPath = join(out, 'index.html');
  let html = await readFile(indexPath, 'utf8');
  html = html.replace(/\s*<meta name="google-adsense-account"[^>]*>/g, '');
  html = html.replace(
    /\s*<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=[^"]*"[\s\S]*?<\/script>/g,
    ''
  );
  await writeFile(indexPath, html);
  console.log(`native web bundle built in ${out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
