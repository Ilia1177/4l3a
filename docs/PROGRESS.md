# Progress (update at end of every session)

## Current state
- Repository workflow and project rules live in `AGENTS.md`; services live in
  `web/` (static site) and `server/` (C++ API + Minitel + camera bridge),
  split out of the root layout on 2026-12-17.
- `app_core`, `server`, and `app_tests` CMake targets build with C++20 and
  warnings-as-errors.
- GoogleTest/CTest is wired; 36 backend tests cover SessionManager,
  WordSanitizer, MazeCode, and MinitelController (with FakeMaze).
- Frontend helpers live in `web/session-utils.mjs` and `web/articles.mjs`;
  13 Node tests in `web/tests/frontend/` cover them and the article JSON files.
- `server/src/minitel/Minitel1B_Hard.{h,cpp}` is treated as vendored: it is
  built into `minitel_platform` but excluded from project format/lint checks.
- `make check` at the root runs the `server/` gate (format, clang-tidy, build,
  backend tests, ASan/UBSan) and the `web/` gate (Biome, Node tests).
- Camera bridge (`server/scripts/camera_stream.py` +
  `systemd/camera-stream.service`) is operational on the Pi. On 2026-11-03 all
  three endpoints were verified
  read-only through Caddy at `https://4l3a.hazardous-editorial.net:30777`:
  `/camera/state` returned `"online": true` (640x480, 12 fps), `/camera/snapshot`
  returned a 35 KB 640x480 JPEG, and `/camera/stream` delivered ~46 frames
  (~1.6 MB) in a 4 s capture.
- As of 2026-12-14 the camera and site are served only through Caddy at
  `https://www.hazardous-editorial.net/camera/…`; nothing listens on port
  30777 any more and `4l3a.duckdns.org` fails the TLS handshake, so the
  2026-11-03 URL above is historical.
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
- `docs/DECISIONS.md` records the website/game service split and the
  single-JSON article content source (2026-12-16).
- Article content lives in `web/articles/<slug>.json` and is rendered into
  both the article pages and the front-page cards by `web/articles.mjs`
  (entry scripts `web/article-page.js` and `web/front-page.js`). Frontend Node
  tests include article validation/preview tests.
- Session 2026-12-14 (camera 1080p): the updated `camera-stream.service` was
  already installed in `/etc/systemd/system`, byte-identical to the repo copy,
  and the live service had been running 1920x1080 @ 10 fps, quality 80 since
  2026-12-08. It had stopped producing frames again (last frame 9.2 h old,
  `"online": false`), matching the watchdog issue; `systemctl restart
  camera-stream` recovered it. After the restart: `/camera/state` reports
  online at 1920x1080, `/camera/snapshot` returns a 58 KB 1920x1080 JPEG, and
  `/camera/stream` delivered 61 frames in 6.1 s (~10 fps) through Caddy.
  `rpicam-vid` used ~33% CPU, the bridge ~1%, temperature was 33.6 °C and
  `vcgencmd get_throttled` returned 0x0.
- Session 2026-12-14 (design): the front page opens with an italic standfirst
  paragraph that introduces the studio. It sits above the framed grid, so it
  carries no black outline, and is followed by the framed lead and briefs.
- Session 2026-12-16 (outage): the site returned 502 because `pi-server`
  failed with `203/EXEC`: the `server` binary was missing. The 2026-12-14
  `build/` tree had been configured as root and left without a binary.
  Rebuilt the deployed checkout (`6e8fb0d`) into a fresh ilia-owned `build/`;
  the old root-owned tree was moved to `/home/ilia/pi-server-build.root` and
  still needs `sudo rm -rf` (sudo required a password in this session).
  `pi-server` restarted on its own once `build/server` existed; `/`, all
  static pages, and `/camera/state` return 200.
