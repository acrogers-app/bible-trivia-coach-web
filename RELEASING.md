# Releasing Bible Study Coach (iOS, web/PWA, Android)

One product, one repo, three platforms. This file is the **app-specific** release
checklist and runbook. It sits under two portfolio documents and does not repeat them:

- `/Volumes/Nvme4TB/projects/docs/PRE_SUBMISSION_CHECKLIST.md`: App Store rules for every
  app (purchase verification, agreements, metadata guard, What's New freshness, screenshot
  coverage, App Privacy, age rating, Add for Review preflight, review contact
  `allen@webeuseful.com`, "Decisions that always need Allen"). **It wins on any conflict.**
- `/Volumes/Nvme4TB/projects/docs/APP_READINESS.md`: accessibility, security, privacy and
  procurement rows (with status values and evidence rules).

**Marks used below:** **[R]** required, **[C]** conditional (the condition is stated),
**[N/A]** not applicable to this app (with the reason), **[Owner]** a decision only Allen
(or counsel, where stated) makes. Claude never fills an [Owner] item, a store form, a
privacy answer, a legal claim or release copy by guessing.

## 0. Preflight stop rule (every platform, every release)

Do **not** submit, release, promote or deploy while any of these is true:

- An open blocker is listed in the release record (§1), including any [Owner] item
  without a recorded answer.
- A required [R] asset, field or form for that platform is missing or unverified.
- The binary/deployment has not been verified against the intended commit: the release
  record names the commit, and the build was made from a clean tree at that commit
  (`git archive <sha>` copy or clean worktree), with the version and build numbers and
  the bundled question banks checked inside the built artifact.
- The privacy policy, `PrivacyInfo.xcprivacy`, App Store privacy answers and Play data
  safety answers disagree with each other or with the code.

Commit, push, merge (merging to `main` deploys production), archive, upload, attach a
build, submit, release and changing availability each need Allen's explicit go-ahead.

## 1. Release record (copy for each release)

Keep it in the session notes or PR body. Fill only facts you observed.

```
Release: <platform> <version> (<build>)       Date:
Commit: <sha>  Branch:  Clean tree: yes/no   PR:
Artifact: <path>  sha256:  Signed by:         Verified against commit: yes/no (how)
Checks: tsc / lint / validate:questions / validate:topics / test:learn / build / cap:sync
Tested on: <SIMULATOR|DEVICE|BROWSER> <device, OS, pose, appearance, text size>
What's New (store): <approved text + approval date>    In-app popup: <changed? approved?>
Store forms re-checked: privacy / age rating / pricing / availability / review notes
Open blockers:
[Owner] decisions pending:
```

## 2. All platforms

### Versioning [R]

| Where | Keys | Rule |
|---|---|---|
| `ios/App/App.xcodeproj/project.pbxproj` | `MARKETING_VERSION`, `CURRENT_PROJECT_VERSION` (6 entries each: app, Watch app, complication, Debug/Release) | Build must be new for that version, even if an earlier upload never shipped (1.2.7 (8) was rejected as a "Redundant Binary Upload") |
| `android/app/build.gradle` | `versionCode` (must increase every upload), `versionName` | |
| `package.json` | `version` | Bump for significant releases (CLAUDE.md) |
| `src/lib/gameFx.ts` | `APP_VERSION` (= marketing version); `WHATS_NEW_VERSION` only when the popup text changes | In-app popup, §2. Not the store text |
| `CHANGELOG.md` | new entry | |

### Code and clean tree [R]

- [ ] `git status` clean apart from the intended release changes; never `git add .`.
- [ ] Build from a clean copy of the release commit (the worktree may lack packages).
- [ ] `npm ci`, `npx tsc --noEmit`, `npm run check` (lint, build, `validate:questions`,
      `validate:topics`, `test:learn`): record counts, including warnings.
