# DCS HOTAS Configurator

Build [DCS World](https://www.digitalcombatsimulator.com/) control profiles in your browser — without the in-game controls menu. Detect your HOTAS, press the control you want for each action, and export `.diff.lua` files that DCS can import.

> **Status:** MVP. Aircraft: **F/A-18C Hornet**. Controllers: **Virpil Constellation ALPHA (MongoosT-50CM3)** + **VPC MT-50CM3 Throttle**. Runs **100% client-side** (no backend, no accounts).

---

## Features

- **Live controller detection** via the browser Gamepad API — buttons, axes, and hats, with a live press/axis visualizer (`/devices`).
- **Press-to-bind** workflow: click *Assign*, move a control, done. Reassign or clear anytime.
- **Searchable action catalog** with categories, *required-only* and *unbound-only* filters, and a completion progress bar.
- **Conflict detection**: duplicate inputs on the same device and required-but-unbound actions are highlighted.
- **Axis calibration**: invert, deadzone, saturation, and curvature with a live curve preview.
- **DCS export**: per-device `.diff.lua` generation in DCS's exact format, bundled as a zip with install + rename instructions.
- **Local persistence**: profiles are saved in your browser (localStorage). No data leaves your machine.

## Tech stack

- **Next.js 16** (App Router, static export) · **React 19** · **TypeScript** (strict)
- **Tailwind CSS** + **shadcn/ui**-style components · **lucide-react** icons
- **Zustand** for state · **JSZip** for export bundles
- **Vitest** + Testing Library · **ESLint 9** (flat config) · **pnpm**

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

Other scripts:

```bash
pnpm typecheck    # tsc --noEmit
pnpm lint         # eslint .
pnpm test         # vitest run
pnpm build        # static export to ./out
```

> The first `pnpm install` builds a few native deps (`esbuild`, `sharp`, `unrs-resolver`). They are pre-approved in `pnpm-workspace.yaml`.

## How DCS bindings work (and what we generate)

DCS stores per-aircraft, per-device bindings as Lua "diff" files:

```
Saved Games/DCS/Config/Input/<Aircraft>/joystick/<Device Name> {GUID}.diff.lua
```

- The F/A-18C folder is `FA-18C_hornet`.
- Each file returns a table with `axisDiffs` and `keyDiffs`, storing only the **differences** from the module default.
- Action identifiers (e.g. `d3003pnilu3003cd13vd1vpnilvu0` for *Weapon Release*, `a2001cdnil` for *Pitch*) come from the module's `default.lua`. Our F/A-18C catalog uses **real, verified** command IDs.

### The GUID caveat

Browsers **cannot** read the DCS device GUID (it differs from the browser's device id and is assigned per device per USB port). So exports use a **placeholder GUID** and ship with a `README-IMPORT.txt` that walks you through renaming each file to match your system. This is the documented "best-effort" workflow and is intentional.

## Browser Gamepad API notes

- Works in Chromium (Chrome/Edge) and Firefox over HTTPS; Safari support is weaker.
- A device only appears **after its first input** — press a button to wake it.
- There are no input events; the app polls each animation frame and diffs state to detect presses.
- Axis identity isn't standardized across drivers, so axis→DCS-key mappings are sensible defaults you confirm on the calibration screen.

## Project structure

```
app/                     Next.js routes (/, /devices, /configure)
components/
  ui/                    shadcn/ui-style primitives
  devices/               live gamepad visualizer + capture tester
  binding/               action catalog, action row, axis calibration
  profile/               setup, header/progress, device bar, export dialog
hooks/                   gamepad manager, capture, hydration hooks
lib/
  gamepad/               polling manager, detection, hat decoder
  dcs/                   keys, lua serializer, export builder, axis curve
  bindings/              binding engine + conflict detection
  repositories/          ProfileRepository (localStorage impl)
state/                   Zustand profile store
data/                    aircraft catalog (F/A-18C) + controller defs
types/                   shared TypeScript types
tests/                   Vitest unit + golden tests
```

## Architecture highlights

- **Data-driven core.** Aircraft actions and controllers are plain data; the engine, UI, and exporter are generic, so new aircraft/controllers are mostly new data.
- **Pure logic, testable.** Detection, binding engine, Lua serializer, and the axis curve are pure functions with unit + golden tests.
- **Repository abstraction.** Persistence sits behind `ProfileRepository`; a future cloud backend can implement the same interface without UI changes.

## Deployment (GitHub Pages)

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds a static export (with `basePath` set to the repo name) and publishes `./out` to GitHub Pages. Enable **Settings → Pages → Source: GitHub Actions** once.

## Roadmap

Community/shared/rated profiles · import existing DCS profiles · multiple profiles per aircraft · SVG controller art with click-to-bind · VR layouts · printable reference sheets · auto-scraped full command catalogs from `default.lua` · cross-version diffing/migration · localization · install helper.

## Disclaimer

Open-source and **not affiliated with Eagle Dynamics**. Always back up your DCS `Config/Input` folder before importing files.

## License

[MIT](./LICENSE)
