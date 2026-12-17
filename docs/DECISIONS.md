# Decisions log
Format: date - decision - why - alternatives rejected.

Append an entry only for real architectural decisions; leave the file unchanged
when a task made none.

- 2026-12-16 - Split the website and the maze game: Caddy serves `public/`
  directly with `file_server` and proxies only `/api/*` to the C++ game service
  (which keeps sessions, the Minitel device and the visit counter); the game
  page announces itself with `POST /api/minitel/visit` instead of the old
  `/game.html` pre-route hook - isolates hardware/backend failures from the
  static newspaper and removes static serving from C++ - rejected: two C++
  services (duplicated static/route code for little gain), keeping the
  monolith (the Dec 16 outage took the whole site down).
- 2026-12-16 - Flatten `pi-server/` into the repository root: project files
  (`CMakeLists.txt`, `src/`, `inc/`, `public/`, `tests/`, `docs/`, `cmake/`,
  `scripts/`, `systemd/`, `Makefile`, tool configs) live at the top level,
  with `.opencode/` and `AGENTS.md` as the only meta files; deployment paths
  become `/home/ilia/4l3a` - the repository is the project, so the extra
  `pi-server/` nesting served no purpose - rejected: keeping the nested
  folder and renaming the GitHub repo (paths stay confusing), symlinking the
  root to `pi-server/` (fragile tooling and Windows/git issues).
- 2026-12-16 - Single JSON content source per article: `public/articles/<slug>.json`
  holds the full text and preview count, and client-side `articles.mjs` renders
  both the article page and the front-page card from it - one place to edit
  and no duplicated copy - rejected: editing both HTML files by hand (drifts),
  a Python/Node build step generating static HTML (new tooling and deploy
  step; can be added later if no-JS/SEO matters).
- 2026-12-17 - Organise the repository by service folder: `web/` for the
  static site and `server/` for the C++ API/Minitel service plus the camera
  bridge; shared `docs/`, `systemd/` and `.opencode/` stay at the root and a
  root `Makefile` runs both gates - keeps each deployable unit's files
  together and makes the service boundaries visible - rejected: a separate
  `api/` folder (the API and Minitel hardware are one C++ process with shared
  session state, splitting would need a real service split), and separate
  camera/ folder (bridge script and its unit are small and live with server
  assets; can move later if it grows).
