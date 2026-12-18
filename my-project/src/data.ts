import type { IconName } from './icons.ts'

// Content shared by the portfolio, project dialogs and chat.
const roles = ['AI Engineer', 'Full Stack Developer', 'UI Specialist']

export const profile = {
  name: 'Mic Dahryl Caybin',
  roles,
  role: roles.join(', '),
  location: 'Sikatuna, Bohol, Philippines',
  shortLocation: 'Bohol, PH',
  timeZone: 'Asia/Manila',

  // Shows the "Available for work" indicator. Set to false when you're fully booked.
  available: true,

  intro:
    'I turn ideas into web and mobile apps that work well, run fast, and are accessible and easy for everyone to use.',

  about: [
    'I’m a third-year Computer Science student from Sikatuna, Bohol. I build AI features, develop full-stack web and mobile apps, and design accessible interfaces.',
    'For SPOT, I designed the screens students use to share their work. I also trained a model to recognize 14 talent categories in photos and built the API that connects it to the app.',
  ],

  // Put your CV in the public/ folder (for example public/cv.pdf) and write '/cv.pdf'.
  // Leave it empty to hide the "Download CV" button.
  cvUrl: '',

  email: 'caybinmicdahryl@gmail.com',

  // Contact form: create a free form at https://formspree.io and paste its ID here
  // (the part after /f/ in the form URL, for example 'xyzabcde').
  // Leave it empty and the form will open the visitor's email app instead.
  formspreeId: 'xaeqjanl',

  // "Ask me anything" chat. Leave it empty and the chat answers from this file only (free, instant).
  // To let it answer any question with AI, set up supabase/functions/chat (steps at the top of that file)
  // and paste the function's URL here, for example 'https://abcdefgh.supabase.co/functions/v1/chat'.
  chatUrl: '',

  // Supported icons: GitHub, LinkedIn, X / Twitter, Instagram. Anything else gets a link icon.
  socials: [
    { label: 'GitHub', url: 'https://github.com/miccyyxxmhrga01' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/mic-dahryl-caybin-6a995a403/' },
  ],
}

export const facts: Fact[] = [
  { icon: 'graduation', value: 'Computer Science', label: '3rd-year student' },
  { icon: 'mapPin', value: 'Sikatuna, Bohol', label: 'Philippines' },
]

// Each group becomes a column in the Lab section.
export const skillGroups: { title: string; icon: IconName; items: string[] }[] = [
  { title: 'AI & machine learning', icon: 'sparkles', items: ['TensorFlow', 'scikit-learn', 'Gemini API', 'Claude API', 'Ollama', 'Whisper'] },
  { title: 'Frontend & UI', icon: 'monitor', items: ['TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'Vite', 'PWA'] },
  { title: 'UI design & motion', icon: 'pen', items: ['Figma', 'Design Systems', 'Accessibility', 'Framer Motion', 'WebGL', 'GLSL'] },
  { title: 'Backend & APIs', icon: 'code', items: ['Node.js', 'Python', 'FastAPI', 'Flask', 'REST APIs', 'Stripe'] },
  { title: 'Mobile', icon: 'phone', items: ['Android', 'Kotlin', 'Jetpack Compose', 'Java'] },
  { title: 'Cloud & data', icon: 'database', items: ['PostgreSQL', 'Supabase', 'Firebase', 'Cloudinary', 'Vercel'] },
]

export const skills = skillGroups.flatMap(group => group.items)

// The first nine entries are featured. The rest appear in a compact list.
export const projects: Project[] = [
  {
    title: 'Aion: Local-First AI Memory Hub & 3D Cortex',
    category: 'AI Systems & 3D Web App',
    year: '2026',
    summary:
      'Share one local memory across AI assistants and explore connections between notes in 3D.',
    description:
      'Aion Memory connects Claude, Codex, Antigravity, ChatGPT, and Gemini to a single local UTF-8 Markdown vault with zero cloud lock-in. It pairs a Python stdio MCP server and Obsidian vault integration with a React + Three.js 3D neural cortex dashboard that maps notes and wikilink connections, generates 1-click Context Packs, and ships as a standalone WebView2 Windows desktop app.',
    highlights: [
      'Interactive Three.js 3D neural cortex mapping every vault note and pulsing directional wikilink connections',
      'Local stdio MCP bridge exposing save, search, read, recent, and shared Smart Auto-Memory capture tools',
      'Plain UTF-8 Markdown storage with atomic cross-process file locking and strict local security boundaries',
      '1-Click Context Pack generator, live vault auto-refresh, and slide-over Markdown reader/editor',
      'Bundled Windows desktop app (WebView2 + .NET) and optional Obsidian community plugin',
    ],
    tech: ['Python', 'TypeScript', 'React', 'Three.js', 'MCP', 'Vite', 'C#'],
    codeUrl: 'https://github.com/miccyyxxmhrga01/aion-memory',
    hue: 245,
    logo: '/projects/aion-logo.svg',
  },
  {
    title: 'Selene: Cinematic 3D Lunar Atlas',
    category: 'Interactive 3D & WebGL',
    year: '2026',
    summary:
      'Explore the Moon in 3D, follow its phases and find the Apollo landing sites using NASA imagery.',
    description:
      'Selene is a cinematic, scroll-driven atlas of the Moon powered by a custom WebGL 2 globe renderer and GLSL crater-shading fragment shader. Built over NASA LROC color and LOLA elevation maps with a Canvas 2D fallback, it guides visitors through four interactive chapters—Overview, Surface, Phases, and Apollo 11–17 landing sites—and compiles into a single self-contained offline HTML bundle.',
    highlights: [
      'Custom WebGL 2 sphere renderer and GLSL fragment shader shading craters from NASA LOLA elevation gradients',
      'Four guided chapters covering Overview, Near/Far Surface, Lunar Phases, and all six Apollo landing sites',
      'Smooth scroll, swipe, keyboard, and drag-to-rotate controls with optional ambient sound and reduced-motion support',
      'Canvas 2D fallback renderer for browsers without WebGL 2 and a single-file offline standalone HTML build',
    ],
    tech: ['JavaScript', 'WebGL', 'GLSL', 'Vite', 'HTML', 'CSS'],
    image: { src: '/projects/selene-preview.png', width: 1440, height: 900, alt: 'The Lunar Atlas with a sunlit 3D Moon' },
    codeUrl: 'https://github.com/miccyyxxmhrga01/selene-cinematic-web',
    hue: 220,
  },
  {
    title: 'Schedula: Academic Class & Room Scheduling System',
    category: 'Web App · UI Systems',
    year: '2026',
    summary:
      'Build class timetables and spot conflicts between rooms, instructors and sections as you schedule.',
    description:
      'SCHEDULA unifies academic class, faculty, and classroom scheduling inside a pure-white light-mode interface with warm solar-orange lighting motion. It pairs a 7-page viewport-locked showcase deck with isolated Admin, Faculty, and read-only Student workspaces, checking every class slot against room, instructor, and section overlaps in real time via reactive localStorage persistence with zero external backend.',
    highlights: [
      '7-page viewport-locked showcase deck (100dvh) with keyboard, wheel, and floating dock navigation',
      'Live 3-way Conflict Shield catching classroom, faculty, and section overlaps with 1-click Auto-Resolve & Re-Scan',
      'Dedicated Admin master timetable CRUD, Faculty teaching hub & change requests, and read-only Student portal',
      'Pure-white solar lighting system with Framer Motion transitions, cursor spotlight halos, and zero-backend persistence',
    ],
    tech: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    image: { src: '/projects/schedula-preview.png', width: 1024, height: 640, alt: 'Schedula showing three classes and a conflict check' },
    codeUrl: 'https://github.com/miccyyxxmhrga01/schedula',
    hue: 24,
  },
  {
    title: 'Flippyy: AI Flashcard Studio & Spaced-Repetition App',
    category: 'AI · Mobile & Web App',
    year: '2026',
    summary:
      'Turn slides, PDFs and photos into flashcards, then study offline or export a deck to Anki.',
    description:
      'Flippyy is a Periwinkle Dawn neumorphic flashcard studio available as an installable PWA and Capacitor 7 Android APK. Upload PDF, PPTX, DOCX, or camera-snapped textbook and whiteboard photos to generate atomic Q&A, Cloze, KaTeX math, code-trace, and 2D Image Occlusion cards via Gemini AI, then study offline with FSRS spaced repetition, IndexedDB mirroring, optional Supabase sync, and client-side Anki .apkg export.',
    highlights: [
      'Multimodal ingestion of PDF, PPTX, DOCX, and snapped photos via the Gemini Interactions API with outline page-range scoping',
      'Interactive 2D Image Occlusion editor, KaTeX math, syntax-highlighted code blocks, and subject-specific study lenses',
      '3D flip study arena powered by ts-fsrs spaced repetition, Exam Cram mode, and an on-demand AI Coach',
      'Offline-first IndexedDB storage (Dexie), queued photo outbox, optional Supabase sync, and offline Anki .apkg export',
      'Wrapped into a native Android APK via Capacitor 7 with native camera capture and share-sheet exports',
    ],
    tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Gemini AI', 'Supabase', 'Capacitor', 'PWA'],
    image: { src: '/projects/flippyy-preview.svg', width: 1200, height: 560, alt: 'A coding flashcard on desktop and a diagram quiz on Android' },
    liveUrl: 'https://flashcad-app.vercel.app',
    liveLabel: 'Open app',
    codeUrl: 'https://github.com/miccyyxxmhrga01/flashcad-app',
    hue: 235,
    logo: '/projects/flippyy-logo.png',
  },
  {
    title: 'Folio: Portfolio Builder & ATS Resume Studio',
    category: 'Full Stack · Collaboration',
    year: '2026',
    status: 'Collaborated',
    summary:
      'A collaborative project for building a portfolio and résumé from the same content, with 41 portfolio templates.',
    description:
      'Collaborated on Folio, a Next.js 16 and React 19 editorial portfolio and ATS resume platform powered by a single structured content schema. Creators switch between 41 templates (21 free, 20 Pro) and 5 single-column PDF resume layouts in a live visual editor or zero-signup /try sandbox, publish immutable snapshots to custom domains, and track cookieless analytics alongside Supabase RLS, Stripe billing, and Claude AI writing assistance.',
    highlights: [
      '41 switchable portfolio templates across 7 classic & dedicated layout engines (including Monolith, Horizon, Edition, and Alloy)',
      'Live visual editor & zero-signup /try sandbox with undo/redo, autosave, and desktop/tablet/mobile device previews',
      '5 single-column ATS-parseable PDF resume layouts with named snapshots and server-side Claude writing assistant',
      'Immutable snapshot publishing, verified custom domains via Vercel API, Stripe billing, and cookieless analytics',
    ],
    tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Stripe', 'Claude API'],
    image: { src: '/projects/folio-preview.png', width: 1024, height: 576, alt: 'Three portfolio templates in Folio' },
    codeUrl: 'https://github.com/disbandedfeelings/Folio',
    hue: 155,
  },
  {
    title: 'SPOT: Campus Talent App',
    category: 'Mobile App',
    year: '2026',
    summary:
      'Bohol Island State University students share performances, discover talent and join campus events.',
    description:
      'SPOT is a social app made for the BISU campus. Students share photos, videos and stories of their talents, find events and communities, and message each other. Built with Kotlin and Jetpack Compose, using Supabase for accounts, the database and real-time chat, and Cloudinary for photos and videos.',
    highlights: [
      'Posts, reels and stories with photo and video editing',
      'Real-time messaging and push notifications',
      'Events with applications, communities and collaborations',
      'AI that suggests captions and recognizes talents in photos',
      'Share links that open straight in the app',
    ],
    tech: ['Kotlin', 'Jetpack Compose', 'Supabase', 'Firebase', 'Cloudinary', 'TensorFlow'],
    liveUrl: 'https://spot-bisu.web.app',
    liveLabel: 'Get the app',
    codeUrl: 'https://github.com/miccyyxxmhrga01/SPOT-App',
    device: 'phone',
    hue: 45,
    logo: '/projects/spot-logo.png',
  },
  {
    title: 'Univia: Campus Organization Platform',
    category: 'Mobile & Web App',
    year: '2026',
    summary:
      'Students at BISU Balilihan can find and join organizations, sign documents and renew memberships on Android or the web.',
    description:
      'Univia brings campus organizations together for students, officers, and coordinators at BISU Balilihan. Students discover chapters with smart matching, submit membership requests, view QR Student IDs, and message their organizations, while officers and coordinators manage posts, files, PDF document signing, and renewals across native Android and React web apps.',
    highlights: [
      'Native Android app (Kotlin) paired with a mobile-first React + TypeScript web app',
      'Dedicated workspaces for students, organization officers, and campus coordinators',
      'Smart organization matching, custom membership forms, and live request tracking',
      'PDF document signing with attestations, exports, and folder-organized file libraries',
      'QR Student IDs, chapter chat, real-time notifications, and Ask Univia AI support',
    ],
    tech: ['Kotlin', 'React', 'TypeScript', 'Supabase', 'Firebase', 'Cloudinary'],
    liveUrl: 'https://univia-app-sigma.vercel.app',
    liveLabel: 'Get the app',
    codeUrl: 'https://github.com/miccyyxxmhrga01/univia-app',
    device: 'phone',
    hue: 265,
    image: { src: '/projects/univia-preview.png', width: 1280, height: 800, alt: 'Document signing on two Univia mobile screens' },
    logo: '/projects/univia-logo.png',
  },
  {
    title: 'Hiraya: Daily Quote & Time-Capsule PWA',
    category: 'Progressive Web App',
    year: '2026',
    summary:
      'Open a daily quote in English or Tagalog, save a favorite and write a letter to your future self.',
    description:
      'Hiraya (from "hiraya manawari") is a calm, bilingual English and Tagalog daily reflection and time-capsule PWA crafted with Morning Sky-Blue glassmorphism and soft neumorphism. Instead of endless feeds, users break one sealed envelope each morning for an AI-generated or curated quote, save rare Golden Notes to a Keepsake jar with 9:16 story exports, and lock personal letters to their future self with iOS Web Push reminders.',
    highlights: [
      'Press-and-hold 3D wax-seal envelope ritual with rare 1-in-20 Golden Notes',
      'Bilingual English & Tagalog reflections powered server-side by Gemini 3.5 Flash-Lite with 65 curated fallbacks',
      'Live blurred Open-Meteo weather sky, nighttime sky mode, and 9:16 Keepsake PNG share cards',
      'Time-capsule "Letters to Future Me" locked for 30 days, 6 months, 1 year, or custom dates',
      'Installable iOS & Android PWA with Web Push morning reminders, Supabase RLS sync, and offline support',
    ],
    tech: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Supabase', 'Gemini AI', 'PWA'],
    image: { src: '/projects/hiraya-preview.png', width: 1280, height: 640, alt: 'A sealed envelope and the daily quote it reveals in Hiraya' },
    liveUrl: 'https://hiraya-app-xi.vercel.app',
    liveLabel: 'Open app',
    codeUrl: 'https://github.com/miccyyxxmhrga01/hiraya-app',
    hue: 205,
    logo: '/projects/hiraya-logo.png',
  },
  {
    title: 'Axis: Offline AI Voice Assistant',
    category: 'Desktop & AI App',
    year: '2026',
    summary:
      'Control Windows and talk to a voice assistant that runs speech recognition and Gemma 3 offline.',
    description:
      'Axis (formerly Nexa) is a voice-first desktop AI assistant whose language model, speech recognition, and neural voices run locally on Windows with no internet required. When online, it can also search the web or connect to Groq, Gemini, and Claude, while showing weather, tables, and code in a hologram-style HUD.',
    highlights: [
      'Wake-word voice conversation ("Hey Axis") with a reactive 3D particle orb',
      'Offline-first AI stack powered by Ollama (Gemma 3), faster-whisper, and Piper/Kokoro voices',
      'Hologram-style on-screen HUD for weather, live clock, comparison tables, and code blocks',
      'Voice PC commands to launch apps, open websites, and control music or volume',
      'Standalone Windows installer (AxisSetup.exe) built in C# alongside a FastAPI server',
    ],
    tech: ['Python', 'FastAPI', 'JavaScript', 'Ollama', 'Whisper', 'C#'],
    codeUrl: 'https://github.com/miccyyxxmhrga01/nexa-ai',
    hue: 195,
    logo: '/projects/axis-logo.png',
  },
  {
    title: 'SPOT AI: Visual Talent Tagging API',
    category: 'Machine Learning',
    year: '2026',
    summary:
      'A TensorFlow image classifier and Flask REST API built for SPOT to recognize 14 campus visual talent categories from photos.',
    description:
      'The computer-vision service behind SPOT’s automatic talent tagging. Built with TensorFlow, scikit-learn, and Flask, it analyzes uploaded still images across 14 visual talent classes—including music instruments, art, dance, culinary, sports, photography, and coding—while filtering out everyday campus photos.',
    highlights: [
      '14 visual classes spanning music, art, dance, culinary, sports, photography, and coding',
      'End-to-end pipeline with dataset auditing, training, evaluation, prediction, and REST API scripts',
      'Dedicated "other" class prevents ordinary campus photos from receiving forced talent tags',
      'Served with Flask and Gunicorn for straightforward integration with the SPOT Android app',
    ],
    tech: ['Python', 'TensorFlow', 'Flask', 'scikit-learn', 'NumPy'],
    codeUrl: 'https://github.com/miccyyxxmhrga01/spot-ai-api',
    hue: 35,
  },
]

// What you offer clients. Icons: monitor, phone, rocket, cart, code, gauge, wrench, sparkles, pen, database.
export const services: Service[] = [
  {
    icon: 'sparkles',
    title: 'AI features & assistants',
    text: 'Custom LLM integrations, offline voice assistants, computer vision tagging, and grounded AI workflows.',
  },
  {
    icon: 'code',
    title: 'Full-stack web apps',
    text: 'End-to-end Next.js, React, TypeScript, and Supabase/PostgreSQL applications with auth, billing, and APIs.',
  },
  {
    icon: 'pen',
    title: 'UI engineering & design systems',
    text: 'Editorial interfaces, accessible component libraries, tactile motion, and interactive WebGL/CSS visuals.',
  },
  {
    icon: 'phone',
    title: 'Mobile apps',
    text: 'Native Android apps with Kotlin, Jetpack Compose, real-time messaging, and push notifications.',
  },
  {
    icon: 'database',
    title: 'Backend APIs & cloud',
    text: 'FastAPI, Flask, and Node.js services with row-level security, storage pipelines, and clean deployments.',
  },
  {
    icon: 'gauge',
    title: 'Performance & accessibility',
    text: 'Audit and optimize Core Web Vitals, keyboard navigation, contrast, and responsive layouts.',
  },
]

// How working with you goes, step by step.
export const steps: Step[] = [
  { title: 'Talk', text: 'We talk about your business, your goals and your budget. Free and no pressure.' },
  { title: 'Plan & design', text: 'You get a clear plan, price and timeline, then a design to approve.' },
  { title: 'Build', text: 'I build your site and share progress, so you can give feedback along the way.' },
  { title: 'Launch & support', text: 'Your site goes live, I show you how to use it, and I stay available for help.' },
]

// Options in the "Budget" dropdown of the contact form. Change the prices to fit your rates.
export const budgets: string[] = [
  'Under ₱10,000',
  '₱10,000 – ₱30,000',
  '₱30,000 – ₱80,000',
  '₱80,000+',
  'Not sure yet',
]

export type Fact = { icon: IconName; value: string; label: string }

export type Project = {
  title: string
  category: string
  year?: string
  summary: string
  description: string
  highlights?: string[]
  tech: string[]
  image?: { src: string; width: number; height: number; alt: string }
  liveUrl?: string
  liveLabel?: string
  codeUrl?: string
  device?: 'phone'
  hue?: number
  logo?: string
  status?: string
}

export type Service = { icon: IconName; title: string; text: string }

export type Step = { title: string; text: string }