- [ ] `npm run cap:sync` after the last web change (runs `build:mobile`, the static export).
- [ ] Release builds have no `NEXT_PUBLIC_LEARN_PREVIEW`; hidden family lessons stay hidden.

### Launch screen and navigation [R]

- Native app (iOS/Android shell): opens on **`/play`** (header + Play / Learn / Read /
  Settings bar). `src/components/NativeLaunchRedirect.tsx` sends an exact `/` to `/play`
  inside Capacitor only.
- Website: `/` is the marketing page. Installed PWA: opens `start_url` from
  `public/manifest.webmanifest` (currently `/play`).
- [ ] Check after every release build: cold launch of a fresh install, relaunch, a tab
      round trip, and a Back control (Privacy or Child Safety) in the app; `/` in a browser.

### In-app "What's New" popup [C: when the release has user-facing news]

- `WhatsNewModal` in `src/app/play/page.tsx`, iOS app only. Seen state is localStorage
  `bible-whats-new-seen`, an exact match on `WHATS_NEW_VERSION`; every device (new installs
  included) sees each new value once.
- [ ] Text matches this release's verified changes, or the popup is removed. **[Owner]**
      approves the wording. It is separate from the store "What's New" fields.

### Privacy and policy pages [R]

- [ ] `/privacy` and `/safety` match current behavior on every platform. Effective date set
      only when the publish gate in `src/app/privacy/page.tsx` is cleared. **[Owner/counsel]**
      for controller identity, children's privacy, sale/sharing, retention and deletion.
- [ ] `ios/App/App/PrivacyInfo.xcprivacy`, App Store privacy answers and Play data safety
      agree with the policy and the code. Never "Data Not Collected" while that is unsettled.

## 3. iOS / iPadOS / watchOS (App Store)

Follow `PRE_SUBMISSION_CHECKLIST.md` §0–§3 in full. App-specific items:

| Item | Mark | Notes |
|---|---|---|
| Xcode/SDK minimum | [R] | Check Apple's "Upcoming requirements" page each release (source 6) |
| Signing | [R] | Apple Distribution, team W4S9QQB434, for app, Watch app and complication; `codesign --verify --deep --strict` |
| Export compliance | [R] | `ITSAppUsesNonExemptEncryption = false` is in `Info.plist`; re-check if networking or crypto changes (source 8) |
| Screenshots | [R] iPhone, iPad (app runs on iPad), Apple Watch (ships a Watch app) | Current sizes and slots only from Apple's spec page and the version page (source 1). Duo slot: [Owner] per portfolio §2a; any Apple deadline for it is UNVERIFIED |
| App previews | [C] optional | Source 1 |
| Name, subtitle, category, privacy policy URL, content rights | [R] (subtitle optional) | App Information (source 2) |
| Description, keywords, support URL, copyright | [R] | Read against this release's diff (portfolio §2) |
| Promotional text, marketing URL | [C] optional | Required status of promotional text: UNVERIFIED |
| What's New (store) | [R] for every update | [Owner] approves exact text; no emoji |
| Age rating questionnaire | [R] | [Owner] answers; no `null` answers (portfolio §2e) |
| App Privacy (nutrition label) | [R] | [Owner/counsel]; see §2 Privacy |
| Pricing and availability | [R] | [Owner]; never change availability without Allen |
| In-app purchase `com.webeuseful.BibleTriviaCoach.pro` | [C] when the IAP or purchase code changed | Purchase verification on file (portfolio §0); Restore Purchases present (Guideline 3.1.1) |
| Kids Category / "Made for Kids" | [N/A] unless Allen opts in | Not in the Kids Category. Opting in is [Owner] and can't be undone after approval (source 2); then Guideline 1.3 applies |
| Sign-in info for review | [N/A] | No accounts |
| Account deletion (5.1.1(v)) | [N/A] | No accounts |
| App Review contact and notes | [R] | Contact `allen@webeuseful.com`; notes rewritten for this version (no stale text) |
| TestFlight What to Test | [R] before external testing | Internal group first; external builds go through Beta App Review (source 7) |
| Build selection | [R] | Attach only the build whose artifact matches the release commit (§0) |
| Submission | [Owner] | Release type is Allen's choice |
| After submission | [R] | Status is "Waiting for Review"; record the submission ID; after release, install from the App Store, cold launch, check `/play`, Privacy, Restore, Watch |

