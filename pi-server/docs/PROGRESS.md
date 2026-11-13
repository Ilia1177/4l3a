# Progress (update at end of every session)

## Current state
- Repository workflow is defined at the root (`AGENTS.md`, `.opencode/`);
  `pi-server/AGENTS.md` holds project-specific rules.
- `app_core`, `server`, and `app_tests` CMake targets build with C++20 and
  warnings-as-errors.
- GoogleTest/CTest is wired; 34 backend tests cover SessionManager,
  WordSanitizer, MazeCode, and MinitelController (with FakeMaze).
- Frontend helpers live in `public/session-utils.mjs`; 6 Node tests cover them.
- `src/minitel/Minitel1B_Hard.{h,cpp}` is treated as vendored: it is built into
  `minitel_platform` but excluded from project format/lint checks.
- `make check` runs format checks, clang-tidy, build, backend tests, frontend
  tests, and ASan/UBSan tests.
- Camera bridge (`scripts/camera_stream.py` + `systemd/camera-stream.service`)
  is operational on the Pi. On 2026-11-03 all three endpoints were verified
  read-only through Caddy at `https://4l3a.hazardous-editorial.net:30777`:
  `/camera/state` returned `"online": true` (640x480, 12 fps), `/camera/snapshot`
  returned a 35 KB 640x480 JPEG, and `/camera/stream` delivered ~46 frames
  (~1.6 MB) in a 4 s capture.
- The camera section of `README.md` now documents the `rpicam-vid` bridge and
  its three endpoints instead of `ustreamer`.
- Session 2026-11-07: working tree clean on branch `design`, latest commit
  `e3450b2 chore: add pi operations subagent`. No work was started; the
  session stopped for approval before the first next step.
- Session 2026-11-09: front page rebuilt as a monochrome newspaper: big
  scrolling "Hazardous Editorial" masthead ticker, dateline bar, lead story
  plus three briefs. Added `workshop.html`, `risoprint.html`,
  `last-news.html`, and `edition.html` (linked from the front page, with
  example copy). `game.html` was restyled to the same newspaper system; all
  element IDs used by `app.js` are unchanged and no JavaScript changed.
  The Pi service check was skipped because this session worked offline.
- Session 2026-11-09 (style pass): the masthead ticker is now white text on a
  solid black strip (sans-serif), paragraphs are auto-hyphenated, and every
  article is framed by a thick black rule with a square kicker marker and a
  slight print-like rotation. Game panels use the same thicker border.
- Session 2026-11-10 (front page grid): the front page is a single framed
  grid with no gaps: a full-width lead over three briefs, separated by one
  3px rule each (no doubled borders). The slight rotation now applies to the
  content inside each cell, so the shared rules stay straight.
- Session 2026-11-13: on screens up to 600px the front-page frame is
  full-bleed (negative page margins, side borders removed), so the article
  rules reach the page edge; the dateline and footer rules follow. Text keeps
  its cell padding and the larger breakpoints keep the framed gutter.
- Session 2026-11-13 (camera): `systemd/camera-stream.service` now sets
  1920x1080 at 10 fps and quality 80, and the game page frame is 16:9. The
  unit file was copied to the Pi checkout, but installing it into
  `/etc/systemd/system` and restarting needs sudo, which this session could
  not supply; the live service still runs 640x480 until those commands are
  run. Sensor and service enablement were verified over SSH.
- Verified on the Pi 2026-11-13: `camera-stream.service` is enabled,
  `ustreamer.service` is disabled and inactive, and the sensor is a Pi Camera
  v1 (OV5647, 5 MP; 640x480, 1296x972, 1920x1080 and 2592x1944 at 30 fps).
- `docs/SPEC.md` is still the unfilled template: there are no approved
  requirements, so new feature work is blocked until the user fills it in.
  Existing features predate the spec and have no written requirements.
- `docs/DECISIONS.md` has no entries yet.

## In progress
- (none)

## Next steps (ordered; take the first one)
1. Install the updated `camera-stream.service` on the Pi and restart it
   (`sudo install …`, `sudo systemctl daemon-reload`,
   `sudo systemctl restart camera-stream`), then verify 1920x1080 at 10 fps,
   temperature and smoothness. The live unit still runs 640x480 because the
   session had no sudo password.
2. Keep `systemd/Caddyfile` in sync with the deployed Caddyfile; the live host
   also serves `4l3a.hazardous-editorial.net`, which is absent from the copy in
   this repository.
3. Fill `docs/SPEC.md` with user-approved requirements (goal, requirements,
   API table, non-goals) so further feature work has an authoritative source.

## Known issues
- The camera bridge only implements `GET`; `HEAD` on any camera endpoint
  returns `501`, so health checks must use `GET`.
- The bridge has no watchdog: if `rpicam-vid` hangs, the blocking
  `proc.stdout.read()` never returns, so the process is not restarted and
  `/camera/state` reports `"online": false` with a stale last frame. Observed
  on 2026-11-13 after ~5 h of streaming; `systemctl restart camera-stream`
  recovers it.
- `app.js` updates the camera label from the `<img>` `load`/`error` events,
  which are unreliable for an endless MJPEG stream, so it can stay on
  "Connecting…" even when frames arrive.

## Unverified details
- Exact `rpicam-apps` / `librpicam-app1` versions on the Pi, and whether the
  earlier `generateConfiguration` undefined-symbol error is fixed by a package
  upgrade or no longer applies. The bridge is producing frames, so
  `rpicam-vid` works in the current setup.
- Real 1920x1080 throughput and bandwidth on the Pi (CPU, temperature, dropped
  frames) until the updated unit is installed and measured.

## Maintenance notes
- `make check` discovers `clang-tidy` on `PATH`, then through Homebrew LLVM
  (`brew --prefix llvm`). If neither is available, install it or pass an
  explicit `CLANG_TIDY=/path/to/clang-tidy`; the gate fails with an explicit
  message instead of silently skipping the lint.

## How to build / run
- `make build`, `make test`, `make test-frontend`, `make check`
