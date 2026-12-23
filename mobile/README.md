# Kalia mobile app

The Expo app, a development build rather than Expo Go
([ADR-0094](../docs/adr/0094-the-mobile-app-is-expo-as-a-development-build-with-generated-native-projects-and-no-paid-service.md)).
Its shape is [architecture.md §5](../docs/architecture.md#the-mobile-app).

Code conventions are in [CONVENTIONS.md](CONVENTIONS.md), which loads with this README into every mobile session.

## Set up a Mac

Versions live in the files that pin them. Run `make mobile-doctor` after each
step: it names what is missing or wrong.

1. **Node** per [`.node-version`](../.node-version) and **Docker** Desktop.
2. **Xcode** per [`.xcode-version`](../.xcode-version): open it once to accept
   the licence, add a Simulator runtime, then `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`.
3. **CocoaPods:** `brew install cocoapods`.
4. **The Zulu JDK** per [`.java-version`](.java-version):
   `brew install --cask zulu@$(cat mobile/.java-version)`. Never in `JAVA_HOME`
   in your profile (the backend's JDK is [its own](../backend/README.md); [Traps](#traps--do-not-fix-these)); the targets set it.
5. **Android Studio:** `brew install --cask android-studio`, open it once, install
   the SDK pieces the doctor names and a **Pixel** AVD with the image it names.
6. **`ANDROID_HOME`,** in your profile: `export ANDROID_HOME=$HOME/Library/Android/sdk`
   and `export PATH=$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator`.
7. **`npm ci`** per checkout and after a lockfile change.

`ios/` and `android/` are generated: never edit them; delete them to start clean.

## Run the app

Start the stack first ([root README](../README.md#run-locally): `make stack-env`
in a worktree, which gives Metro its own port too, then `make up`), then check
the toolchain:

```bash
make mobile-doctor
make mobile-ios       # build the development build, run it on the iOS Simulator
make mobile-android   # the same on the Android emulator
```

Both start Metro detached, install, launch and **return**; extra `expo run` flags
go in `ARGS`: `make mobile-ios ARGS="--device 'iPhone 17e'"`.
Release targets: `mobile-ios-release`, `mobile-android-release`, `mobile-ios-device-release`.

- **iOS** reaches the Mac's `localhost` directly; **Android** gets `adb reverse` for the
  API's, Keycloak's and Metro's ports from this worktree's `.env` (Keycloak must be
  `localhost:<port>`, the issuer is pinned).

**Metro and builds never block a tool call.** `make mobile-metro-up` starts Metro
detached on this worktree's own `METRO_PORT` (8081 is Keycloak's: never type a
port), returning once `/status` answers or failing with the log's tail after
120 s; `make mobile-metro-down` stops only that one (after a mode switch: `down`,
then `up ARGS="--clear"`). `make mobile-start` is the foreground Metro for a
human's terminal. Waiting on anything else: [the worktree skill](../.claude/skills/worktree/SKILL.md#waiting-on-a-background-command).

Feed, Catalog, Cellar and Profile are tabs; the central Add action opens a sheet that points to the catalog. The Add form (`features/cellar/add/`) is built over what its owner passes in. A beer's page mounts it for that beer: the page's foot holds what the user holds of the beer (`GET /api/v1/cellar/holdings` with the beer's id, signed in only) and "Add bottles of …", which sets `useAddTarget` and opens the `/add-bottles-sheet` route over the page; the form sends `POST /api/v1/cellar/bottles` and waits for it, reads the cellar and what is held again on success and closes with a notice, and answers a `409`, a `404` or a `422` in place with nothing changed. The tab bar's Add action and a cellar entry's are [task 09](../docs/tasks/iteration-12/09-a-user-finds-a-beer-to-add-from-the-add-action-or-the-cellar.md)'s.
The signed-in Cellar reads `GET /api/v1/cellar` whole through `features/cellar/hooks/useCellar.ts` and sorts and narrows it on the phone; a pull down reads it again, and so does the app's return to the foreground once the data is older than the client's 60 seconds, but not a tab being focused. A row opens its entry, pushed inside the Cellar tab, which is drawn from that same read and asks for nothing of its own (`useCellarEntry`), so it opens with no signal and keeps showing what the list holds when a refresh fails. A failed first read shows the shared error state with its retry, and a failed refresh keeps the list with a notice that it may be out of date. The list is a virtualised `FlatList`, as the API bounds a cellar at 2,000 bottles ([task 19](../docs/tasks/iteration-12/19-a-cellar-has-a-size-limit-the-server-enforces.md)).
Signed-out Cellar and Profile open a sign-in sheet from their current context; credentials stay in the system browser
([ADR-0109](../docs/adr/0109-mobile-navigation-uses-four-tabs-and-a-central-add-action.md)). A beer is a sheet at `/beers/{id}`, over Catalog or over a cellar entry;
`kalia://beers/{id}` opens it signed out, and only `kalia://auth/callback` is rewritten.

### When it does not work

- **A build fails naming no version:** run `make mobile-doctor`.
- **`PluginError: Failed to resolve plugin for module "expo-…"`** or `Cannot find
  module`: `node_modules` is stale. `npm ci` at the root.
- **`pod install` encoding error:** by hand it needs `LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8`.
- **Red "could not connect to Metro" on Android** after launching from the
  emulator's home screen: reopen it with the deep link, using `METRO_PORT`:

  ```bash
  adb shell am start -a android.intent.action.VIEW -d "exp+kalia://expo-development-client/?url=http%3A%2F%2Flocalhost%3A<METRO_PORT>"
  ```

### Reading an installed build's errors

Read the device's own log ([ADR-0098](../docs/adr/0098-an-installed-builds-errors-are-read-from-the-devices-own-logs-and-a-crash-service-waits-for-a-second-user.md)):
`deviceLog.ts` writes a JSON line per failure. `Reference: <id>` on an error
screen is a traceId to grep in the backend's JSON log.

- **iPhone or Simulator:** Console.app, process `Kalia`, search `"level":"error"`; or
  `xcrun simctl spawn booted log stream --predicate 'process == "Kalia"'`.
- **Android:** `adb logcat '*:S' ReactNativeJS:V`; a native crash is in the unfiltered output.

## Install on an iPhone

1. **Sign in to Xcode with an Apple ID** (Settings > Accounts > **+**): its free
   **Personal Team** needs no program, card or Expo account; its limits are in
   [the backlog](../docs/tasks/backlog.md#mobile-client).
2. **Put the Team ID in this checkout's root `.env` only,** never in a commit, PR
   or message. It is the `OU` of the *Apple Development* certificate, not the
   value in parentheses after your name (no certificate: Accounts > Manage
   Certificates > **+** > Apple Development).

   ```bash
   security find-certificate -c "Apple Development" -p | openssl x509 -noout -subject
   echo 'KALIA_APPLE_TEAM_ID=<the OU value>' >> .env
   ```
3. **Trust and Developer Mode.** Connect the phone, unlock it, tap **Trust**;
   Settings > Privacy & Security > Developer Mode > on, restart, **Turn On**
   ([Expo's iPhone setup](https://docs.expo.dev/get-started/set-up-your-environment/?platform=ios&device=physical&mode=development-build&buildEnv=local)).
   Xcode > Window > Devices and Simulators should list it.
4. **Check the mode** ([ADR-0097](../docs/adr/0097-a-phone-reaches-the-stack-over-the-owners-tailnet-in-an-opt-in-phone-mode-where-one-origin-is-the-issuer.md)):
   by default the origins are `localhost`, the phone itself, so the app opens
   but neither signs in nor lists beers. Use [phone mode](#reach-the-stack-from-the-iphone).
5. **Build and install,** with the Apple ID still signed in to Xcode:

   ```bash
   make mobile-doctor ARGS=ios-device
   make mobile-ios-device
   ```

   The phone is checked before the prebuild and again before the install, and
   kept awake between; unplugged, the target fails in seconds. The
   `expo-dev-launcher` "Script has ambiguous dependencies" warning is harmless.
6. **Trust the developer on the phone.** A refused first launch is expected:
   Settings > General > VPN & Device Management > the Apple ID > **Trust**, then
   open Kalia, which shows the Expo development launcher.

### Reach the stack from the iPhone

Over your own Tailscale tailnet (ADR-0097); its and the Mac's names live in the
root `.env` alone.

1. **Install Tailscale** on the Mac ([`.tailscale-version`](../.tailscale-version))
   and the iPhone, in one account; enable Serve if `tailscale serve` prints a link.
2. **Turn phone mode on** with the Mac's *short* name, the first column of
   `tailscale status` (one word, not the display name):

   ```bash
   make phone-mode HOST=<the Mac's name from tailscale status>
   make mobile-doctor ARGS=phone
   ```

   The short name is required: ATS exempts single-label hosts, not `*.ts.net`.
   It replaces the machine's `tailscale serve` forwards with this stack's four
   ports, so turning another worktree on takes the phone over and prints the
   worktree it replaced; that worktree stays in phone mode but the phone no
   longer reaches it, and its `make phone-mode-off` leaves the new forwards alone.
3. **Start Metro with the origins cleared:** `make mobile-start ARGS="--clear"`.
4. **Open Kalia,** scan Metro's QR code or enter `http://<name>:<METRO_PORT>`;
   sign in as the seeded dev account, open Catalog, sign out.
5. **Turn it off** with `make phone-mode-off`. Switching changes the issuer, so
   the app signs in again.

In phone mode the Mac's browser signs in at `http://<name>:<WEB_PORT>`, the Android
emulator is refused (`mobile-android`, `mobile-e2e`) and the iOS Simulator needs a build made while it is on.

### A release build on the iPhone

No Metro, launcher or dev menu, but the Mac must be on with the stack up. Its
origins are fixed at build time, so it needs phone mode and refuses without it:

```bash
make mobile-doctor ARGS=phone
make mobile-ios-device-release
```

It installs over a development build, keeping the data. With Metro off, Kalia
opens to the app and Catalog lists beers. Changing the phone mode or name needs a rebuild.

### Re-signing after seven days

The install stops opening after seven days: rebuild with `make mobile-ios-device`,
the phone connected and `.env` in the mode to install. **Unobserved:** nobody
has watched an expiry or a re-sign ([the backlog](../docs/tasks/backlog.md#mobile-client)).

## Build variants, version and build number

A **development build** loads JavaScript from Metro, a **release build** has it
inside; both are built locally, origins inlined at build (EAS needs an Expo login, ADR-0094).

| Target | Variant | Origins it dials |
| --- | --- | --- |
| `make mobile-ios` | development, iOS Simulator | `localhost`; the tailnet host in phone mode |
| `make mobile-ios-release` | release, iOS Simulator | the same |
| `make mobile-ios-device` | development, iPhone | the tailnet host in phone mode; `localhost` otherwise, which on a phone is the phone |
| `make mobile-ios-device-release` | release, iPhone | the tailnet host; refuses without phone mode |
| `make mobile-android` | development, Android emulator | `localhost` through `adb reverse`; refuses in phone mode |
| `make mobile-android-release` | release, Android emulator | `localhost`; refuses in phone mode |

Every target prebuilds on every run, so a build never inherits the last one's
exception, origins or build number; `scripts/check-cleartext.mjs` checks the result.

**Cleartext HTTP has two allowed cases** ([ADR-0097](../docs/adr/0097-a-phone-reaches-the-stack-over-the-owners-tailnet-in-an-opt-in-phone-mode-where-one-origin-is-the-issuer.md)),
written by `plugins/withCleartextExceptions.js`; never `usesCleartextTraffic` or
`NSAllowsArbitraryLoads`, which the check fails:

- **Android:** `localhost` under `KALIA_E2E=1`, in a network security config that refuses plain HTTP elsewhere.
- **iOS:** the host in `KALIA_PHONE_HOST` in phone mode, an ATS exception for that host alone.

**The version is raised by hand** in `app.json`: patch for a fix a person would notice, minor a feature, major a break. **The build number is
never edited:** `app.config.js` derives it at prebuild. To require a build, read
its number on the Profile tab and run `make app-config IOS=<number>
ANDROID=<number>`: every earlier build is blocked
([ADR-0093](../docs/adr/0093-the-api-is-additive-only-while-an-app-is-installed-and-a-committed-spec-fails-a-breaking-diff.md)).

## Icon, splash and name

Rendered from `web/app/icon.svg`, never committed; `npm run assets --workspace
mobile` renders them before a hand prebuild. **After the mark, `app.json` or
`locales/` changes, run `npx expo prebuild --clean`** in `mobile/`
([Traps](#traps--do-not-fix-these)). Change the identifier `fi.kalia.app` only with the product owner.

## Test and checks

```bash
make mobile-lint   # ESLint (module boundaries and import order included; a warning fails) and strict tsc (it first generates the typed routes, `npm run typegen`)
make mobile-test   # Jest + React Native Testing Library, and the icon render test; no simulator
```

Neither needs Docker or a native build: `make verify-fast` runs them, and the
`mobile` CI job when [`scripts/ci-changes.mjs`](../scripts/ci-changes.mjs) says the change
reaches the app. Run the whole gate
([ADR-0046](../docs/adr/0046-edit-time-checks-and-one-verify-gate.md)).
How a test is written and named: [CONVENTIONS.md](CONVENTIONS.md#tests).

## Upgrade the Expo SDK

Dependabot ignores the SDK's set (the `ignore` list in
[`.github/dependabot.yml`](../.github/dependabot.yml)); a lone bump breaks the native
build, so they move one SDK at a time, per
[Expo's walkthrough](https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/):

```bash
(cd mobile && npm install expo@^NN.0.0)   # NN: the next SDK
(cd mobile && npx expo install --fix)     # every package onto that SDK's versions
(cd mobile && npx expo-doctor)
```

**`--fix` also moves `react` and `typescript`:** put them back, both follow the web
([ADR-0092](../docs/adr/0092-the-repository-is-plain-npm-workspaces-of-web-mobile-and-two-packages-that-ship-typescript-source.md)).

## End-to-end flow

```bash
node scripts/mobile-e2e.mjs install-maestro   # once: the pinned Maestro, checksum-verified, cached under ~/.cache/kalia
make mobile-e2e                               # starts and seeds the stack, then runs the flows on every platform this host has
```

It first replaces the seeded account's cellar with a known one through the API (`scripts/seed-cellar.mjs`), as a flow that reads the cellar needs. A flow that changes the cellar lives in `.maestro/writes/`: each runs after the reading flows, on a cellar seeded anew, so no flow sees another's bottles. Shared steps such as signing in are subflows under `.maestro/subflows/`, which Maestro does not run on its own.
It builds a release app and runs `.maestro/` on each platform present, failing
when none ran ([ADR-0096](../docs/adr/0096-mobile-unit-tests-run-on-jest-and-end-to-end-flows-on-maestro-with-android-the-only-ci-platform.md)).
`--platform ios|android` picks one; `KALIA_E2E_IOS_DEVICE` (default `iPhone 17`, or
a UDID) and `KALIA_E2E_AVD` pick the device. `maestro-output/` is gitignored.
`Infrastructure failure, not the app` in CI means re-run, not debug
([ci-playbook](../docs/ci-playbook.md#mobile-e2e-maestro-android)).

- **A flow** crosses a boundary Jest cannot (release build, stack, browser),
  prefers a test id, starts with `launchApp: clearState: true`, depends on no
  other flow, and **is confirmed to fail** against a build that breaks its check.

## Traps — do not "fix" these

- **`JAVA_HOME` in your profile:** the backend builds on its own JDK; the targets set it.
- **`prebuild` without `--clean`** keeps the old icon and splash after mark, `app.json` or `locales/` changes.
- **`expo install --fix` moves `react` and `typescript`:** put them back.
- **React's render-error `console.error`** is not scrubbed and carries absolute host paths.
- **The Mac's short MagicDNS name,** not `*.ts.net`: ATS exempts single-label hosts only.
- **`usesCleartextTraffic` or `NSAllowsArbitraryLoads`** opens every host.