Build commands:

```sh
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS' -archivePath <archive> archive
xcodebuild -exportArchive -archivePath <archive> \
  -exportOptionsPlist ios/App/ExportOptions.plist -exportPath <export dir>
```

Simulator check builds need a specific simulator (`-destination 'id=<udid>'`). A
generic iOS Simulator destination tries to build the Watch complication for iOS and fails.
Upload with Transporter or Xcode Organizer.

Screenshot capture: Release build without `NEXT_PUBLIC_LEARN_PREVIEW`, status bar set with
`xcrun simctl status_bar <udid> override --time 9:41 --batteryState charged --batteryLevel 100`.
Sets live in `store-assets/screenshots/<size>/`. Displays we capture (sizes from source 1,
not hard-coded here): iPhone Dynamic Island medium [R], iPhone large [C, scaled if empty],
iPad 13-inch [R], Apple Watch [R], iPhone Duo outer and inner [Owner, see above].

## 4. Web and PWA (biblestudy.webeuseful.com)

| Item | Mark | Notes |
|---|---|---|
| Deploy path | [R] | Merge to `main` auto-deploys production. [Owner] go-ahead. Never `vercel deploy --prod` |
| Deployment budget | [R] | 100 per 24 h; check before exceeding 80 (CLAUDE.md) |
| Preview check | [R] | Check the Vercel preview of the PR before merging |
| Post-deploy screenshots | [R] for UI changes | CLAUDE.md "After Every UI-Affecting Deploy": play, settings, day picker, By Book; dark and light; 390 and 768 px |
| Backend-only changes | [C] | Report "backend-only, no visual change" plus functional proof (curl/API) |
| Manifest installability | [R] | `public/manifest.webmanifest`: `name`/`short_name`, `icons`, `start_url`, `display` (source 15) |
| Service worker cache | [C] when cached assets change | Bump the cache name |
| What's New | [N/A] | No store text. `CHANGELOG.md` entry instead |
| Stripe (web Pro) | [C] when checkout code changes | Shared Stripe account rules in CLAUDE.md; `metadata.app = "bible"` allowlist |
| After deploy | [R] | Confirm a deployment exists for the commit; `/` marketing, `/play`, `/privacy`, `/safety` load; `/api/analytics` returns 410 |

## 5. Android (Google Play)

Current state: package `com.acrogers.bibletriviacoach`, free tier only (Pro purchase UI
gated off), `targetSdkVersion 36`, `versionName 1.0.2` / `versionCode 5`.

| Item | Mark | Notes |
|---|---|---|
| Target API level | [R] | Check Google's current deadline each release (source 12) |
| Android App Bundle + Play App Signing | [R] | Upload key outside the repo (setup below) |
| Store listing: icon, feature graphic, phone screenshots, short and full description | [R] | Specs only from source 10. Tablet screenshots [C] |
| Privacy policy URL | [R] | Same policy as iOS (§2) |
| Data safety form | [R] for any non-internal track | [Owner/counsel]; must match the policy (source 11) |
| Ads declaration | [R] | No ads |
| Target audience and content / Families policy | [R] | [Owner]: if children are in the target audience, the Families policy applies (source 11) |
| Content rating (IARC) | [R] | [Owner] answers |
| App access | [N/A] | No sign-in |
| Release notes ("What's new") | [R] per release | [Owner] approves; length limit on source 13 |
| Testing track | [R] | Internal first. [C] personal accounts created after 13 Nov 2023 need a closed test with the required testers and days before production (source 13) |
| Rollout | [Owner] | Staged or full; managed publishing preferred |
| After release | [R] | Install from Play, cold launch, check `/play`, Privacy, offline Read |

