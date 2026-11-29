# Releasing Bible Study Coach to the app stores

Both release flows start the same way — build the web bundle and sync it
into the native projects:

```sh
npm run cap:sync
```

## Versioning (bump before every store upload)

| Where | Keys |
|---|---|
| `android/app/build.gradle` | `versionCode` (must increase every upload) + `versionName` |
| Xcode → App target → General | Version (marketing) + Build (must increase) |

## Android (Google Play)

One-time setup:

1. Generate an upload keystore — pick your own passwords and keep the
   keystore **outside the repo** (the repo volume is exFAT):
   ```sh
   keytool -genkeypair -v \
     -keystore ~/keystores/btc-upload.jks \
     -alias btc-upload -keyalg RSA -keysize 2048 -validity 10000
   ```
   Back it up somewhere safe. With Play App Signing (the default), Google
   holds the real signing key and this is only your upload key — but losing
   it still means a support ticket.
2. `cp android/keystore.properties.example android/keystore.properties`
   and fill in the paths/passwords. This file is gitignored — never commit it.
3. Create the app in the [Play Console](https://play.google.com/console)
   ($25 one-time) with package `com.acrogers.bibletriviacoach`.

Every release:

```sh
cd android
JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" \
  ./gradlew bundleRelease
```

The signed bundle lands at
`~/.gradle-builds/bible-trivia-coach/_app/outputs/bundle/release/app-release.aab`
(build outputs are redirected off the exFAT volume — see android/build.gradle).
Upload the `.aab` in Play Console → your app → Production (or Internal
testing first, recommended).

## iOS (App Store)

One-time setup:

1. Enroll in the [Apple Developer Program](https://developer.apple.com/programs/)
   ($99/yr) with the team already configured in the project (W4S9QQB434).
2. Create the app record in [App Store Connect](https://appstoreconnect.apple.com)
   with bundle ID `com.acrogers.bibletriviacoach`.

Every release — either use Xcode (Product → Archive → Distribute App), or
from the terminal:

```sh
xcodebuild -project ios/App/App.xcodeproj -scheme App \
  -configuration Release -destination 'generic/platform=iOS' \
  -archivePath ~/Library/Developer/Xcode/Archives/App.xcarchive archive

xcodebuild -exportArchive \
  -archivePath ~/Library/Developer/Xcode/Archives/App.xcarchive \
  -exportOptionsPlist ios/App/ExportOptions.plist \
  -exportPath ~/Library/Developer/Xcode/Archives/export
```

Upload the exported `.ipa` with Xcode's Organizer or
`xcrun altool`/Transporter. Run a TestFlight round before submitting for
review.

Every upload needs a build number App Store Connect hasn't seen for that
version, even if the earlier upload never shipped (1.2.7 (8) was rejected as
a "Redundant Binary Upload" and went out as (9)).

### App Store screenshots

Check the current list in App Store Connect (app → iOS version → Previews and
Screenshots) and Apple's
[screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications)
before each new set. As of Nov 2026 the version page shows four slots:
iPhone with Dynamic Island (medium), **iPhone Duo** (new), iPad 13″ and
Apple Watch Ultra 4. Other sizes are under "View All Sizes in Media Manager"
and scale from these if left empty. The sizes we capture (portrait unless
noted) are:

| Display | Size (px) | Simulator | Status |
|---|---|---|---|
| iPhone Duo, outer (folded) | 1398 × 2034 | iPhone Duo, folded | **New.** Required from April 2027 for apps built with the iOS 27.1 SDK; earns the "made for iPhone Duo" badge |
| iPhone Duo, inner (open) | 2853 × 2007 landscape (or 2007 × 2853) | iPhone Duo, open | **New**, same as above |
| iPhone, Dynamic Island, medium (6.3″) | 1206 × 2622 | iPhone 17 / 18 Pro | **Required** |
| iPhone, Dynamic Island, large (6.9″) | 1320 × 2868 | iPhone 18 Pro Max | Optional; scaled from Face ID large if missing |
| iPhone, Face ID, large (6.5″) | 1284 × 2778 or 1242 × 2688 | iPhone 14 Plus | Optional; scaled from 6.9″ if missing |
| iPad 13″ | 2064 × 2752 | iPad Pro 13-inch (M5) | **Required** (the app runs on iPad) |
| Apple Watch | e.g. 422 × 514 (Ultra 3/4) or 416 × 496 (Series 10–12) | Apple Watch sim | **Required** (the app ships a Watch app) |

Capture from a Release build without `NEXT_PUBLIC_LEARN_PREVIEW`, with the
status bar set to 9:41 and full battery
(`xcrun simctl status_bar <udid> override --time 9:41 --batteryState charged --batteryLevel 100`).
1–10 images per size, PNG or JPEG, no transparency. Sets live in
`store-assets/screenshots/<size>/`.

## Pre-submission checklist

- [ ] `npm run check` passes
- [ ] `npm run cap:sync` run after the last web change
- [ ] Version/build numbers bumped on the platform you're uploading
- [ ] Tested on a real device (haptics + notifications)
- [ ] Play data-safety / App Store privacy answers match
      `ios/App/App/PrivacyInfo.xcprivacy` and the privacy policy. Quiz
      analytics are off (`ANALYTICS_ENABLED=false`) and `/api/analytics`
      is retired (410 Gone), so no quiz results are collected.
- [ ] Store listing copy stays in the coach voice — warm, no guilt
