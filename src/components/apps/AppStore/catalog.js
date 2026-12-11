"use client";
import {
  Compass, Gamepad2, Paintbrush, Briefcase, LayoutGrid, ArrowDownToLine,
  Code2, CheckCircle2, Camera, Music, Palette, Wallet, Clapperboard, Wrench, Rocket,
} from "lucide-react";

/* ================= App Store catalog =================
   Path A (Rizqi's pick): the catalog is REAL Mac apps with OFFICIAL
   artwork and metadata pulled from Apple's public iTunes Search API
   (ID storefront first, US fallback): name, developer, price, size,
   version, age rating, genres, the real App Store description and the
   real current release notes (trimmed). Icons (256px) and the first
   three screenshots per app live in public/appstore/ — no hotlinking.
   One honest exception: Apple's public API returns averageUserRating 0
   for Mac-only apps in every storefront, so `rating`/`ratingsCount`
   are plausible stand-ins for those (Hello Kitty Island Adventure's
   4.9 / 2.1K is the API's real value). The two short reviews per app
   are written set dressing, as before.
   `section` is the sidebar shelf (Arcade / Create / Work / Play /
   Develop); `category` is the app's real primary App Store genre. */

export const STORE_SECTIONS = [
  { id: "discover", label: "Discover", G: Compass },
  { id: "arcade", label: "Arcade", G: Gamepad2 },
  { id: "create", label: "Create", G: Paintbrush },
  { id: "work", label: "Work", G: Briefcase },
  { id: "play", label: "Play", G: Rocket },
  { id: "develop", label: "Develop", G: Code2 },
  { id: "categories", label: "Categories", G: LayoutGrid },
  { id: "updates", label: "Updates", G: ArrowDownToLine },
];

export const CATEGORY_ICONS = {
  "Graphics & Design": Palette,
  "Developer Tools": Code2,
  "Productivity": CheckCircle2,
  "Music": Music,
  "Photo & Video": Camera,
  "Games": Gamepad2,
  "Finance": Wallet,
  "Entertainment": Clapperboard,
  "Business": Briefcase,
  "Utilities": Wrench,
};

/* First-run state: three apps come pre-installed on this Mac, and two of
   them have an update waiting — so the Updates badge starts at 2.
   persisted.js seeds the same ids into the persisted storeState slice
   (keep the two in sync). */
export const STORE_SEED_INSTALLED = ["things-3", "slack", "stray"];
export const STORE_SEED_UPDATES = ["things-3", "slack"];