One-time setup:

1. Generate an upload keystore with your own passwords and keep it **outside the repo**
   (the repo volume is exFAT):
   ```sh
   keytool -genkeypair -v \
     -keystore ~/keystores/btc-upload.jks \
     -alias btc-upload -keyalg RSA -keysize 2048 -validity 10000
   ```
   Back it up. With Play App Signing, Google holds the app signing key; this is only your
   upload key, but losing it still means a support ticket.
2. `cp android/keystore.properties.example android/keystore.properties` and fill in the
   paths and passwords. The file is gitignored; never commit it.

Every release:

```sh
npm run cap:sync
cd android
JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" \
  ./gradlew bundleRelease
```

The bundle lands at
`~/.gradle-builds/bible-trivia-coach/_app/outputs/bundle/release/app-release.aab`
(build outputs are redirected off the exFAT volume; see `android/build.gradle`).

## 6. Sources (official pages, checked 2026-11-30)

Re-read these before each release; requirements and sizes change. "UNVERIFIED" above
means the official page did not confirm the point when checked.

Apple
1. Screenshot specifications: https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications
   · App previews: https://developer.apple.com/help/app-store-connect/reference/app-preview-specifications
2. App information: https://developer.apple.com/help/app-store-connect/reference/app-information/app-information
   · Platform version information: https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information
   · Required, localizable and editable properties: https://developer.apple.com/help/app-store-connect/reference/required-localizable-and-editable-properties
3. App Privacy details: https://developer.apple.com/app-store/app-privacy-details/
   · Privacy manifest: https://developer.apple.com/documentation/bundleresources/privacy-manifest-files
   · Required-reason APIs: https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api
4. Age ratings: https://developer.apple.com/help/app-store-connect/reference/age-ratings-values-and-definitions
5. Pricing and availability: https://developer.apple.com/help/app-store-connect/reference/pricing-and-availability/app-pricing-and-availability
   · Submit an in-app purchase: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase
6. Upcoming requirements (SDK minimums): https://developer.apple.com/news/upcoming-requirements/
7. TestFlight: https://developer.apple.com/help/app-store-connect/test-a-beta-version/overview-of-testflight
   · Test information: https://developer.apple.com/help/app-store-connect/test-a-beta-version/provide-test-information
8. Submitting for review: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/overview-of-submitting-for-review
   · Choose a build: https://developer.apple.com/help/app-store-connect/manage-builds/choose-a-build-to-submit
   · Export compliance: https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance
9. App Review Guidelines (1.3 Kids, 2.3.8, 3.1.1, 5.1.1, 5.1.4): https://developer.apple.com/app-store/review/guidelines/

Google
10. Store listing assets: https://support.google.com/googleplay/android-developer/answer/9866151
11. App content (privacy policy, ads, target audience, content rating): https://support.google.com/googleplay/android-developer/answer/9859455
    · Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
    · Target audience: https://support.google.com/googleplay/android-developer/answer/9867159
    · Families policy: https://support.google.com/googleplay/android-developer/answer/9893335
    · Content rating: https://support.google.com/googleplay/android-developer/answer/9859655
12. Target API level: https://support.google.com/googleplay/android-developer/answer/11926878
13. Release notes: https://support.google.com/googleplay/android-developer/answer/9859348
    · Testing tracks: https://support.google.com/googleplay/android-developer/answer/9845334
    · New personal account testing: https://support.google.com/googleplay/android-developer/answer/14151465
14. Play App Signing: https://support.google.com/googleplay/android-developer/answer/9842756
    · App bundles: https://developer.android.com/guide/app-bundle

Web
15. Installable PWAs: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
    · `start_url`: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/start_url
