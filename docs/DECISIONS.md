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