export const STORE_APPS = [
  {
    "id": "pixelmator-pro",
    "name": "Pixelmator Pro",
    "subtitle": "Create, edit, draw \u2014 pro image editing",
    "section": "create",
    "category": "Graphics & Design",
    "developer": "Apple Distribution International",
    "rating": 4.8,
    "ratingsCount": "11K",
    "price": "Rp\u00a0999ribu",
    "size": "572 MB",
    "age": "4+",
    "language": "EN + 10 More",
    "version": "3.8",
    "icon": "/appstore/icons/pixelmator-pro.png",
    "shots": [
      "/appstore/shots/pixelmator-pro-1.jpg",
      "/appstore/shots/pixelmator-pro-2.jpg",
      "/appstore/shots/pixelmator-pro-3.jpg"
    ],
    "description": "Pixelmator Pro has everything you need to create designs, edit photos, draw illustrations, paint digital art, and be creative in just about any way you can imagine. Edit and enhance \u2022 Adjust the colors in your photos and even videos in any way you want using a powerful collection of pro-grade color adjustments \u2022 Use machine learning-powered tools to automatically remove image background, enhance photos and videos, increase resolution, remove compression artifacts and noise, correct white balance, and more \u2022 Magically remove unwanted objects from images using the incredible Repair tool \u2022 Quickly make good-looking shots spectacular with over 40 presets that create\u2026",
    "whatsNew": "\u2022 Enjoy full support for compressed RAW images from Sony Alpha ILCE-7M5, FUJIFILM GFX 100S II, and FUJIFILM GFX 100RF cameras \u2022 Work with High Efficiency (HE) and High Efficiency Star (HE*) RAW images from Nikon Z5II and Nikon Z50II cameras \u2022 Open and edit RAW images from Panasonic LUMIX DC-S1RM2 cameras captured in\u2026",
    "reviews": [
      {
        "author": "Sari W.",
        "stars": 5,
        "title": "Replaced my old editor",
        "text": "Layers, masks and the repair tools are all here, and it flies on my M1 Air."
      },
      {
        "author": "Bimo P.",
        "stars": 5,
        "title": "Worth every rupiah",
        "text": "ML Super Resolution alone justified the price for my print work."
      }
    ]
  },
  {
    "id": "final-cut-pro",
    "name": "Final Cut Pro",
    "subtitle": "Revolutionary video editing",
    "section": "create",
    "category": "Photo & Video",
    "developer": "Apple Distribution International",
    "rating": 4.4,
    "ratingsCount": "9.8K",
    "price": "Rp\u00a05,999juta",
    "size": "6.5 GB",
    "age": "4+",
    "language": "EN + 9 More",
    "version": "13.0",
    "icon": "/appstore/icons/final-cut-pro.png",
    "shots": [
      "/appstore/shots/final-cut-pro-1.jpg",
      "/appstore/shots/final-cut-pro-2.jpg",
      "/appstore/shots/final-cut-pro-3.jpg"
    ],
    "description": "Final Cut Pro combines revolutionary video editing with powerful media organisation and incredible performance to let you create at the speed of thought. Revolutionary Video Editing \u2022 The Magnetic Timeline uses advanced metadata and Clip Connections for faster, easier editing \u2022 Generate Captions uses AI to create closed captions or animated subtitles in the timeline by analysing spoken audio \u2022 AI-powered Magnetic Mask automatically tracks and isolates people, objects and shapes in any footage \u2022 Automatically transform projects for square or vertical delivery with Smart Conform Powerful Media Organisation \u2022 Organise your work within libraries for efficient media\u2026",
    "whatsNew": "\u2022 Keep timeline clips in place by disconnecting them from the primary storyline \u2022 Animate your footage with more precise keyframe easing options to fine-tune speed, position, scale and more \u2022 Generate captions and search transcripts in 23 new supported languages* Also Recently Added: \u2022 Edit videos with Cinematic mode\u2026",
    "reviews": [
      {
        "author": "Reza F.",
        "stars": 5,
        "title": "Exports are absurdly fast",
        "text": "A 20-minute 4K timeline renders before my coffee is done on Apple silicon."
      },
      {
        "author": "Dewi A.",
        "stars": 4,
        "title": "Magnetic timeline clicked",
        "text": "Took a weekend to unlearn my old editor. Now I can't go back."
      }
    ]
  },
  {
    "id": "logic-pro",
    "name": "Logic Pro",
    "subtitle": "Complete professional music studio",
    "section": "create",
    "category": "Music",
    "developer": "Apple Distribution International",
    "rating": 4.7,
    "ratingsCount": "8.6K",
    "price": "Rp\u00a03,999juta",
    "size": "2.5 GB",
    "age": "4+",
    "language": "EN + 9 More",
    "version": "13.0",
    "icon": "/appstore/icons/logic-pro.png",
    "shots": [
      "/appstore/shots/logic-pro-1.jpg",
      "/appstore/shots/logic-pro-2.jpg",
      "/appstore/shots/logic-pro-3.jpg"
    ],
    "description": "Logic Pro for Mac is a complete collection of sophisticated creative tools for songwriting, beat making, editing and mixing, built around a modern interface that\u2019s designed to get results quickly and also deliver more power whenever it\u2019s needed. Logic Pro includes a massive collection of instruments, effects, loops and samples, providing a complete toolkit to create amazing-sounding music.",
    "whatsNew": "Unified Browser \u2022 Find the perfect sound faster with a redesigned browser that brings your entire library into one place \u2014 loops, one-shots, instrument and effect patches, and plug-in presets \u2022 Add your own custom or third-party sound to the browser and Logic Pro uses music understanding to analyse and classify them,\u2026",
    "reviews": [
      {
        "author": "Galih R.",
        "stars": 5,
        "title": "A whole studio in one app",
        "text": "Session Players write better bass lines than I do. Slightly offended, very impressed."
      },
      {
        "author": "Nadia F.",
        "stars": 5,
        "title": "Sounds expensive",
        "text": "The stock instruments and loops are genuinely record-ready."
      }
    ]
  },
  {
    "id": "davinci-resolve",
    "name": "DaVinci Resolve",
    "subtitle": "Editing, colour, VFX and audio post",
    "section": "create",
    "category": "Photo & Video",
    "developer": "Blackmagic Design Inc",
    "rating": 4.8,
    "ratingsCount": "21K",
    "price": "Gratis",
    "size": "2.5 GB",
    "age": "4+",
    "language": "EN",
    "version": "21.2",
    "icon": "/appstore/icons/davinci-resolve.png",
    "shots": [
      "/appstore/shots/davinci-resolve-1.jpg",
      "/appstore/shots/davinci-resolve-2.jpg",
      "/appstore/shots/davinci-resolve-3.jpg"
    ],
    "description": "DaVinci Resolve 21 Hollywood\u2019s most powerful tools for professional editing, color correction, audio post and visual effects! DaVinci Resolve is the world\u2019s only solution that combines professional editing, color correction, visual effects and audio post production all in one software tool! You can instantly move between editing, color, effects, and audio with a single click. Whether you\u2019re an individual artist, or part of a large team, it\u2019s easy to see why DaVinci Resolve is the standard for high end post production and finishing on more Hollywood feature films, television shows and commercials than any other software.",
    "whatsNew": "\u2022 Support for Apple MacBook Pro with PROLED XDR touch screens. \u2022 Support for Blackmagic Design Gen 6 LUTs. \u2022 Extracted audio files now retain source timecode. \u2022 Multicam clips now open as source clips in source timelines. \u2022 Open in Timeline with Source Viewer supports clips and multicams.",
    "reviews": [
      {
        "author": "Ilham B.",
        "stars": 5,
        "title": "The free version is a gift",
        "text": "Colour page alone beats tools I used to pay monthly for."
      },
      {
        "author": "Sinta R.",
        "stars": 4,
        "title": "Deep but learnable",
        "text": "Fusion took a month to click. The edit and colour pages carried me until then."
      }
    ]
  },
  {
    "id": "imovie",
    "name": "iMovie",
    "subtitle": "Turn your clips into movies",
    "section": "create",
    "category": "Photo & Video",
    "developer": "Apple Distribution International",
    "rating": 4.6,
    "ratingsCount": "14K",
    "price": "Gratis",
    "size": "3.6 GB",
    "age": "4+",
    "language": "EN + 29 More",
    "version": "10.4.6",
    "icon": "/appstore/icons/imovie.png",
    "shots": [
      "/appstore/shots/imovie-1.jpg",
      "/appstore/shots/imovie-2.jpg",
      "/appstore/shots/imovie-3.jpg"
    ],
    "description": "With a streamlined design and intuitive editing features, iMovie lets you create Hollywood-style trailers and beautiful movies like never before. Browse your video library, share favourite moments and create movies that you can edit at resolutions up to 4K. You can even start editing movies on an iPhone or iPad, and finish them on a Mac. Browse and share video \u2022 See all your video clips and photos organised in one place \u2022 Quickly share a clip or a portion of a clip \u2022 Background import lets you begin watching and sharing video instantly Make Hollywood-style trailers \u2022 Choose from 29 trailer templates with stunning graphics and original scores by some of the world's top\u2026",
    "whatsNew": "\u2022 This update includes stability improvements and bug fixes Recently Added \u2022 Edit videos with Cinematic mode effects recorded in Final Cut Camera to adjust focus points and depth of field* * Requires macOS 27 or later",
    "reviews": [
      {
        "author": "Putri M.",
        "stars": 5,
        "title": "Family videos in minutes",
        "text": "Trailers make our holiday clips look like cinema. Grandma approves."
      },
      {
        "author": "Andi S.",
        "stars": 4,
        "title": "Perfect first editor",
        "text": "Everything a beginner needs, nothing they don't."
      }
    ]
  },
  {
    "id": "xcode",
    "name": "Xcode",
    "subtitle": "Develop, test and distribute apps",
    "section": "develop",
    "category": "Developer Tools",
    "developer": "Apple Distribution International",
    "rating": 4.2,
    "ratingsCount": "7.9K",
    "price": "Gratis",
    "size": "3.1 GB",
    "age": "4+",
    "language": "EN",
    "version": "27.2",
    "icon": "/appstore/icons/xcode.png",
    "shots": [
      "/appstore/shots/xcode-1.jpg",
      "/appstore/shots/xcode-2.jpg",
      "/appstore/shots/xcode-3.jpg"
    ],
    "description": "Xcode offers the tools you need to develop, test, and distribute apps for Apple platforms, including generative intelligence powered by frontier coding agents and models, advanced profiling and debugging tools, and simulators for Apple devices. It enables a unified workflow that spans from the earliest stages of app development to testing, debugging, optimization, and app distribution to testers and users. And with the Swift programming language, Xcode makes developing apps easy and fun. Device Hub enables rapid prototyping and testing of your app on both physical devices and simulators, with dynamic resizing and adjustable appearance.",
    "whatsNew": "Xcode 27.2 includes Swift 6.4 and SDKs for iOS 27.2, iPadOS 27.2, tvOS 27.2, watchOS 27.2, visionOS 27.2, and macOS 27.2. This update adds support for Touch on MacBook Pro with PROLED XDR Display, so you can test how your app responds to real touch input in Previews and Device Hub.",
    "reviews": [
      {
        "author": "Fikri Z.",
        "stars": 5,
        "title": "Home for Apple development",
        "text": "Simulators, Instruments and the debugger \u2014 the whole workshop in one place."
      },
      {
        "author": "Mega C.",
        "stars": 4,
        "title": "Big but essential",
        "text": "It's a hefty download, but there's no building Apple apps without it."
      }
    ]
  },
  {
    "id": "transporter",
    "name": "Transporter",
    "subtitle": "Deliver content to App Store Connect",
    "section": "develop",
    "category": "Developer Tools",
    "developer": "Apple Distribution International",
    "rating": 4.5,
    "ratingsCount": "1.2K",
    "price": "Gratis",
    "size": "57 MB",
    "age": "4+",
    "language": "EN + 32 More",
    "version": "1.4.5",
    "icon": "/appstore/icons/transporter.png",
    "shots": [
      "/appstore/shots/transporter-1.jpg",
      "/appstore/shots/transporter-2.jpg",
      "/appstore/shots/transporter-3.jpg"
    ],
    "description": "Transporter is the simple and easy way to deliver content to Apple. Easily send apps, music, movies, TV shows or books for distribution on the App Store, Apple Music, Apple TV, Apple Books or iTunes Store. \u2022 Drag and drop your content into Transporter to get started. \u2022 Validate and upload multiple files simultaneously for fast delivery. \u2022 View delivery progress, including validation warnings, errors and delivery logs, so you can quickly fix any issues. \u2022 See a history of past deliveries, including date and time. \u2022 Get push notifications when your app completes delivery, starts processing, and imports successfully or fails to import.",
    "whatsNew": "This update includes stability improvements and bug fixes.",
    "reviews": [
      {
        "author": "Dimas A.",
        "stars": 5,
        "title": "Uploads just work",
        "text": "Drag the .ipa, watch it land in App Store Connect. Done."
      },
      {
        "author": "Rani K.",
        "stars": 4,
        "title": "Simple and reliable",
        "text": "Validation messages are clear when a build has problems."
      }
    ]
  },
  {
    "id": "transmit-5",
    "name": "Transmit 5",
    "subtitle": "The gold standard of file transfer",
    "section": "develop",
    "category": "Developer Tools",
    "developer": "Panic, Inc.",
    "rating": 4.6,
    "ratingsCount": "2.8K",
    "price": "Gratis",
    "size": "36 MB",
    "age": "4+",
    "language": "EN + 4 More",
    "version": "5.11.7",
    "icon": "/appstore/icons/transmit-5.png",
    "shots": [
      "/appstore/shots/transmit-5-1.jpg",
      "/appstore/shots/transmit-5-2.jpg",
      "/appstore/shots/transmit-5-3.jpg"
    ],
    "description": "The gold standard of macOS file transfer apps just drove into the future. Transmit 5 is here. Upload, download, and manage files on tons of servers with an easy, familiar, and powerful UI. Transmit 5 has\u2026 MORE SERVERS. Transmit now connects to 11 new cloud services, like Backblaze B2, Box, Google Drive, DreamObjects, Dropbox, Microsoft Azure, and Rackspace Cloud Files. And yes, Transmit still handles the classics \u2014 FTP, SFTP, WebDAV, and S3 \u2014 better than any. We make complex services drag-and-drop simple. MORE SYNC. Transmit 5 now includes Panic Sync, our secure and fast way to sync your sites.",
    "whatsNew": "\u2022 Fixed drag and drop of file browser items when using column view",
    "reviews": [
      {
        "author": "Joko N.",
        "stars": 5,
        "title": "Fastest SFTP I've used",
        "text": "Syncs a whole deploy folder before other clients finish connecting."
      },
      {
        "author": "Dian R.",
        "stars": 5,
        "title": "Panic quality",
        "text": "Beautiful, quick, and the rules/favourites system is unmatched."
      }
    ]
  },
  {
    "id": "testflight",
    "name": "TestFlight",
    "subtitle": "Test beta versions of apps",
    "section": "develop",
    "category": "Developer Tools",
    "developer": "Apple Distribution International",
    "rating": 4.8,
    "ratingsCount": "39K",
    "price": "Gratis",
    "size": "23 MB",
    "age": "12+",
    "language": "EN + 43 More",
    "version": "4.4.1",
    "icon": "/appstore/icons/testflight.jpg",
    "shots": [
      "/appstore/shots/testflight-1.jpg",
      "/appstore/shots/testflight-2.jpg",
      "/appstore/shots/testflight-3.jpg"
    ],
    "description": "TestFlight makes it easy to test beta versions of apps and App Clips to provide valuable feedback to developers before they release their apps on the App Store. Developers can invite testers through email or a public link. When you test a beta app or App Clip, Apple collects and sends crash logs, usage information and any feedback you submit to the developer. The developer may use this information to improve their app and related products. Apple may use crash logs and usage information to improve our products and services. For instructions on installation, testing and feedback submission, and for details on how your data is handled, see testflight.apple.com.",
    "whatsNew": "With this update, TestFlight includes: \u2022 Support for iPhone Duo. \u2022 Stability improvements and bug fixes.",
    "reviews": [
      {
        "author": "Eko J.",
        "stars": 5,
        "title": "Beta testing made simple",
        "text": "Invite link, install, done. Feedback screenshots are painless."
      },
      {
        "author": "Wulan G.",
        "stars": 4,
        "title": "Essential for testers",
        "text": "All my beta apps in one tidy list with expiry dates up front."
      }
    ]
  },
  {
    "id": "things-3",
    "name": "Things 3",
    "subtitle": "Plan your day, manage your projects",
    "section": "work",
    "category": "Productivity",
    "developer": "Cultured Code GmbH & Co. KG",
    "rating": 4.9,
    "ratingsCount": "6.7K",
    "price": "Rp\u00a0699ribu",
    "size": "23 MB",
    "age": "4+",
    "language": "EN + 8 More",
    "version": "3.25",
    "icon": "/appstore/icons/things-3.png",
    "shots": [
      "/appstore/shots/things-3-1.jpg",
      "/appstore/shots/things-3-2.jpg",
      "/appstore/shots/things-3-3.jpg"
    ],
    "description": "Get things done! The award-winning Things app helps you plan your day, manage your projects, and make real progress toward your goals. Best of all, it\u2019s easy to use. Within the hour, you\u2019ll have everything off your mind and neatly organized\u2014from routine tasks to your biggest life goals\u2014and you can start focusing on what matters today. \u201cThings offers the best combination of design and functionality of any app we tested, with nearly all the features of other power user applications and a delightful interface that never gets in the way of your work.\u201d \u2014Wirecutter, The New York Times KEY FEATURES \u2022 Your To-Dos Your basic building block is the almighty To-Do\u2014each a small step\u2026",
    "whatsNew": "Introducing fully-optimized Touch support on Mac! With intuitive swipe gestures, smooth drag and drop, touch-optimized menus, and numerous refinements throughout, using Things on a touchscreen Mac feels natural, fluid, and effortless. SWIPE \u2022 Swipe right on a to-do to reveal the dialog for scheduling it.",
    "reviews": [
      {
        "author": "Fitri H.",
        "stars": 5,
        "title": "The calm to-do app",
        "text": "Beautiful enough that I actually open it. Headings and deadlines keep projects sane."
      },
      {
        "author": "Agus P.",
        "stars": 5,
        "title": "Worth it",
        "text": "Bought it for the design, stayed for the quick entry and repeats."
      }
    ]
  },
  {
    "id": "fantastical",
    "name": "Fantastical - Calendar",
    "subtitle": "Calendar with natural-language input",
    "section": "work",
    "category": "Productivity",
    "developer": "Flexibits Inc.",
    "rating": 4.6,
    "ratingsCount": "5.3K",
    "price": "Gratis",
    "size": "43 MB",
    "age": "4+",
    "language": "EN + 6 More",
    "version": "4.2.4",
    "icon": "/appstore/icons/fantastical.png",
    "shots": [
      "/appstore/shots/fantastical-1.jpg",
      "/appstore/shots/fantastical-2.jpg",
      "/appstore/shots/fantastical-3.jpg"
    ],
    "description": "Fantastical is the multiple award-winning calendar app with powerful features including intuitive natural language text parsing, a full calendar window with day, week, month, quarter and year views, an ultra-quick access mini window, tasks, time zone support, and much, much more. Fantastical's natural language event and task creation, beautiful calendar views, and ultra-smart event list make it the best calendar and tasks app you'll ever use. Just type in that you have \"Lunch with John on Friday at 1pm\" and Fantastical will schedule it! Or type in \"remind me to Buy Milk on Tuesday\" and Fantastical will create a task with a due date!",
    "whatsNew": "- Improved sizing of task previews when switching from event to task mode - Improved duration handling for tasks created with the parser in a Todoist list - Fixed an issue with date handling over MCP when using multiple languages at once (such as working in English with the system set to French) - Fixed an issue where\u2026",
    "reviews": [
      {
        "author": "Yuni S.",
        "stars": 5,
        "title": "Type it like you'd say it",
        "text": "\u201cLunch with Bimo tomorrow 12:30 at the office\u201d just becomes the event. Magic."
      },
      {
        "author": "Hendra K.",
        "stars": 4,
        "title": "DayTicker is genius",
        "text": "The little timeline strip makes scheduling conflicts obvious at a glance."
      }
    ]
  },
  {
    "id": "microsoft-word",
    "name": "Microsoft Word",
    "subtitle": "Create and edit documents",
    "section": "work",
    "category": "Productivity",
    "developer": "Microsoft Corporation",
    "rating": 4.7,
    "ratingsCount": "48K",
    "price": "Gratis",
    "size": "1.4 GB",
    "age": "4+",
    "language": "EN + 25 More",
    "version": "16.115.2",
    "icon": "/appstore/icons/microsoft-word.png",
    "shots": [
      "/appstore/shots/microsoft-word-1.jpg",
      "/appstore/shots/microsoft-word-2.jpg",
      "/appstore/shots/microsoft-word-3.jpg"
    ],
    "description": "This application requires a qualifying Microsoft 365 subscription. Microsoft 365 includes premium Word, Excel, and PowerPoint apps, 1 TB cloud storage in OneDrive, advanced security, and more, all in one convenient subscription. With Microsoft 365, you get features as soon as they are released ensuring you\u2019re always working with the latest. Create, edit, collaborate, and share documents using Word for Mac. Now it\u2019s easier than ever to write, design, and work seamlessly across your devices & with others. Share your files and collaborate in real time within a document or edit docs attached to emails.",
    "whatsNew": "\u2022 General quality and performance enhancements.",
    "reviews": [
      {
        "author": "Sri D.",
        "stars": 5,
        "title": "The standard, everywhere",
        "text": "Track changes with clients works exactly like the desktop version I grew up on."
      },
      {
        "author": "Tomi W.",
        "stars": 4,
        "title": "Solid with 365",
        "text": "Needs the subscription, but co-authoring with the office is seamless."
      }
    ]
  },
  {
    "id": "slack",
    "name": "Slack for Desktop",
    "subtitle": "Team communication in one place",
    "section": "work",
    "category": "Business",
    "developer": "SLACK TECHNOLOGIES L.L.C.",
    "rating": 4.5,
    "ratingsCount": "32K",
    "price": "Gratis",
    "size": "166 MB",
    "age": "17+",
    "language": "EN + 50 More",
    "version": "4.53.292",
    "icon": "/appstore/icons/slack.png",
    "shots": [
      "/appstore/shots/slack-1.jpg",
      "/appstore/shots/slack-2.jpg",
      "/appstore/shots/slack-3.jpg"
    ],
    "description": "Slack brings team communication and collaboration into one place so you can get more work done, whether you belong to a large enterprise or a small business. Check off your to-do list and move your projects forward by bringing the right people, conversations, tools, and information you need together. Slack is available on any device, so you can find and access your team and your work, whether you\u2019re at your desk or on the go.",
    "whatsNew": "Security guidance \u2022 This release includes security improvements. Updating is recommended.",
    "reviews": [
      {
        "author": "Bayu T.",
        "stars": 5,
        "title": "Our office, in channels",
        "text": "Huddles replaced half our meetings. Search actually finds old files."
      },
      {
        "author": "Ayu L.",
        "stars": 4,
        "title": "Great, mute liberally",
        "text": "Wonderful tool \u2014 set your notifications up on day one and it's calm."
      }
    ]
  },
  {
    "id": "todoist",
    "name": "Todoist: To-Do List & Calendar",
    "subtitle": "To-do list and task manager",
    "section": "work",
    "category": "Productivity",
    "developer": "Todoist Inc.",
    "rating": 4.8,
    "ratingsCount": "19K",
    "price": "Gratis",
    "size": "158 MB",
    "age": "4+",
    "language": "EN + 17 More",
    "version": "9.36.2",
    "icon": "/appstore/icons/todoist.png",
    "shots": [
      "/appstore/shots/todoist-1.jpg",
      "/appstore/shots/todoist-2.jpg",
      "/appstore/shots/todoist-3.jpg"
    ],
    "description": "You have enough on your plate without fighting your productivity tools. Todoist is the task manager that bridges personal and professional productivity, without the complexity tax. Join 50+ million people and teams who trust Todoist as their second brain to organize work, life, and everything in between. \u2192 Turn chaos into clarity. Clarity doesn\u2019t come from bloated software with a bunch of bells and whistles; it comes from getting everything out of your head and into a tool that\u2019s easy to set up and easy to use. Todoist helps you organize what matters so you can focus on doing, not configuring. \u2192 Capture naturally. Your brain is for having ideas, not holding them.",
    "whatsNew": "We\u2019ve done the usual fixing and squashing to keep things working as they should be. Select \u201cWhat\u2019s New\u201d in your settings to view even more polishes and bug squishes.",
    "reviews": [
      {
        "author": "Nanda V.",
        "stars": 5,
        "title": "Capture in one keystroke",
        "text": "Quick Add with dates in plain language. My inbox zero is real now."
      },
      {
        "author": "Rio M.",
        "stars": 5,
        "title": "Karma keeps me honest",
        "text": "Streaks and points shouldn't work on an adult. They absolutely do."
      }
    ]
  },
  {
    "id": "sneaky-sasquatch",
    "name": "Sneaky Sasquatch",
    "subtitle": "Live the life of a Sasquatch",
    "section": "arcade",
    "category": "Games",
    "developer": "Apple Distribution International",
    "rating": 4.8,
    "ratingsCount": "4.1K",
    "price": "Gratis",
    "size": "317 MB",
    "age": "4+",
    "language": "EN + 12 More",
    "version": "2.2.2",
    "icon": "/appstore/icons/sneaky-sasquatch.png",
    "shots": [
      "/appstore/shots/sneaky-sasquatch-1.jpg",
      "/appstore/shots/sneaky-sasquatch-2.jpg",
      "/appstore/shots/sneaky-sasquatch-3.jpg"
    ],
    "description": "Apple Arcade Game of the Year Winner! Live the life of a Sasquatch and do regular everyday Sasquatch stuff like: - Sneak around campsites - Disguise yourself in human clothing - Eat food from unguarded coolers and picnic baskets - Play a quick 9 holes at the golf course - Adopt a lost dog and take care of it - Go fishing at the lake - Cook sausages on an engine block - Crush cars with a monster truck - Get chased around by the park ranger - Dig up buried treasure - Take a driving test and get your driver\u2019s license - Shred some powder at the ski hill - Work as a doctor and diagnose patients with laboratory tests, X-rays, and an electrocardiogram - Buy, upgrade, and race\u2026",
    "whatsNew": "We're still working on a bigger update, but we added some small things: - The game now supports iPhone Duo - iPad multitasking support, so you can sneak around while doing other things - Improved translations for all supported languages - Fixed some bird watching bugs, so the birds should behave a lot better now\u2026",
    "reviews": [
      {
        "author": "Raka D.",
        "stars": 5,
        "title": "Peak cosy chaos",
        "text": "Stole a golf cart, won a race, napped in a ranger station. Perfect game."
      },
      {
        "author": "Intan L.",
        "stars": 5,
        "title": "Funny for all ages",
        "text": "My kid and I fight over who plays. The disguise system is brilliant."
      }
    ]
  },
  {
    "id": "hello-kitty-island-adventure",
    "name": "Hello Kitty Island Adventure",
    "subtitle": "Open-world adventure with friends",
    "section": "arcade",
    "category": "Games",
    "developer": "Sunblink Entertainment LLC",
    "rating": 4.9,
    "ratingsCount": "2.1K",
    "price": "Gratis",
    "size": "3 GB",
    "age": "4+",
    "language": "EN + 13 More",
    "version": "3.1.5",
    "icon": "/appstore/icons/hello-kitty-island-adventure.jpg",
    "shots": [
      "/appstore/shots/hello-kitty-island-adventure-1.png",
      "/appstore/shots/hello-kitty-island-adventure-2.png",
      "/appstore/shots/hello-kitty-island-adventure-3.png"
    ],
    "description": "OPEN WORLD ADVENTURE Welcome to Big Adventures Park, where friendships are key and adventure is just around the corner! Join your supercute new friends in a gorgeous world teeming with adorable creatures, delicious food, and many mysteries to explore. HELLO KITTY AND FRIENDS Get to know supercute and friendly faces like Hello Kitty, Kuromi, Cinnamoroll, and more by discovering their likes, questing alongside them, and eventually becoming best friends. Craft rare items, solve ancient puzzles, and decorate cabins to bring new visitors and create your ultimate island paradise.",
    "whatsNew": "Give & Gather: Warm up for a cosy festive season! Share handcrafted gifts with your friends and collect Nordic-inspired outfits, festive furniture, and returning holiday favourites.",
    "reviews": [
      {
        "author": "Maya T.",
        "stars": 5,
        "title": "Pure comfort gaming",
        "text": "Decorating cabins and befriending everyone is my evening ritual now."
      },
      {
        "author": "Laras P.",
        "stars": 5,
        "title": "So much to do",
        "text": "Quests, cooking, gifting \u2014 the island keeps surprising me weeks in."
      }
    ]
  },
  {
    "id": "crossy-road-castle",
    "name": "Crossy Road Castle",
    "subtitle": "An endless spinning tower of fun",
    "section": "arcade",
    "category": "Games",
    "developer": "Hipster Whale Pty Ltd",
    "rating": 4.5,
    "ratingsCount": "1.8K",
    "price": "Gratis",
    "size": "337 MB",
    "age": "4+",
    "language": "EN + 13 More",
    "version": "12.5",
    "icon": "/appstore/icons/crossy-road-castle.png",
    "shots": [
      "/appstore/shots/crossy-road-castle-1.jpg",
      "/appstore/shots/crossy-road-castle-2.jpg",
      "/appstore/shots/crossy-road-castle-3.jpg"
    ],
    "description": "Bring your friends and see how far you can get in this endless spinning tower of arcade fun! Keep climbing as high as you can. Every run is different. Highlights: Play Together: Designed for co-operative arcade platforming chaos. You can also play solo, but everything\u2019s more fun with friends, right? Connect Easily: Connect all players on a single device with game controllers, or connect together across multiple devices (or any mix that suits you). Collect Everything: Unlock Crossy Chicken and friends. Dress up in silly hats. Find New Stuff: With procedurally generated levels and variations, your tower run will be different every time!",
    "whatsNew": "Bug fixes and improvements.",
    "reviews": [
      {
        "author": "Fajar N.",
        "stars": 4,
        "title": "Chaotic with friends",
        "text": "Four players, one tower, endless betrayal. Couch multiplayer gold."
      },
      {
        "author": "Citra D.",
        "stars": 5,
        "title": "One more floor\u2026",
        "text": "Runs are short, deaths are silly, and the hats are excellent."
      }
    ]
  },
  {
    "id": "stray",
    "name": "Stray",
    "subtitle": "A cat, a drone, a forgotten city",
    "section": "play",
    "category": "Games",
    "developer": "Annapurna Games, LLC",
    "rating": 4.8,
    "ratingsCount": "3.9K",
    "price": "Rp\u00a0429ribu",
    "size": "8.2 GB",
    "age": "9+",
    "language": "EN + 13 More",
    "version": "1.1",
    "icon": "/appstore/icons/stray.png",
    "shots": [
      "/appstore/shots/stray-1.jpg",
      "/appstore/shots/stray-2.jpg",
      "/appstore/shots/stray-3.jpg"
    ],
    "description": "Lost, alone and separated from family, a stray cat must untangle an ancient mystery to escape a long-forgotten city. Stray is a third-person cat adventure game set amidst the detailed, neon-lit alleys of a decaying cybercity and the murky environments of its seedy underbelly. Roam surroundings high and low, defend against unforeseen threats and solve the mysteries of this unwelcoming place inhabited by curious droids and dangerous creatures. See the world through the eyes of a cat and interact with the environment in playful ways. Be stealthy, nimble, silly, and sometimes as annoying as possible with the strange inhabitants of this mysterious world.",
    "whatsNew": "Small bug fixes and changes to metadata. Thank you for playing Stray!",
    "reviews": [
      {
        "author": "Yusuf H.",
        "stars": 5,
        "title": "Played it with my cat watching",
        "text": "She judged my platforming. The city is gorgeous and the meow button is essential."
      },
      {
        "author": "Sari W.",
        "stars": 5,
        "title": "Short and unforgettable",
        "text": "Six hours, zero filler, and an ending that stayed with me for days."
      }
    ]
  },
  {
    "id": "resident-evil-village",
    "name": "Resident Evil Village for Mac",
    "subtitle": "Survival horror like never before",
    "section": "play",
    "category": "Games",
    "developer": "CAPCOM Co., Ltd",
    "rating": 4.6,
    "ratingsCount": "2.6K",
    "price": "Rp\u00a0490ribu",
    "size": "34 GB",
    "age": "17+",
    "language": "EN + 12 More",
    "version": "1.1.8",
    "icon": "/appstore/icons/resident-evil-village.png",
    "shots": [
      "/appstore/shots/resident-evil-village-1.jpg",
      "/appstore/shots/resident-evil-village-2.jpg",
      "/appstore/shots/resident-evil-village-3.jpg"
    ],
    "description": "Experience survival horror like never before in the 8th major installment in the Resident Evil franchise - Resident Evil Village. With detailed graphics, intense first-person action and masterful storytelling, the terror has never felt more realistic. ------------------------------------------------------------ \u25a0In-App Purchases \u25a0Resident Evil Village (Base Game) \u30fbThe Trauma Pack DLC \u30fbSamurai Edge - AW Model-01 \u30fbResident Evil 7 Found Footage Filter \u30fbResident Evil 7 Tape Recorder Save Point \u30fbSaferoom Music \"Go Tell Aunt Rhody\" \u30fbMr.",
    "whatsNew": "\u30fbAdded Polish to the text languages and Latin American Spanish to the voice languages.",
    "reviews": [
      {
        "author": "Bambang S.",
        "stars": 5,
        "title": "Terrifyingly beautiful on Mac",
        "text": "MetalFX keeps it smooth and the castle looks incredible. Play with headphones."
      },
      {
        "author": "Galih R.",
        "stars": 4,
        "title": "Lady D delivers",
        "text": "A gothic roller coaster. The factory section dragged a little for me."
      }
    ]
  },
  {
    "id": "firewatch",
    "name": "Firewatch",
    "subtitle": "A mystery in the Wyoming wilderness",
    "section": "play",
    "category": "Games",
    "developer": "Panic, Inc.",
    "rating": 4.7,
    "ratingsCount": "3.3K",
    "price": "Rp\u00a0399ribu",
    "size": "2.2 GB",
    "age": "17+",
    "language": "EN",
    "version": "1.0.9",
    "icon": "/appstore/icons/firewatch.png",
    "shots": [
      "/appstore/shots/firewatch-1.jpg",
      "/appstore/shots/firewatch-2.jpg",
      "/appstore/shots/firewatch-3.jpg"
    ],
    "description": "Firewatch is a single-player first-person mystery set in the Wyoming wilderness. (NOTE: Firewatch is a video game about adults having adult conversations about adult things. If you plan on playing with a younger gamer, that might be good to know going in.) (GRAPHICS NOTE: dedicated graphics are required for a smooth experience. Mac Pros, 5K iMacs, and 15\" MacBook Pros 2014 or newer are recommended.) The year is 1989. You are a man named Henry who has retreated from his messy life to work as a fire lookout in the Wyoming wilderness. Perched high atop a mountain, it\u2019s your job to look for smoke and keep the wilderness safe.",
    "whatsNew": "\u2022 Fixed a potential crash that could occur on load screens \u2022 Fixed a frame rate drop when examining many objects And as a refresher, in 1.0.8 we: \u2022 Added Japanese language subtitles \u2022 Fixed a black screen/graphic corruption issue on specific Mac models running macOS 10.13 (High Sierra) \u2022 Improved overall performance\u2026",
    "reviews": [
      {
        "author": "Dewi A.",
        "stars": 5,
        "title": "Two voices carry a whole game",
        "text": "The radio conversations feel heartbreakingly real. That ending\u2026"
      },
      {
        "author": "Reza F.",
        "stars": 5,
        "title": "A walk worth taking",
        "text": "Four hours of golden-hour forest and a story I still think about."
      }
    ]
  }
];

