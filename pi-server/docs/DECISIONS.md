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
