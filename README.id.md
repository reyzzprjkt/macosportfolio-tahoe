# macOS Portfolio Tahoe — Rizqi

[English](README.md) | **Bahasa Indonesia**

**Live: [macos-reyzzprjkt.vercel.app](https://macos-reyzzprjkt.vercel.app)**

![Screenshot macOS Portfolio](docs/screenshot.jpg)

> **Versi publik:** repo ini adalah rilis publik portfolio macOS gw. Galeri Photos di sini pakai gambar dummy — situs live-nya jalan dari versi asli dengan foto-foto asli gw.

Portfolio gw yang rasanya kayak lagi remote macOS beneran di browser. Mulai dari boot, lock screen, sampai desktop-nya — semua bisa diklik dan dipakai, bukan cuma tampilan. Dibuka dari HP? Berubah jadi iOS.

Rizqi — Freelance Vibe Engineer. *Just Do It.*

## Yang bisa dicoba

- **Desktop beneran** — window bisa di-drag, resize, tiling/snap ke tepi layar, Spaces + Mission Control, minimize-nya pakai efek Genie ke Dock
- **App yang beneran jalan** — Finder, Safari, Settings, Terminal, Photos (foto dummy di versi publik ini), Messages, WhatsApp, Telegram, dan lain-lain
- **VS Code** — ngedit kode beneran, `⌘S` buat save, jalanin `npm run dev` di terminalnya dan Safari otomatis kebuka nampilin hasilnya
- **Control Center, Spotlight, Launchpad, widget** — semua fungsi, bukan pajangan
- **Bahasa EN/ID** bisa diganti dari Settings, dan perubahan lu kesimpen di browser

## Tech stack

Next.js 16 · React 19 · Tailwind CSS 4 · Zustand · GSAP · Lucide · Day.js · Leaflet · JavaScript

## Jalanin lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Build production: `npm run build`, lalu `npm run start`.

## Credit

Ide dan referensi awalnya dari [@kuldeeprajput-dev](https://github.com/kuldeeprajput-dev) (macos-portfolio), ikon app-nya dari MacTahoe punya [@vinceliuice](https://github.com/vinceliuice/MacTahoe-icon-theme) (GPL-3.0, lisensinya ada di `public/icons/`), desainnya terinspirasi Apple macOS. Kodenya ditulis ulang sendiri, bukan fork. Makasih idenya 🙏
