# Agentic coding kit (C++ backend + vanilla frontend)
1. Copy everything into your project root (merge, don't overwrite your CMakeLists.txt).
2. Backend files live in `server/`. Put httplib.h in `server/third_party/httplib/httplib.h` (keep it out of `server/src/` and `server/inc/` so it is not formatted or linted). In `server/CMakeLists.txt`: `include(cmake/Quality.cmake)`, `include(cmake/Dependencies.cmake)`, `enable_testing()`, and call `apply_quality(<target>)` on your targets. Add a test target (GoogleTest/Catch2) registered with `add_test`. Frontend files live in `web/`.
3. Install tools: cmake, clang-format, clang-tidy, node (only for Biome lint/format of frontend).
4. Fill `docs/SPEC.md` and `docs/PROGRESS.md`; adapt `AGENTS.md`.
5. In opencode: `/resume` to start, `/checkpoint` to stop, `/review` after a task.
Note: OpenCode discovers commands, agents and skills from `.opencode/` at the
repository root. If they are not picked up, try the singular folder names
(`command`, `agent`, `skill`).
