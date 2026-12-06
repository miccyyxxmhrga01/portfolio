import type { IconName } from './icons.ts'

// ─────────────────────────────────────────────────────────────────────
//  ✏️  EDIT THIS FILE to put your own info on the website.
//  Every piece of text, every project and every link on the page
//  comes from here. Save the file and the browser updates by itself.
// ─────────────────────────────────────────────────────────────────────

export const profile = {
  name: 'Mic Dahryl Caybin',
  role: 'Web & Mobile Developer',
  location: 'Sikatuna, Bohol, Philippines',

  // Shows the green "Available for new projects" badge. Set to false when you're fully booked.
  available: true,

  // The words that type out after "I build ..." under your name.
  typing: ['web apps.', 'mobile apps.', 'fast websites.', 'landing pages.'],

  intro:
    'I turn ideas into web and mobile apps that work well, run fast, and are accessible and easy for everyone to use.',

  about: [
    'I’m Mic Dahryl, a 3rd-year Computer Science student from Sikatuna, Bohol, Philippines. I’ve been coding since my first year in college, and I’m still learning something new with every project.',
    'I enjoy building web apps. What I like most is taking an idea and making it real: functional, efficient, accessible and easy to use.',
    'I’ve built apps like SPOT for campus talent showcasing, Univia for campus organization management, Hiraya for calm daily quotes and time-capsule letters, and Axis, an offline-first AI voice assistant. If you have an idea you want to bring to life, I’d love to hear about it.',
  ],

  // Put your photo in the public/ folder (for example public/me.jpg) and write '/me.jpg'.
  // Leave it empty to show your initials instead.
  photo: 'my-photo.png',

  // Put your CV in the public/ folder (for example public/cv.pdf) and write '/cv.pdf'.
  // Leave it empty to hide the "Download CV" button.
  cvUrl: '',

  email: 'caybinmicdahryl01@gmail.com',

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

// Short facts in the bordered strip under your photo. Icons: the same names as in icons.ts (code, mapPin, graduation, ...).
export const facts: Fact[] = [
  { icon: 'code', value: 'Web & Mobile', label: 'Developer' },
  { icon: 'graduation', value: 'Computer Science', label: '3rd-year student' },
  { icon: 'mapPin', value: 'Sikatuna, Bohol', label: 'Philippines' },
]

// Numbers shown in the same strip, after the facts. Nothing shows while this list is empty.
// Add real numbers when you have them, for example:
//   { value: 2, suffix: '+', label: 'Years coding' },
//   { value: 5, label: 'Projects delivered' },
export const stats: Stat[] = []

// Shown as the "Stack" chips in the About section.
export const skills: string[] = [
  'Kotlin',
  'Jetpack Compose',
  'Android',
  'React',
  'TypeScript',
  'JavaScript',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'Vite',
  'PWA',
  'Supabase',
  'Firebase',
  'Cloudinary',
  'Python',
  'FastAPI',
  'Flask',
  'TensorFlow',
  'Java',
  'Three.js',
  'Figma',
]

// Your projects. Add new ones to this list as you finish them (copy SPOT's block as a starting point).
// The first 3 are shown as fanned-out cards; any more are listed underneath.
// To show a screenshot: put the image in public/projects/ and set image: '/projects/your-image.png'.
// Projects without an image get a generated preview. Optional extras:
//   device: 'phone'  → shows the preview/screenshot inside a phone (for mobile apps)
//   hue: 45          → color of the generated preview (0–360: 0 red, 45 gold, 120 green, 210 blue, 270 purple)
//   liveLabel: '...' → text on the live link button (default: 'View live site')
//   logo: '/projects/your-logo.png' → small round app icon shown on the generated preview
//   status: 'In progress' → small badge on the project; remove it when the project is finished
//   codeUrl: '...'   → link to the source code (for example on GitHub)
export const projects: Project[] = [
  {
    title: 'SPOT: Campus Talent App',
    category: 'Mobile App',
    year: '2026',
    summary:
      'An Android app where students at Bohol Island State University show their talents, join events and connect with each other.',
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
      'An Android and web platform for BISU Balilihan campus organizations, unifying organization discovery, membership applications, document signing, and academic-year renewals.',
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
    logo: '/projects/univia-logo.png',
  },
  {
    title: 'Hiraya: Daily Quote & Time-Capsule PWA',
    category: 'Progressive Web App',
    year: '2026',
    summary:
      'A calm bilingual (English & Tagalog) Progressive Web App delivering one sealed daily quote with a wax-seal reveal, live weather glassmorphism, and letters to your future self.',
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
    image: '/projects/hiraya-preview.png',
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
      'A Windows voice assistant with a glowing 3D talking orb that runs offline using local speech recognition, neural voices, and Gemma 3.',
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
  {
    title: 'Caybin Dream House: 3D VPython Model',
    category: '3D Graphics',
    year: '2026',
    summary:
      'An interactive furnished two-storey 3D house built with VPython, complete with room cameras, daylight/golden-hour lighting, and a recessed pool.',
    description:
      'A two-storey architectural 3D scene built directly with Python’s VPython API and paired with an offline HTML/CSS control interface. Visitors can orbit freely, switch to interior room cameras, toggle the roof, and change lighting between daylight and golden hour—backed by 13 automated unit tests.',
    highlights: [
      'Furnished two-storey model with floor-to-ceiling glazing, oak entrance, balcony, and recessed pool',
      'Room camera presets, roof visibility toggle, and daylight / golden-hour lighting switch',
      'Pure Python 3D scene and HTTP server with zero custom JavaScript',
      '13 unittest checks verifying geometry alignment, camera clearance, and form endpoints',
    ],
    tech: ['Python', 'VPython', 'HTML', 'CSS'],
    codeUrl: 'https://github.com/miccyyxxmhrga01/3d-vpython-',
    hue: 155,
  },
  {
    title: 'Crystal Heart: WebGL Shader Animation',
    category: 'Creative Web',
    year: '2026',
    summary:
      'An interactive 3D WebGL particle animation built with Three.js, GSAP, and custom GLSL shaders with music playback.',
    description:
      'A creative coding experiment using Three.js, GSAP, and custom GLSL vertex and fragment shaders to animate a shimmering 3D crystal heart particle field in the browser, paired with an interactive music toggle.',
    highlights: [
      '1,500+ animated 3D particles driven by custom GLSL vertex and fragment shaders',
      'Built with Three.js, GLTFLoader, and GSAP transitions',
      'Interactive audio toggle and full-viewport responsive WebGL canvas',
    ],
    tech: ['JavaScript', 'Three.js', 'WebGL', 'GLSL', 'GSAP', 'HTML', 'CSS'],
    codeUrl: 'https://github.com/miccyyxxmhrga01/Animation',
    hue: 330,
  },
  {
    title: 'Flower For You: CSS Night-Sky Scene',
    category: 'Creative Web',
    year: '2026',
    summary:
      'A single-file HTML and CSS animated night-sky flower scene with twinkling stars and layered botanical motion.',
    description:
      'A lightweight creative web showcase crafted inside a single self-contained HTML file using custom CSS gradients, a starlit backdrop, and layered flower animations—with zero external libraries or build tools.',
    highlights: [
      'Zero-dependency single-file HTML and CSS animation',
      'Layered night-sky gradients, starfield, and smooth botanical keyframe motion',
    ],
    tech: ['HTML', 'CSS'],
    codeUrl: 'https://github.com/miccyyxxmhrga01/flowr',
    hue: 295,
  },
  {
    title: 'Code Practice: Algorithms & Graphics Lab',
    category: 'CS & Graphics',
    year: '2026',
    summary:
      'A collection of Python and Java computer science exercises spanning data structures, algorithms, Pygame mini-games, and VPython 3D scenes.',
    description:
      'A personal computer science coding lab featuring algorithm and data-structure implementations in Python and Java alongside interactive graphics experiments built with Pygame and VPython, including solar system models, 3D city/highway scenes, and arcade prototypes.',
    highlights: [
      'Algorithm and data-structure practice in Python and Java',
      'Interactive Pygame 2D prototypes including Pong, Paint, Catch, and Bounce',
      '3D VPython scenes including solar system, city, and highway simulations',
    ],
    tech: ['Python', 'Java', 'Pygame', 'VPython'],
    codeUrl: 'https://github.com/miccyyxxmhrga01/code-practice',
    hue: 210,
  },
]

// What you offer clients. Icons: monitor, phone, rocket, cart, code, gauge, wrench.
export const services: Service[] = [
  {
    icon: 'code',
    title: 'Web apps',
    text: 'Custom tools for your business, like dashboards, booking systems and member areas.',
  },
  {
    icon: 'phone',
    title: 'Mobile apps',
    text: 'Android apps with accounts, real-time chat and notifications, built with Kotlin and Jetpack Compose.',
  },
  {
    icon: 'monitor',
    title: 'Business websites',
    text: 'A professional website that shows who you are, what you offer and how to reach you.',
  },
  {
    icon: 'rocket',
    title: 'Landing pages',
    text: 'One focused page for a product, event or launch, designed to get sign-ups and sales.',
  },
  {
    icon: 'gauge',
    title: 'Speed & SEO',
    text: 'Make your current site faster, mobile-friendly and easier to find on Google.',
  },
  {
    icon: 'wrench',
    title: 'Care & updates',
    text: 'Updates, backups and small changes so your website keeps running smoothly.',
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

// Reviews from real clients. The section stays hidden while this list is empty.
// Example:
//   { quote: 'Our new website brought in more customers in the first month.', name: 'Maria Santos', role: 'Owner, Sunrise Bakery' },
export const testimonials: Testimonial[] = []

// ─── Types (you don't need to change these) ──────────────────────────

export type Fact = { icon: IconName; value: string; label: string }

export type Stat = { value: number; suffix?: string; label: string }

export type Project = {
  title: string
  category: string
  year?: string
  summary: string
  description: string
  highlights?: string[]
  tech: string[]
  image?: string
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

export type Testimonial = { quote: string; name: string; role: string }
