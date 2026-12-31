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
//   scripts/configure-native.mjs  patches the AdMob application IDs and installs
//                          the app icon into the native projects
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
// The same configure step also adds Google's SKAdNetwork identifier and
// ITSAppUsesNonExemptEncryption = false to Info.plist, so App Store Connect
// does not ask the export compliance question on every build.
//
// Ad unit IDs are in src/ads.js next to the existing AdSense ones. ADMOB_TESTING
// is true there: test builds pass isTesting and npa (non-personalized ads), so
// no iOS App Tracking Transparency prompt is needed until it is turned off. Keep
// it true while the apps are in review, then flip it to false so the real units
// serve paid ads.
//
// App icon: assets/icon.png (1024x1024, opaque) is the one source. The configure
// script writes it into the iOS AppIcon set at every size its Contents.json
// lists (opaque, no alpha channel, as the App Store requires) and into the
// Android mipmap folders: the legacy square and round icons, the 66%-padded
// adaptive foreground, and the adaptive background colour #011710.
//
// app-ads.txt: https://swampbossfrog.com/app-ads.txt lists the AdMob publisher
// (the same line as ads.txt). Put https://swampbossfrog.com as the developer
// website in both store listings so AdMob can verify the app's inventory.
//
// Inside the native shell, index.html and src/screen.js treat Capacitor's
// isNativePlatform() as standalone mode, which hides #site-footer and pins
// #stage to the whole screen exactly as the Home Screen PWA does.
//
// Cloud builds
//   .github/workflows/build-mobile.yml   manual: Android debug APK and iOS
//                                        simulator app, for trying the app out
//   .github/workflows/release-mobile.yml manual: signed Android App Bundle and
//                                        signed iOS App Store package (IPA)
//
// The release workflow needs these repository secrets (Settings > Secrets and
// variables > Actions):
//   ANDROID_KEYSTORE_BASE64    the upload keystore (.jks), base64-encoded
//   ANDROID_KEYSTORE_PASSWORD  the keystore's store password
//   ANDROID_KEY_ALIAS          the key alias inside it
//   ANDROID_KEY_PASSWORD       that key's password
//   IOS_CERT_P12_BASE64        the Apple Distribution certificate (.p12), base64
//   IOS_CERT_PASSWORD          the .p12 password
//   IOS_PROFILE_BASE64         the App Store provisioning profile, base64
//
// The Android job runs `gradlew bundleRelease` and signs the unsigned bundle
// with jarsigner using the upload key; upload the resulting .aab to Google Play.
// The iOS job imports the certificate and profile into a temporary keychain,
// archives the App, exports an App Store IPA, and leaves it as an artifact to
// upload with Transporter or Xcode. The team ID and profile UUID are read from
// the profile itself, so they are not extra secrets.
//
// Store paperwork this repo does not hold: the Apple Developer and Google Play
// console accounts, the App Store Connect and Play Console app records (bundle
// id com.swampbossfrog.app), the privacy labels / Data Safety form (the app
// shows ads and uses the Google Mobile Ads SDK), the content rating, and the
// closed test with 12 testers for 14 days that new personal Play accounts need.
// docs/store-listing.md has the copy and answers ready to paste for both.