- Session 2026-12-16 (workshop photo): the workshop article and the front-page
  lead story now show the grayscale hero photo (`public/img/workshop1.jpg`,
  resized to 1600x584 and stripped of EXIF), with a mono caption. On the
  article it sits between the meta line and the body; on the front page it
  sits above the three-column body. The raw 10 MB original stays in
  `img/`, which is gitignored.
- Session 2026-12-16 (service split): the website and the maze game are now
  separate services. `pi-server` is API-only (`/api/*`, port 8080); it no
  longer mounts `public/` and the `/game.html` pre-route hook moved to
  `POST /api/minitel/visit`, called by `app.js` on page load. Caddy serves
  `public/` with `file_server`, proxies `/api/*` to `127.0.0.1:8080` and
  `/camera/*` to `127.0.0.1:8081`, and redirects the apex host to `www`.
  Not deployed yet: the live Caddyfile needs root, and `/home/ilia` is mode
  `700` so the `caddy` user must be granted traverse (`setfacl -m u:caddy:x`
  or `chmod o+x`). Deploy Caddy first, then rebuild/restart `pi-server`.
- Session 2026-12-16 (split deployed): `/home/ilia` was made traversable
  (`drwx-----x`), `pi-server` was rebuilt and restarted with the API-only
  binary, and Caddy was reloaded from the new routing config via the admin
  API. A `4l3a.duckdns.org`-only Caddyfile had briefly been written to
  `/etc/caddy/Caddyfile`, breaking TLS for `www.hazardous-editorial.net`
  (`SSL_ERROR_INTERNAL_ERROR_ALERT`); loading the repo Caddyfile fixed it.
  Verified live: `/`, `/workshop.html`, `/game.html`, `/style.css`,
  `/img/workshop1.jpg`, `/api/status`, `/camera/state`, and
  `POST /api/minitel/visit` return 200; apex redirects with 301.
- Caveat: `/etc/caddy/Caddyfile` on disk is still the stale duckdns copy, so
  a Caddy restart or reboot will revert the routing until the repo Caddyfile
  is copied over it with sudo.
- Session 2026-12-16 (flatten): `pi-server/` was flattened into the repository
  root (`git mv`, history kept): `CMakeLists.txt`, `Makefile`, `cmake/`,
  `src/`, `inc/`, `tests/`, `public/`, `scripts/`, `systemd/`, `docs/`,
  `README*.md`, `.clang-format`, `.clang-tidy` and `compile_commands.json`.
  `.gitignore` was merged at the root (ignored raw photo moved to `img/`),
  `pi-server/AGENTS.md` was merged into the root `AGENTS.md`, the tracked
  `inc/.DS_Store` was dropped, and stale local `build/` trees were moved out
  of the tree. OpenCode commands/agent, README, systemd units and the
  Caddyfile now point at `/home/ilia/4l3a`; the Pi deployment itself still
  needs sudo.
- Session 2026-12-16 (single-source articles): each article's full text now
  lives in `public/articles/<slug>.json` (`workshop`, `risoprint`,
  `last-news`, `edition`). `public/articles.mjs` loads and validates the JSON
  and hydrates the article pages (`article-page.js`, `data-article="<slug>"`)
  and the front-page cards (`front-page.js`, `data-story="<slug>"`), using the
  first `previewParagraphs` paragraphs as the preview. The HTML pages now
  contain only skeleton slots; tests cover validation, preview slicing and
  all four content files. The workshop photo data lives in the JSON too and is
  rendered from the same place.
- Session 2026-12-16 (workshop sections): articles support an optional
  `sections` array (`title` + `description`) rendered as `<section>` blocks
  with `<h2>` headings on the article page. `workshop.json` now has a short
  intro in `body` (used for the front-page preview) plus four workshop
  sections while keeping its `figure`. The other article pages have the empty
  `.article__sections` container ready for future sections.
- Session 2026-12-17 (preview columns): the front-page lead body now sets
  `data-preview-columns` from the preview paragraph count (`articles.mjs`
  `previewColumnCount`), and CSS collapses it to 1 or 2 columns when the
  preview has 1 or 2 paragraphs; 3+ keeps the existing 3-column layout
  (responsive rules still reduce it on narrow screens). Previously
  `previewParagraphs: 1` still flowed one paragraph through three columns.
