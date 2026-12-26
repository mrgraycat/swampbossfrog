// Patches AdMob application IDs into the native projects after `npx cap add`.
// Safe to run more than once. Does nothing if the native folder is not there
// yet, so `npm run native:sync` can call it on a machine without Xcode or the
// Android SDK.

import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const IOS_APP_ID = 'ca-app-pub-5050433542107774~6192374682';
const ANDROID_APP_ID = 'ca-app-pub-5050433542107774~3489831904';

async function readIfPresent(path) {
  try {
    return await readFile(path, 'utf8');
  } catch {
    return null;
  }
}

async function patchIos() {
  const plist = join(root, 'ios/App/App/Info.plist');
  let text = await readIfPresent(plist);
  if (text === null) return;
  if (!/<key>GADApplicationIdentifier<\/key>/.test(text)) {
    text = text.replace(
      /<\/dict>\s*<\/plist>\s*$/,
      `\t<key>GADIsAdManagerApp</key>\n\t<true/>\n\t<key>GADApplicationIdentifier</key>\n\t<string>${IOS_APP_ID}</string>\n</dict>\n</plist>\n`
    );
    await writeFile(plist, text);
    console.log('patched ios/App/App/Info.plist with GADApplicationIdentifier');
  }
}

async function patchAndroid() {
  const manifest = join(root, 'android/app/src/main/AndroidManifest.xml');
  let text = await readIfPresent(manifest);
  if (text === null) return;
  if (!/com\.google\.android\.gms\.ads\.APPLICATION_ID/.test(text)) {
    text = text.replace(
      /<\/application>/,
      `    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${ANDROID_APP_ID}" />\n    </application>`
    );
    await writeFile(manifest, text);
    console.log('patched android/app/src/main/AndroidManifest.xml with AdMob APPLICATION_ID');
  }
}

await patchIos();
await patchAndroid();
