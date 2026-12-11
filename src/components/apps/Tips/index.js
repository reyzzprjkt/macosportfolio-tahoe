"use client";
import { useState } from "react";
import {
  AppWindow, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Code,
  Compass, FolderOpen, Globe, Images, Info, LayoutGrid, LayoutPanelLeft, Lightbulb, ListChecks, Lock, Mail, MessageCircle,
  Map, Monitor, MousePointerClick, Music, Palette, Play, Rocket, Search, Send, Settings,
  SlidersHorizontal, Sparkles, Store, TerminalSquare, Users,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { useT } from "@/lib/i18n";

/* ================= Tips — the manual for THIS web Mac ====================
   Rizqi's direction (2026-12-02): Tips is not a generic tips list, it is
   the user manual for this portfolio Mac itself — chapters, pages with a
   short intro plus numbered step-by-step instructions, search, and saved
   bookmarks (persisted in the `tipsState` store slice, persisted.js).
   Page ids stay stable across rewrites where a page survives, so saved
   bookmarks keep pointing at the right page. Framework strings are
   bilingual via i18n; manual content stays English, like other app content. */
const COLLECTIONS = [
  { id: "start-here", name: "Start Here", icon: Rocket, color: "#f59e0b" },
  { id: "desktop-basics", name: "Desktop Basics", icon: Monitor, color: "#3b82f6" },
  { id: "the-apps", name: "The Apps, One by One", icon: AppWindow, color: "#22c55e" },
  { id: "make-it-yours", name: "Make It Yours", icon: Palette, color: "#ec4899" },
  { id: "good-to-know", name: "Good to Know", icon: Info, color: "#14b8a6" },
];
const colById = (id) => COLLECTIONS.find((c) => c.id === id);

const TIPS = [
  /* ---------------- Start Here ---------------- */
  { id: "welcome", col: "start-here", icon: Sparkles, featured: true, title: "Welcome — start with the manual",
    intro: "This website is a working Mac in your browser — built by Rizqi, a Freelance Vibe Engineer — and this app is its user manual. Each page explains one part of the Mac, in the order a new visitor needs it.",
    steps: [
      "Use the chapters on the left to browse the manual, or type in the search box to jump straight to a topic.",
      "Open a page to read it, then use Previous and Next at the bottom to walk through the manual in order.",
      "Tap the bookmark on any page to keep it under Saved — bookmarks are stored on this Mac.",
      "New here? Read the next two pages — unlocking, then opening apps — and after that, just explore.",
    ] },
  { id: "lock-screen", col: "start-here", icon: Lock, title: "Boot up and unlock",
    intro: "Every visit starts the way a real Mac does: a short boot, then the lock screen with the time, Rizqi's photo and a password field.",
    steps: [
      "Wait for the boot screen to finish — the lock screen appears on its own.",
      "Click the password field and type any password you like. Even a single character works — this is a demo, so there is no wrong answer.",
      "Press Enter and the desktop opens.",
      "To lock again, open the Apple menu (top-left) and choose Lock. Sleep and Log Out also bring you back to this screen — and Sleep wakes up into it, too.",
    ],
    note: "In Settings → Lock Screen you can choose how soon a password is asked for after sleep, and whether the hint and your photo are shown." },
  { id: "open-apps", col: "start-here", icon: LayoutGrid, title: "Open your first app",
    intro: "Apps are the whole point of this Mac. There are three ways to open one, and they all work.",
    steps: [
      "Click an icon in the Dock at the bottom of the screen — the quickest way to open the apps pinned there.",
      "Or click the Launchpad icon in the Dock to see every app in a grid, then click the one you want.",
      "Or press ⌘K / Ctrl-K for Spotlight, type the app's name, and press Enter.",
      "A dot under a Dock icon means that app is already running — click the icon to bring its window to the front.",
    ] },

  /* ---------------- Desktop Basics ---------------- */
  { id: "menu-bar-dock", col: "desktop-basics", icon: Monitor, title: "The menu bar and the Dock",
    intro: "The bar at the top and the tray at the bottom are your two control panels. The menu bar changes with the app you're using; the Dock always shows your apps.",
    steps: [
      "Click the Apple logo (top-left) for About This Mac, Sleep, Lock and Log Out.",
      "The menus next to it belong to the app in front — open Finder, then look again: the menus have changed.",
      "The top-right holds Spotlight's magnifier, Control Center, and the battery and Wi-Fi indicators. Click the clock at the far right to open Notification Center.",
      "On the desktop itself you'll find widgets — a clock, a calendar and Ngoro weather. Right-click a widget to remove it or to open Edit Widgets.",
    ] },
  { id: "windows", col: "desktop-basics", icon: MousePointerClick, title: "Working with windows",
    intro: "Every app opens in a window you can move, resize and stack, just like on a real Mac.",
    steps: [
      "Drag a window by its title bar to move it; drag its edges or corners to resize it.",
      "Use the traffic lights at the top-left of each window: red closes, yellow minimises to the Dock, green zooms.",
      "Click any part of a window that sits behind others to bring it to the front.",
      "Minimised windows live at the right end of the Dock — click one to restore it.",
    ] },
  { id: "mission-control", col: "desktop-basics", icon: AppWindow, title: "Mission Control: see everything at once",
    intro: "When the screen fills up, Mission Control shows every open window as a thumbnail, so you can jump straight to the one you want.",
    steps: [
      "Press F3, or Ctrl+↑, or open Launchpad and click the Mission Control tile.",
      "All open windows shrink into thumbnails — minimised windows are included.",
      "Click a thumbnail to jump to that window. Your window positions are never rearranged; it's a view, not a tidy-up.",
    ] },
  { id: "stage-manager", col: "desktop-basics", icon: LayoutPanelLeft, title: "Stage Manager: one app center stage",
    intro: "Stage Manager keeps the app you're using in the middle and lines your recent apps up as thumbnails down the left side, so switching is one click and the desktop stays tidy.",
    steps: [
      "Turn it on from Control Center (the Stage Manager circle) or Settings → Desktop & Dock.",
      "The app you're using stays center stage; every other app collapses into the strip on the left, grouped by app with its icon badge.",
      "Click a thumbnail in the strip to swap that app center stage. Shift-click to bring an app onto the stage alongside the current one.",
      "Click the wallpaper to slide everything into the strip and show the desktop; click again to bring your stage back.",
      "If a center window covers the strip, the strip hides — touch the left edge of the screen to reveal it.",
    ] },
  { id: "desktop-menu", col: "desktop-basics", icon: LayoutGrid, title: "Right-click the desktop",
    intro: "The desktop icons are real files from your Desktop folder — and right-clicking the wallpaper gives you the full macOS desktop menu, with every item working.",
    steps: [
      "Right-click the wallpaper: New Folder creates a folder right on the desktop (it starts ready to rename), and it shows up in Finder too.",
      "Use Stacks tidies everything into piles by kind — click a stack to fan it open, and Group Stacks By can regroup by date or tags instead.",
      "Sort By keeps icons auto-arranged by name, kind, date or size; Clean Up snaps them into a tidy grid in one go.",
      "Show View Options opens the little panel for icon size, grid spacing, text size, label position and item info.",
      "Right-click an icon itself for Open, Get Info, Rename and Move to Trash — and drag icons anywhere you like; the desktop remembers.",
    ] },
  { id: "spotlight", col: "desktop-basics", icon: Search, title: "Spotlight: find anything fast",
    intro: "Spotlight searches this whole Mac — apps, projects, files, photos and notes — from the live state of the machine, not a fixed list.",
    steps: [
      "Press ⌘K or Ctrl-K, or click the magnifier at the top-right of the menu bar.",
      "Start typing: results are grouped — Top Hit, Applications, Projects, Files, Photos, Notes.",
      "Use the arrow keys and press Enter, or click a result.",
      "The result opens where it lives: files in Finder already selected, photos in the viewer, notes with the note open.",
    ] },
  { id: "control-center", col: "desktop-basics", icon: SlidersHorizontal, title: "Control Center and notifications",
    intro: "Control Center is the panel of quick toggles behind the switch icon at the top-right of the menu bar — and everything in it really works.",
    steps: [
      "Click the Control Center icon to open it: Wi-Fi, Bluetooth, Focus, Dark Mode and brightness all change this Mac for real.",
      "The Now Playing tile controls the Music app even when the Music window is closed.",
      "The globe circle right next to Focus switches the language between English and Bahasa Indonesia.",
      "For notifications, click the clock at the far top-right: Notification Center slides in, with widgets on top and news from Calendar, Mail, Messages and Photos.",
      "In Settings → Notifications you can choose which apps are allowed to appear there.",
    ] },

  /* ---------------- The Apps, One by One ---------------- */
  { id: "browse-like-a-mac", col: "the-apps", icon: FolderOpen, title: "Finder: browse your files",
    intro: "Finder is a real file browser, not a picture of one. It holds Rizqi's folders and projects, and everything you do here is shared with Terminal.",
    steps: [
      "Pick a place in the sidebar — Documents, Projects, Applications — or double-click folders to dive in.",
      "Switch between icon, list, column and gallery views with the toolbar buttons.",
      "Right-click a file for Open, Quick Look (a fast preview), Get Info, Set as Wallpaper and Move to Trash.",
      "Double-click an app in the Applications folder and the app itself launches.",
      "Use the search field to find files by name anywhere on this Mac.",
    ] },
  { id: "finder-create", col: "the-apps", icon: FolderOpen, title: "Finder: create, rename and move things",
    intro: "Your files are yours to organise. Finder lets you make folders, rename things and move them around — and it all stays saved.",
    steps: [
      "Right-click empty space inside a folder and choose New Folder, then type its name and press Enter to rename it inline.",
      "Right-click any file or folder to rename it.",
      "Drag items onto another folder — or onto a folder in the sidebar — to move them. This works in list, column and gallery views.",
      "To turn a picture into your wallpaper, right-click it here (or in Photos) and choose Set as Wallpaper.",
      "Drag files to the Trash in the Dock when you're done with them; open Trash to put them back, or empty it to delete them for good.",
    ] },
  { id: "safari-projects", col: "the-apps", icon: Compass, title: "Safari: Rizqi's projects live here",
    intro: "Safari is where this portfolio shows its work: Rizqi's real projects — Portfolio and Windows Portfolio — open as websites inside the browser, with links out to the live sites.",
    steps: [
      "Open Safari from the Dock and pick a project from the start page.",
      "Browse the project page, then use Visit live site to open the real thing in a new tab.",
      "Use the address bar and tabs the way you would in a real browser.",
    ] },
  { id: "mail-messages", col: "the-apps", icon: Mail, title: "Mail and Messages",
    intro: "Two apps for keeping in touch — both fully readable and writable inside this Mac.",
    steps: [
      "Open Mail to read the inbox; click a message to open it, and use the compose button to write a new one.",
      "Open Messages to read the conversations, then type at the bottom and press Enter to reply.",
      "Unread badges on the Dock clear as you read, just like the real thing.",
    ] },
  { id: "whatsapp", col: "the-apps", icon: MessageCircle, title: "WhatsApp: chats that answer back",
    intro: "WhatsApp works like the real thing — chat list, groups, blue ticks and all — except everyone here is a demo contact and the replies are canned.",
    steps: [
      "Pick a chat on the left; unread badges clear as you open each conversation.",
      "Type at the bottom and press Enter — watch your ticks go from sent to delivered to read.",
      "Wait a moment: the other side shows “typing…” and answers you.",
      "Hover a message and click the reply arrow to quote it, and use the rail on the far left for Status and Calls.",
    ] },
  { id: "telegram", col: "the-apps", icon: Send, title: "Telegram: folders, channels and Saved Messages",
    intro: "Telegram organises itself with folders and broadcasts. The tabs under the search box split your list into Personal, Groups and Channels, and the pinned chat at the top — Saved Messages — is a cloud notebook only you can see.",
    steps: [
      "Use the folder tabs (All Chats, Personal, Groups, Channels) to filter the list, and the search box to find a chat by name.",
      "Open Saved Messages and send anything to it — links, lists, reminders to yourself. It simply saves; nobody replies, and the ticks are instantly read.",
      "Personal chats and groups work like WhatsApp here: type, press Enter, watch the ticks, and wait for the “typing…” reply.",
      "Channels like Jombang Info are read-only broadcasts — posts carry an eye count of how many people viewed them, and the button at the bottom only mutes or unmutes the channel.",
    ] },
  { id: "vscode", col: "the-apps", icon: Code, title: "VS Code: a tiny Mac you can edit",
    intro: "VS Code holds macos-simple — a small, readable version of this very site: one tiny desktop in a handful of short files. Edit it, run it, and watch the result in Safari.",
    steps: [
      "Browse the MACOS-SIMPLE tree in the Explorer and open src/components/Desktop.js — the whole desktop is that one small file, and its first lines are the interesting ones.",
      "Change NAME, ROLE, TAGLINE or ACCENT at the top of Desktop.js. The tab grows a dot while your changes are unsaved; press ⌘S (or Ctrl+S) to save — the file keeps your version, even after a reload.",
      "Open the Terminal panel and run `npm run dev`. When the server is ready, Safari opens by itself on localhost:3000 showing your desktop — save another edit and the preview updates while the terminal reports the recompile.",
      "Stop the server with Ctrl+C, then reload localhost:3000 in Safari: with nothing running, Safari can't connect — just like the real thing. The command palette (title-bar search or ⌘⇧P) still jumps to files and switches the editor theme.",
    ] },
  { id: "reminders", col: "the-apps", icon: ListChecks, title: "Notes, Calendar and Reminders",
    intro: "The organising trio. Everything you write here is saved on this Mac and survives a reload.",
    steps: [
      "Notes: pick a note in the sidebar or create a new one, then just type — it saves as you go.",
      "Calendar: browse the months and click a day to see what's on.",
      "Reminders: add a task, tick it off when it's done, and give it a due date — the Today and Scheduled lists sort themselves, and overdue items turn red.",
      "Reminders also has lists of your own: create one from the sidebar for each project you're juggling.",
    ] },
  { id: "contacts", col: "the-apps", icon: Users, title: "Contacts: your address book",
    intro: "Contacts keeps everyone in one place, organised in groups — Clients, Work and Friends. Rizqi's own card is the one marked My Card.",
    steps: [
      "Search at the top of the list, or pick a group in the sidebar to filter.",
      "Click a person to see their card: phone, email, address, birthday and notes.",
      "Click + to add someone, or Edit on a card to change their details — the name is the only required field.",
      "Delete removes a card for good; everything else saves automatically, and your address book persists.",
    ] },
  { id: "photos", col: "the-apps", icon: Images, title: "Photos: albums and wallpapers",
    intro: "Photos uses the Library view from macOS Tahoe, filled with Rizqi's real albums — field work around Jombang, service jobs, pets, trips and more.",
    steps: [
      "Scroll the Library to browse everything, or pick an album in the sidebar.",
      "Click a photo to open it full-size, and use the arrows to move through the album.",
      "Mark the shots you like as favourites — they collect in their own place in the sidebar.",
      "Right-click any photo and choose Set as Wallpaper to make it this Mac's desktop background.",
    ] },
  { id: "music", col: "the-apps", icon: Music, title: "Music: press play, close the window",
    intro: "Music plays a small generative library — there are no audio files; the sound is made live with WebAudio. Playback belongs to the Mac, not to the window.",
    steps: [
      "Open Music and press play on any track.",
      "Close the Music window — the song keeps playing.",
      "Open Control Center (top-right of the menu bar): the Now Playing tile can pause, resume and skip without reopening Music.",
    ] },
  { id: "tv", col: "the-apps", icon: Play, title: "TV: real shows, real trailers",
    intro: "The TV app loads a real catalogue at runtime — real titles and posters from the iTunes Store.",
    steps: [
      "Browse Watch Now, Movies and TV Shows, or search for a title.",
      "Open a title and choose Watch Trailer to play the actual trailer.",
      "Add titles to Up Next to keep your place, and mark the ones you own — both lists persist on this Mac.",
    ] },
  { id: "app-store", col: "the-apps", icon: Store, title: "App Store: GET, install, OPEN",
    intro: "A full store carrying 20 real Mac apps — Pixelmator Pro, Final Cut Pro, Xcode, Stray and more — with official artwork and prices.",
    steps: [
      "Browse Discover and the categories, or search for an app; open its page for screenshots and details.",
      "Tap GET and watch the progress ring while it installs.",
      "Installed apps appear in Launchpad — opening one there takes you back to its store page.",
      "Check the Updates tab: apps with a new version waiting show a badge, and Update All handles them in one go.",
    ] },
  { id: "maps-weather-clock", col: "the-apps", icon: Map, title: "Maps, Weather and Clock",
    intro: "Three small apps that know where this Mac lives: Ngoro, in Jombang, East Java.",
    steps: [
      "Maps: search for a place, or pick one of the saved places, to see it on the map with its details card.",
      "Weather: live conditions and the forecast for Ngoro, loaded fresh each time you open it.",
      "Clock: the local time in Ngoro and world clocks — the same time the analogue widget shows on the desktop.",
    ] },
  { id: "terminal-fs", col: "the-apps", icon: TerminalSquare, title: "Terminal: for the curious",
    intro: "Terminal shares the exact same file system as Finder, so the two apps are two views of one Mac.",
    steps: [
      "Type `ls` and press Enter to list the current folder; `cd Projects` moves into a folder and `cd ..` goes back up.",
      "Try `cat README.md` to read a file, and `mkdir Test` to create a folder — then look in Finder: it's really there.",
      "Type `neofetch` for this Mac's specs, and `help` to see everything Terminal can do here.",
    ] },
  { id: "settings", col: "the-apps", icon: Settings, title: "Settings and Calculator",
    intro: "Settings is a real control panel — almost everything in it changes something you can see. Calculator is exactly what it looks like.",
    steps: [
      "Open Settings and use the search field or the sidebar. General is where About, Language & Region and Reset live.",
      "Try Appearance to switch Light and Dark, pick an accent colour and change how windows look.",
      "Open Calculator from Launchpad whenever everyday maths shows up — no manual needed for that one.",
    ] },

  /* ---------------- Make It Yours ---------------- */
  { id: "make-it-yours", col: "make-it-yours", icon: Palette, title: "Make it yours: appearance and wallpaper",
    intro: "This Mac remembers how you like it. Appearance, accent colour, wallpaper and widgets are all kept in your browser.",
    steps: [
      "Open Settings → Appearance and switch between Light, Dark or Auto — Auto follows your own device.",
      "Pick an accent colour in the same pane: even Spotlight and the Finder menus take the tint.",
      "Change the wallpaper from Photos or Finder: right-click any picture and choose Set as Wallpaper.",
      "Right-click the desktop widgets to remove or edit them, and drag windows wherever you like them.",
      "Reload the page — everything comes back exactly as you left it.",
    ] },
  { id: "language", col: "make-it-yours", icon: Globe, title: "Switch language: English / Bahasa Indonesia",
    intro: "The whole interface speaks two languages. Menus, Settings, Control Center and the apps' buttons all translate; your own content — notes, emails, file names — stays exactly as written, like on a real Mac.",
    steps: [
      "The quick way: open Control Center and tap the globe circle right next to Focus. Lit blue means Bahasa Indonesia is on.",
      "Or open Settings → General → Language & Region and choose your language there.",
      "The change applies immediately, and it's remembered on your next visit.",
    ] },

  /* ---------------- Good to Know ---------------- */
  { id: "good-to-know", col: "good-to-know", icon: Info, title: "Good to know: saving, resetting, whose Mac this is",
    intro: "A few honest notes before you go. This is Rizqi's portfolio — a Freelance Vibe Engineer's demo Mac. The projects and social links in Safari are Rizqi's real ones, and the apps are careful simulations, not Apple's real programs.",
    steps: [
      "Everything you change — files, notes, contacts, reminders, even bookmarks in this manual — is saved in your own browser (localStorage), on this device only.",
      "Nothing you type here is sent anywhere. Close the tab, come back later, and your Mac is just as you left it.",
      "Want a completely fresh start? Open Settings → General → About and choose Reset demo data to restore this Mac to how Rizqi shipped it.",
      "Like what you see? Rizqi builds websites like this one — his card is the one marked My Card in Contacts.",
    ] },
];
const tipById = (id) => TIPS.find((x) => x.id === id);

export function Tips() {
  const t = useT();
  const tipsState = useStore((s) => s.tipsState);
  const setTipsState = useStore((s) => s.setTipsState);
  const [view, setView] = useState("all"); // all | saved | col:<id>
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  const saved = tipsState.saved;
  const isSaved = (id) => saved.includes(id);
  const toggleSaved = (id) => setTipsState({ saved: isSaved(id) ? saved.filter((x) => x !== id) : [...saved, id] });

  const inView = view === "saved" ? TIPS.filter((x) => isSaved(x.id))
    : view.startsWith("col:") ? TIPS.filter((x) => x.col === view.slice(4)) : TIPS;
  const q = query.trim().toLowerCase();
  const shown = q ? inView.filter((x) => (x.title + " " + x.intro + " " + x.steps.join(" ") + " " + (x.note || "")).toLowerCase().includes(q)) : inView;
  const featured = TIPS.find((x) => x.featured);
  const openTip = openId ? tipById(openId) : null;
  const openIdx = openTip ? shown.findIndex((x) => x.id === openTip.id) : -1;
  const navList = openIdx >= 0 ? shown : TIPS;
  const navIdx = openTip ? navList.findIndex((x) => x.id === openTip.id) : -1;

  const title = view === "saved" ? t("tips.saved") : view.startsWith("col:") ? colById(view.slice(4))?.name : t("tips.allTips");

  const sideRow = (key, label, icon, n) => (
    <button key={key} onClick={() => { setView(key); setOpenId(null); }}
      className={`flex w-full items-center gap-2 px-2 py-[6px] rounded-md text-[13px] ${view === key && !openId ? "bg-amber-500/20 font-medium" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
      <span className="text-amber-500">{icon}</span>
      <span className="flex-1 text-left truncate">{label}</span>
      {n != null && <span className="opacity-40 text-[11px]">{n}</span>}
    </button>
  );

  const bookmarkBtn = (tip, cls = "") => (
    <button onClick={(e) => { e.stopPropagation(); toggleSaved(tip.id); }} title={isSaved(tip.id) ? t("tips.unsave") : t("tips.save")}
      aria-label={isSaved(tip.id) ? t("tips.unsave") : t("tips.save")} className={`shrink-0 hover:opacity-80 ${cls}`}>
      {isSaved(tip.id) ? <BookmarkCheck size={16} className="text-amber-500" /> : <Bookmark size={16} className="opacity-40" />}
    </button>
  );

  return (
    <div className="flex h-full text-sm bg-[#f5f5f7] dark:bg-[#1e1e1e]">
      {/* Sidebar — floating rounded card, same as Finder/Mail/Reminders. */}
      <aside className="w-44 shrink-0 m-2.5 mr-0 max-[640px]:m-1.5 max-[640px]:mr-0 rounded-[18px] overflow-hidden bg-white/70 dark:bg-[#262628] ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-md backdrop-blur-xl flex flex-col">
        <div className="overflow-y-auto p-2.5 flex-1">
          <div className="px-2 pb-1.5 flex items-center gap-1.5 font-semibold text-[13px]"><Lightbulb size={14} className="text-amber-500" />{t("tips.title")}</div>
          {sideRow("all", t("tips.allTips"), <Lightbulb size={14} />, TIPS.length)}
          {sideRow("saved", t("tips.saved"), <Bookmark size={14} />, saved.length)}
          <div className="px-2 pt-3 pb-1 text-[11px] font-semibold opacity-50">{t("tips.collections")}</div>
          {COLLECTIONS.map((c) => sideRow(`col:${c.id}`, c.name, <c.icon size={14} />, TIPS.filter((x) => x.col === c.id).length))}
          <label className="flex items-center gap-1.5 bg-black/[0.05] dark:bg-white/10 rounded-md px-2 py-1.5 mt-3">
            <Search size={13} className="opacity-50 shrink-0" />
            <input value={query} onChange={(e) => { setQuery(e.target.value); setOpenId(null); }} placeholder={t("tips.searchPlaceholder")}
              className="bg-transparent outline-none w-full text-[13px]" />
          </label>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        {openTip ? (
          <div className="p-5 max-w-xl">
            <button onClick={() => setOpenId(null)} className="flex items-center gap-1 text-[13px] text-[#0a84ff] hover:opacity-80 mb-3">
              <ChevronLeft size={14} /> {t("tips.backToList")}
            </button>
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-xl grid place-items-center text-white shrink-0" style={{ background: colById(openTip.col)?.color }}>
                <openTip.icon size={20} />
              </span>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-semibold leading-snug">{openTip.title}</h2>
                <div className="text-[11px] opacity-50">{colById(openTip.col)?.name}</div>
              </div>
              {bookmarkBtn(openTip, "pt-1")}
            </div>
            <p className="mt-4 leading-relaxed opacity-80 text-[13.5px]">{openTip.intro}</p>
            <ol className="mt-4 space-y-2.5">
              {openTip.steps.map((step, i) => (
                <li key={i} className="flex gap-2.5 text-[13.5px] leading-relaxed">
                  <span className="w-5 h-5 rounded-full grid place-items-center text-white text-[11px] font-semibold shrink-0 mt-[1px]" style={{ background: colById(openTip.col)?.color }}>{i + 1}</span>
                  <span className="opacity-80">{step}</span>
                </li>
              ))}
            </ol>
            {openTip.note && (
              <div className="flex gap-2 mt-4 rounded-xl bg-amber-500/10 ring-1 ring-amber-500/20 px-3 py-2.5 text-[13px] leading-relaxed">
                <Lightbulb size={15} className="text-amber-500 shrink-0 mt-[2px]" />
                <span className="opacity-80">{openTip.note}</span>
              </div>
            )}
            <div className="flex items-center gap-2 mt-6 pt-4 border-t border-black/[0.06] dark:border-white/[0.06]">
              <button disabled={navIdx <= 0} onClick={() => setOpenId(navList[navIdx - 1].id)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-black/[0.06] dark:bg-white/10 text-[13px] disabled:opacity-30">
                <ChevronLeft size={13} /> {t("tips.previous")}
              </button>
              <span className="text-[12px] opacity-50">{t("tips.of", { a: navIdx + 1, b: navList.length })}</span>
              <button disabled={navIdx >= navList.length - 1} onClick={() => setOpenId(navList[navIdx + 1].id)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-black/[0.06] dark:bg-white/10 text-[13px] disabled:opacity-30 ml-auto">
                {t("tips.next")} <ChevronRight size={13} />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5">
            <h2 className="text-xl font-bold mb-3">{title}</h2>
            {view === "all" && !q && featured && (
              <div onClick={() => setOpenId(featured.id)} role="button" className="block w-full text-left rounded-2xl p-5 mb-4 text-white bg-gradient-to-br from-amber-400 to-orange-500 shadow-md hover:opacity-95 cursor-pointer">
                <div className="flex items-start justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider opacity-80">{t("tips.featured")}</span>
                  {bookmarkBtn(featured)}
                </div>
                <div className="flex items-center gap-2 mt-1 text-lg font-semibold"><featured.icon size={19} />{featured.title}</div>
                <p className="text-[13px] opacity-90 mt-1 line-clamp-2">{featured.intro}</p>
                <span className="inline-flex items-center gap-1 text-[12px] font-medium mt-2">{t("tips.readTip")} <ChevronRight size={12} /></span>
              </div>
            )}
            {shown.length === 0 && (
              <div className="p-4 text-center opacity-40 text-[13px]">{view === "saved" && !q ? t("tips.noSaved") : t("tips.noResults")}</div>
            )}
            {shown.map((tip) => (
              <div key={tip.id} onClick={() => setOpenId(tip.id)}
                className="group flex items-center gap-3 py-3 border-b border-black/5 dark:border-white/5 cursor-pointer">
                <span className="w-9 h-9 rounded-[10px] grid place-items-center text-white shrink-0" style={{ background: colById(tip.col)?.color }}>
                  <tip.icon size={16} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{tip.title}</div>
                  <div className="text-xs opacity-60 truncate">{tip.intro}</div>
                </div>
                {bookmarkBtn(tip)}
                <ChevronRight size={14} className="opacity-30 shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
