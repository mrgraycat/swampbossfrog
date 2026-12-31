# Store listing kit

Ready-to-paste copy and answers for App Store Connect and Google Play. The app
is the same game on both stores: name Swamp Boss Frog, bundle id
com.swampbossfrog.app, website https://swampbossfrog.com, privacy policy
https://swampbossfrog.com/privacy.html.

## Both stores

- App name: Swamp Boss Frog
- Category: Games > Arcade
- Support / marketing URL: https://swampbossfrog.com
- Privacy policy: https://swampbossfrog.com/privacy.html
- Support email: benedettojmeli@gmail.com
- Contains ads: yes (Google AdSense on the web, Google AdMob in the apps)
- In-app purchases: no
- Version: 1.0.0, what's new: "First release."

## Apple App Store

- Subtitle (30 characters): `Lash bugs, beat the Boss Frog`
- Promotional text (170 characters): `A tiny frog, a long tongue and a whole swamp of bugs, gators and rival frogs. Eat, grow, snap at the giant Boss Frog and rule the swamp.`
- Keywords (100 characters, no spaces after commas): `frog,swamp,arcade,action,skill,boss,bugs,tongue,gator,animal,indie,retro,casual,lick`
- Description:

```
Swamp Boss Frog is a free, fast arcade game about a very hungry frog in a very
dangerous swamp.

You have a tongue, a hop and a swamp full of flies, dragonflies, beetles,
snakes, leeches, snapping turtles, herons, ducks and gators. Lash a bug to score
and heal, chain quick catches for a higher multiplier, ride the drifting logs
and dive under the water to shake off the big hunters.

Grow stronger with the gems you find, then follow the crown to the Boss Frog:
a giant bullfrog that leaps, croaks a shockwave and lashes back. Beat it and the
next swamp comes harder, with more predators, more food and a bolder boss.

Every run deals a different place, from the mossy open bog to six stranger
worlds, and every new rank you reach unlocks a new frog skin. Watch an optional
ad to unlock one of 150 frog morphs, or to get a heart back when a run goes
wrong.

Play with one thumb: drag the pad to move, tap or hold to lash and hop. No
account, no sign-up, no chat, and your saves stay on your device.
```

- Age rating questionnaire: Cartoon or Fantasy Violence = Infrequent/Mild, no
  other content, which rates 9+.
- App Privacy (Apple asks about the app including its third-party SDKs):
  - Data used to track you: none. Ads are non-personalized and no App Tracking
    Transparency prompt is shown.
  - Data linked to you: none (there are no accounts).
  - Data not linked to you: Identifiers > Device ID, and Usage Data > Advertising
    Data, both for Third-Party Advertising (Google Mobile Ads SDK / AdMob).
    Google publishes its own Apple privacy guidance for the SDK; follow that if
    it lists more.
- Screenshots needed: 6.7-inch (iPhone Pro Max) and 6.5-inch at minimum; take
  them from the app when it runs on a device or simulator.

## Google Play

- App name (30 characters): `Swamp Boss Frog`
- Short description (80 characters): `Lash bugs with your tongue, dodge gators, and beat the giant Boss Frog.`
- Full description (4000 characters): use the Apple description above.
- Graphics: the app icon is generated from assets/icon.png; upload a 1024x500
  feature graphic on the site's #011710 green; upload at least four phone
  screenshots taken from the app.
- Ads declaration: "Yes, my app contains ads". Ad formats: rewarded and
  interstitial.
- Content rating questionnaire (IARC): category Game; cartoon or fantasy
  violence mild; no blood, no language, no sexual content, no gambling; no user
  interaction, no location sharing, no digital purchases.
- Data safety:
  - Does the app collect or share required user data types? Yes.
  - Device or other IDs (device/advertising ID): shared with third parties
    (Google AdMob), purpose Advertising or marketing, not optional.
  - App activity, other actions (ad views): collected and shared for Advertising
    or marketing.
  - Data is encrypted in transit: yes.
  - Users can request that data is deleted: no account exists; say no to
    account-based deletion (the save stays on the device and is removed by
    clearing app data).
- Developer website in the listing: https://swampbossfrog.com, so AdMob can
  verify https://swampbossfrog.com/app-ads.txt.
- New personal developer accounts need a closed test with 12 testers for 14 days
  before production.

## Ads and tracking notes

- Web: Google AdSense, non-personalized, with ads.txt at the site root.
- iOS and Android: Google AdMob, non-personalized (npa), with app-ads.txt at
  the site root; ADMOB_TESTING is true in src/ads.js until the apps are approved,
  then flip it to false so real ad units serve.
- No account, no analytics of our own, no App Tracking Transparency prompt.