- Session 2026-12-17 (service folders): the root was reorganised into one
  folder per service: `web/` holds the static site (pages, article JSON, JS,
  CSS, images, frontend tests) and `server/` holds the C++ API, Minitel code
  and camera bridge (`src/`, `inc/`, `tests/`, `scripts/`, `cmake/`,
  `third_party/`, build files and C++ tool configs). A root `Makefile`
  delegates `make check` to `server/` and `web/`; `docs/`, `systemd/` and
  `.opencode/` stay shared at the root. Caddy root and systemd paths now point
  at `/home/ilia/4l3a/web` and `/home/ilia/4l3a/server/build`.

## In progress
- (none)

## Next steps (ordered; take the first one)
1. Deploy the service-folder layout on the Pi (needs sudo): pull the repo at
   `/home/ilia/4l3a`, copy `systemd/Caddyfile` to `/etc/caddy/Caddyfile`
   (its `root` is now `/home/ilia/4l3a/web`), copy the two units
   (`pi-server.service`, `camera-stream.service`) to `/etc/systemd/system/`
   for the new `/home/ilia/4l3a/server` paths, `sudo systemctl daemon-reload`,
   configure and build a fresh ilia-owned `/home/ilia/4l3a/server/build` as
   `ilia`, then reload Caddy and restart both services.
2. Clean up the leftover root-owned tree: `sudo rm -rf
   /home/ilia/pi-server-build.root`.
3. Add a watchdog to `server/scripts/camera_stream.py`: if no frame arrives for a few
   seconds while `rpicam-vid` is running, kill and restart it, so the bridge
   recovers from the hang seen on 2026-11-13 and again on 2026-12-14 instead of
   needing `systemctl restart camera-stream`. Cover it with a test.
4. Fill `docs/SPEC.md` with user-approved requirements (goal, requirements,
   API table, non-goals) so further feature work has an authoritative source.

## Known issues
- The camera bridge only implements `GET`; `HEAD` on any camera endpoint
  returns `501`, so health checks must use `GET`.
- The bridge has no watchdog: if `rpicam-vid` hangs, the blocking
  `proc.stdout.read()` never returns, so the process is not restarted and
  `/camera/state` reports `"online": false` with a stale last frame. Observed
  on 2026-11-13 after ~5 h of streaming and again on 2026-12-14 after ~6 days
  (last frame 9.2 h old); `systemctl restart camera-stream` recovers it.
- `app.js` updates the camera label from the `<img>` `load`/`error` events,
  which are unreliable for an endless MJPEG stream, so it can stay on
  "Connecting…" even when frames arrive.

## Unverified details
- Exact `rpicam-apps` / `librpicam-app1` versions on the Pi, and whether the
  earlier `generateConfiguration` undefined-symbol error is fixed by a package
  upgrade or no longer applies. The bridge is producing frames, so
  `rpicam-vid` works in the current setup.
- Whether the 1080p hang correlates with heat, USB/network activity or simply
  uptime; the 2026-12-14 restart had temperature at 33.6 °C with no throttling,
  so thermal stress was not the trigger.

## Maintenance notes
- `make check` discovers `clang-tidy` on `PATH`, then through Homebrew LLVM
  (`brew --prefix llvm`). If neither is available, install it or pass an
  explicit `CLANG_TIDY=/path/to/clang-tidy`; the gate fails with an explicit
  message instead of silently skipping the lint.
- The Pi build tree `/home/ilia/4l3a/server/build` must stay owned by
  `ilia`: configure and build as `ilia`, never with `sudo`. A root-owned tree
  cannot be rebuilt or extended by the service user and broke the site on
  2026-12-16.

## How to build / run
- Root `Makefile`: `make build`, `make test`, `make test-frontend`, `make check`
  (delegates to `server/` and `web/`).
