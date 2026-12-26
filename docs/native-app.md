// Native (Capacitor) packaging notes for Swamp Boss Frog.
//
// The web site at swampbossfrog.com is untouched by everything here: no build
// step runs on the web, and the game's source files are the site's own. This
// folder only adds the shell that wraps the same files in an iOS or Android app.
//
// Layout
//   package.json           Capacitor + the AdMob plugin
//   capacitor.config.json  appId com.swampbossfrog.app, webDir dist
//   scripts/build-native.mjs  copies index.html, manifest.json, game.json,
//                          src/, styles/, vendor/ and assets/ into dist/
//   dist/                  the offline web bundle Capacitor packages (ignored)
//
// One-time setup on a computer with Node 24+, Xcode / Android Studio:
//   npm install
//   npm run native:build        # writes dist/
//   npx cap add ios             # or: npm run native:add:ios  (builds first)
//   npx cap add android         # or: npm run native:add:android
//
// After the native projects exist, every change to the game is synced with:
//   npm run native:sync         # rebuilds dist/ then npx cap sync
//
// AdMob application IDs (native builds only — the web site keeps AdSense)
//   iOS     Info.plist            GADApplicationIdentifier = ca-app-pub-5050433542107774~6192374682
//   Android strings.xml/Manifest  com.google.android.gms.ads.APPLICATION_ID = ca-app-pub-5050433542107774~3489831904
//
// Ad unit IDs are in src/ads.js next to the existing AdSense ones. ADMOB_TESTING
// is true there: test builds pass isTesting and npa (non-personalized ads), so
// no iOS App Tracking Transparency prompt is needed until it is turned off.
//
// App icon source: assets/icon.png and assets/apple-touch-icon.png (1024x1024).
//
// Inside the native shell, index.html and src/screen.js treat Capacitor's
// isNativePlatform() as standalone mode, which hides #site-footer and pins
// #stage to the whole screen exactly as the Home Screen PWA does.
