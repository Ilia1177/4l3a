# Repository instructions

This file is authoritative for the repository-wide workflow, project
architecture, conventions and quality requirements.

## Layout
Each service has its own folder:
- `web/` - static website (vanilla HTML + JavaScript ES modules + CSS, article
  JSON, images), served directly by Caddy.
- `server/` - C++20 API + Minitel service and the camera bridge:
  `server/src/` (`server/src/services/` = logic with no httplib types),
  `server/inc/`, `server/tests/` (C++ tests), `server/scripts/` (camera
  bridge), `server/cmake/`, `server/third_party/`, `server/CMakeLists.txt`
  and `server/Makefile`.
- `docs/` - spec, progress and decisions log.
- `systemd/` - deployment units and the Caddyfile.
- `.opencode/` - OpenCode commands, agents and skills, discovered from the
  repository root.
- Root `Makefile` runs the `server/` and `web/` quality gates.

## Stack
- Backend: C++ (C++20), CMake, no heavy frameworks. Frontend: plain HTML +
  JavaScript (ES modules) + CSS. No frontend framework, no bundler.
- HTTP server: cpp-httplib (vendored in
  `server/third_party/httplib/httplib.h`, never edit it). Caddy serves the
  static files from `web/` and proxies only `/api/*` and `/camera/*` to the
  server.
- Do not add dependencies without asking. Prefer the standard library.

## Session protocol (MANDATORY)

### Start
1. Read `docs/SPEC.md`, `docs/PROGRESS.md` and `docs/DECISIONS.md`. `SPEC.md`
   is a template: never invent requirements, ask the user if it is unfilled.
2. Load the relevant skill from `.opencode/skills/` before coding.
3. Run `git status` and `git log --oneline -10`.
4. Identify existing uncommitted changes. Never overwrite or commit unrelated
   user changes.

### Work
1. Work on ONE task at a time, selected from "Next steps" in
   `docs/PROGRESS.md`.
2. Follow the `testing` and `code-review` skills.
3. Do not start another task until the current one is completed.

### Finish (MANDATORY)
A task is NOT complete until it has been committed.

1. From the repository root, run `make check` (runs `make -C server check`
   and `make -C web check`). clang-tidy is discovered on `PATH` or through
   Homebrew LLVM; override it with
   `make -C server CLANG_TIDY=/path/to/clang-tidy check` if needed.
2. Fix all failures. Never bypass quality gates.
3. Perform a final code review.
4. Update `docs/PROGRESS.md`.
5. Update `docs/DECISIONS.md` if an architectural decision was made.
6. Run `git status` and inspect the complete diff.
7. Stage ONLY files belonging to the current task.
8. Create a conventional commit.
9. Verify the commit with `git log -1 --oneline`.
10. Verify the working tree with `git status`.

Never push.

If tests fail, do not commit.
If Git refuses to commit, explain the exact error.
Never report a task as completed without verifying its commit.

## Quality gates
- From the repository root, `make check` runs the server gate (format check +
  lint + build with warnings as errors + C++ tests + sanitizers) and the web
  gate (Biome format/lint + Node tests). It must pass before any commit.
- Every new behavior gets a test. Bug fix = a failing test first.
- Never disable a warning, test, or lint rule to make things pass. Ask instead.

## Code rules
- Follow the skills in `.opencode/skills/`: `cpp-backend`, `cpp-httplib`,
  `testing`, `code-review`, `git-workflow`, `frontend-vanilla`, `web-security`.
  Load the relevant one before coding.
- Small functions, clear names, no commented-out code, no magic numbers.
- Never invent APIs. Check existing code or docs (context7) first. If unsure,
  ask.
- Commits: small, conventional (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`,
  `chore:`).
