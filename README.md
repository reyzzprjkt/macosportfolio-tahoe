# macOS Portfolio Tahoe — Rizqi

**English** | [Bahasa Indonesia](README.id.md)

**Live: [macos-reyzzprjkt.vercel.app](https://macos-reyzzprjkt.vercel.app)**

![macOS Portfolio screenshot](docs/screenshot.jpg)

> **Public version:** this repo is the public release of my macOS portfolio. The Photos gallery uses dummy placeholder images here — the live site runs the original version with my real photos.

My portfolio that feels like remotely using a real macOS in your browser. From boot and lock screen to the desktop — everything is clickable and usable, not just a pretty picture. Open it on a phone and it turns into iOS.

Rizqi — Freelance Vibe Engineer. *Just Do It.*

## Things to try

- **A real desktop** — drag and resize windows, tile/snap them to the edges, Spaces + Mission Control, and the Genie minimize effect into the Dock
- **Working apps** — Finder, Safari, Settings, Terminal, Photos (dummy photos in this public version), Messages, WhatsApp, Telegram, and more
- **VS Code** — actually edit code, save with `⌘S`, run `npm run dev` in its terminal and Safari opens automatically showing the result
- **Control Center, Spotlight, Launchpad, widgets** — all functional, none of it is just decoration
- **English/Indonesian** language switch in Settings, and your changes are saved in the browser

## Tech stack

Next.js 16 · React 19 · Tailwind CSS 4 · Zustand · GSAP · Lucide · Day.js · Leaflet · JavaScript

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production build: `npm run build`, then `npm run start`.

## Credit

Idea and early reference from [@kuldeeprajput-dev](https://github.com/kuldeeprajput-dev) (macos-portfolio), app icons from MacTahoe by [@vinceliuice](https://github.com/vinceliuice/MacTahoe-icon-theme) (GPL-3.0, license in `public/icons/`), design inspired by Apple macOS. The code was rewritten from scratch, not a fork. Thanks for the idea 🙏
