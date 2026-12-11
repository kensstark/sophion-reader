# Sophion

Speed-read any text or PDF, one word at a time.

Sophion is an RSVP (rapid serial visual presentation) reader. Paste text or open a PDF and
it shows one word at a time, at the pace you set (100–900 words per minute), with the focus
letter of each word highlighted in red. It runs fully offline and asks for no network access.

It is a React + Vite web app, wrapped in Electron for the desktop and packaged as a
strictly confined [snap](https://snapcraft.io) for Ubuntu.

> **Status:** the web app and the Electron shell are tested. The snap packaging
> (`snap/snapcraft.yaml`) has been written and checked against Snapcraft's schema and parser, but
> **has not been built or run yet**. See [`LEARNING_LOG.md`](LEARNING_LOG.md) for what is verified and what is not.

## Install the snap

Not published. Build it yourself (below), then:

```bash
sudo snap install --dangerous ./sophion_0.1.0_*.snap
snap run sophion
```

To open PDFs from a USB drive, connect the removable-media interface (snapd never does this for you):

```bash
sudo snap connect sophion:removable-media
```

### Interfaces the snap uses, and why

| Interface | Connected | Why |
|---|---|---|
| `home` | automatically | Open PDFs and text files from your home folder (hidden folders are excluded by snapd). |
| `removable-media` | **manually** | Open files from USB drives and other removable media. |
| `browser-support` | automatically | Electron is Chromium. This gives it its shared-memory files, process priority handling and singleton socket. |
| `desktop`, `desktop-legacy`, `wayland`, `x11`, `opengl`, `gsettings` | automatically | Added by the `gnome` extension so a window can open and draw. |
| `network` | **not requested** | Sophion needs no internet. Everything it uses (styles, fonts, the PDF reader) ships inside the app. |

Check what is connected with `snap connections sophion`.

### About `--no-sandbox`

The snap starts Electron with `--no-sandbox`. Chromium's own process sandbox needs a setuid-root helper
and privileges that snapd only grants through `browser-support` with `allow-sandbox: true`, a
connection the default store rules refuse. So inside the snap, web content runs in an unsandboxed renderer
and snap confinement (AppArmor, seccomp, mount namespaces) is the outer wall. Sophion reduces the risk by
loading only its own local files, with no Node access in the page, a Content Security Policy, all network
requests refused, and no `network` plug. It does parse PDFs you give it, though, so open documents you trust.

## Build the snap

Snaps are built on Linux. On an Apple Silicon Mac, Snapcraft builds inside a Multipass VM and produces an
**arm64** snap. For **amd64**, use `snapcraft remote-build` (needs a Launchpad account and the repository pushed in full).

```bash
brew install snapcraft
```

Build from a **clean checkout**. The build copies the whole project folder, so a working folder with
`node_modules/` and `out/` makes the copy slow and can carry stale files:

```bash
git clone https://github.com/kensstark/sophion-reader.git sophion-build
cd sophion-build
snapcraft pack
```

The build downloads the Electron binary from GitHub, so it needs network access (the finished snap does not).

## Develop

Needs Node.js 22.12 or newer.

```bash
npm install
npm run dev        # web app in the browser at http://localhost:3000
npm run desktop    # build, then open in an Electron window
npm run package    # build, then package a runnable Electron app into out/
npm run typecheck
```

The first `npm run desktop` downloads the Electron binary (Electron 45 does it on first run, not at `npm install`).

## Project layout

| Path | What it is |
|---|---|
| `App.tsx`, `components/`, `hooks/`, `services/` | The React app |
| `index.css` | Tailwind v4 theme and self-hosted fonts |
| `electron/main.cjs` | Electron main process: one window, `loadFile`, no remote content |
| `scripts/package.mjs` | Wraps `dist/` in Electron with `@electron/packager` |
| `snap/snapcraft.yaml` | The snap recipe, with a comment on every key |
| `snap/gui/` | Desktop entry and (placeholder) icon |
| `LEARNING_LOG.md` | What was tried, what broke, what it meant |

## Licence

MIT, see [`LICENSE`](LICENSE).