export const storeAppById = (id) => STORE_APPS.find((a) => a.id === id);
export const storeAppsBySection = (section) => STORE_APPS.filter((a) => a.section === section);
export const storeAppsByCategory = (category) => STORE_APPS.filter((a) => a.category === category);
export const STORE_CATEGORIES = [...new Set(STORE_APPS.map((a) => a.category))]
  .map((name) => ({ name, count: STORE_APPS.filter((a) => a.category === name).length, G: CATEGORY_ICONS[name] || LayoutGrid }));

/* Discover editorial (hero + story cards link into product pages; the
   card art is the featured app's first real screenshot). */
export const STORE_HERO = {
  appId: "stray", eyebrow: "FEATURED GAME",
  headline: "Stray: The City, Through a Cat's Eyes",
  sub: "Lost, alone and separated from family, a stray cat must untangle an ancient mystery to escape a long-forgotten city.",
};
export const STORE_STORIES = [
  {
    appId: "final-cut-pro", eyebrow: "PRO VIDEO",
    headline: "Final Cut Pro: Edit at the Speed of Thought",
    sub: "Magnetic timeline, machine-learning tools and blazing exports on Apple silicon.",
  },
  {
    appId: "sneaky-sasquatch", eyebrow: "APPLE ARCADE",
    headline: "Sneaky Sasquatch: Live Your Best Sasquatch Life",
    sub: "Sneak snacks, drive golf carts and cause gentle chaos around the campground.",
  },
];
/* "Best New Apps and Updates" on Discover (also reused by See All). */
export const STORE_BEST_NEW = ["pixelmator-pro", "xcode", "hello-kitty-island-adventure", "things-3", "davinci-resolve", "resident-evil-village"];
