# pi-server

C++ maze-game API server (cpp-httplib) on `127.0.0.1:8080`, meant to sit behind
Caddy. The services live in separate folders: `web/` is the static website and
`server/` holds this API, the Minitel hardware code and the camera bridge.
Caddy serves `web/` directly and proxies only `/api/*` to the server (and
`/camera/*` to the camera bridge), so a crash in the game service or the
Minitel hardware does not take the website down.

## Build (on the Pi)

```bash
sudo apt update
sudo apt install -y build-essential cmake git

cd /home/ilia/4l3a/server
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build -j$(nproc)
```

The first build downloads cpp-httplib and GoogleTest via CMake FetchContent,
so the Pi needs internet access at build time (not at run time).

## Tests

From the repository root:

```bash
make check          # server + web: format, lint, build, tests, sanitizers
make test           # C++ tests (CTest) + frontend tests (node:test)
make test-frontend  # frontend tests only
make -C server test # C++ tests only
make -C web test    # frontend tests only
```

Frontend tests use `node --test` and require Node 18 or newer. The vendored
`server/src/minitel/Minitel1B_Hard.{h,cpp}` file is excluded from project
format and lint checks. `clang-tidy` is discovered on `PATH` or through
Homebrew LLVM; if needed, pass its path explicitly:

```bash
make -C server CLANG_TIDY=/path/to/clang-tidy check
```

## Run manually (for testing)

```bash
cd server/build
./server
```

The server no longer serves the website; test the API directly, e.g.
`curl -s http://127.0.0.1:8080/api/status` or
`curl -s -X POST http://127.0.0.1:8080/api/minitel/visit`. To browse the site
locally, serve `web/` with any static server (for example
`python3 -m http.server -d web 8000`); API calls need Caddy in front.
Watch `visits.log` in the `server/build/` folder and the console output for API
hits.

## Editing articles

Each article lives in one JSON file under `web/articles/` (`workshop.json`,
`risoprint.json`, `last-news.json`, `edition.json`). The full article page
(`web/workshop.html`, …) and its card on the front page (`web/index.html`) are
both rendered from that file by `web/articles.mjs`; never edit the text in the
HTML files. `body` is an array of paragraphs and `previewParagraphs` controls
how many leading paragraphs appear on the front page; the lead card also
switches to 1 or 2 columns when the preview has 1 or 2 paragraphs. An optional
`sections` array adds titled subsections on the article page (each item has
`title` and `description`); the workshop article uses four of them, one per
workshop.

## Install as a systemd service

```bash
# edit systemd/pi-server.service first: fix User= and paths if not "ilia"
sudo cp systemd/pi-server.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now pi-server
sudo systemctl status pi-server
journalctl -u pi-server -f   # tail logs
```

## Caddy

`systemd/Caddyfile` serves the static pages from `web/` with `file_server`,
proxies `/api/*` to `127.0.0.1:8080` and `/camera/*` to `127.0.0.1:8081`.

Caddy runs as user `caddy`, while the checkout lives in `/home/ilia` (mode
`700`). Make the home directory traversable and the static files readable:

```bash
sudo setfacl -m u:caddy:x /home/ilia   # or: sudo chmod o+x /home/ilia
```

Then deploy the Caddyfile:

```bash
sudo apt install -y caddy   # if not already installed
sudo cp systemd/Caddyfile /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

TLS uses the Porkbun DNS challenge configured in the deployed environment
(`PORKBUN_API_KEY`, `PORKBUN_API_SECRET_KEY`). Make sure your router forwards
external ports 80 and 443 to the Pi.

## Camera stream (Raspberry Pi only)

The page embeds an MJPEG stream at `/camera/stream`. A small Python bridge
(`server/scripts/camera_stream.py`) runs `rpicam-vid` and re-serves its MJPEG output
over HTTP on `127.0.0.1:8081`. Caddy strips the `/camera/` prefix and proxies
the result to the bridge. The C++ server does not touch the camera, and the old
`ustreamer` service is no longer used.

Endpoints exposed by the bridge (and therefore through Caddy):

| Path | Response |
|---|---|
| `/camera/stream` | `multipart/x-mixed-replace` MJPEG stream |
| `/camera/snapshot` | latest JPEG frame, or `503` before the first frame |
| `/camera/state` | JSON status: `online`, `frames`, `clients`, `resolution`, `desired_fps`, `last_frame_age` |

These steps are done **on the Pi** (the dev machine only stores the files).

Requirements: `python3` and `rpicam-vid` from `rpicam-apps`. Confirm the camera
is detected:

```bash
rpicam-vid --help >/dev/null && echo "rpicam-vid OK"
rpicam-hello --list-cameras
```

Test the bridge manually before installing the service:

```bash
python3 server/scripts/camera_stream.py &
curl -s http://127.0.0.1:8081/state
curl -s -o /tmp/snapshot.jpg http://127.0.0.1:8081/snapshot
file /tmp/snapshot.jpg   # JPEG image data, 640x480
```

The bridge only implements `GET`; `HEAD` returns `501`.

Install the service (adjust `User=` and paths if they differ):

```bash
sudo cp systemd/camera-stream.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now camera-stream
systemctl status camera-stream
journalctl -u camera-stream -f   # tail logs
```

`camera-stream.service` declares `Conflicts=ustreamer.service`, so the old
streamer must not be running. Disable it if it is still enabled:
`sudo systemctl disable --now ustreamer`.

Reload Caddy with `systemd/Caddyfile`, then verify the public URL. The
`handle_path /camera/*` directive is required so the bridge receives `/state`
rather than `/camera/state`:

```bash
curl -s  https://<host>/camera/state
curl -s -o /tmp/snapshot.jpg -w '%{http_code} %{content_type}\n' https://<host>/camera/snapshot
curl -s --max-time 5 https://<host>/camera/stream -o /dev/null -w '%{http_code} %{content_type}\n'
```

Expected: `state` reports `"online": true`; `snapshot` returns `200
image/jpeg`; `stream` returns `200 multipart/x-mixed-replace; boundary=frame`.
The stream request stays open until the client disconnects, so always cap it
with `--max-time` when testing.

The bridge stays bound to `127.0.0.1:8081`; only Caddy exposes it over TLS.
Tune it with `CAMERA_WIDTH`, `CAMERA_HEIGHT`, `CAMERA_FPS` and `CAMERA_QUALITY`
(defaults `640`, `480`, `12`, `80`). The unit in `systemd/` sets
`1920x1080` at 10 fps and quality 80 for the Pi Camera v1 (OV5647), which
supports `1920x1080` natively. MJPEG bandwidth is high and scales with
resolution: roughly 4–10 Mbps per viewer at 640x480/12 fps, and several times
that at 1080p.

If `rpicam-vid` fails, `journalctl -u camera-stream` shows its stderr. Confirm
`rpicam-hello --list-cameras` detects the sensor before changing anything else.

## Where to add your custom action

The maze-game API routes live in `server/src/routes.cpp` and
`server/src/MinitelController.cpp`.
`routes.cpp` has a pre-routing handler that bumps an in-memory counter exposed
at `/api/status` for every API request. Add GPIO control, webhook calls,
database writes, etc. there or in a dedicated controller method.

If your action takes any real time (network calls, GPIO with delays, etc.),
dispatch it to a `std::thread` or a small task queue instead of running it
inline, so it doesn't add latency to every request.
