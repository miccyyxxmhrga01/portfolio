// Small line icons (based on the Lucide icon set), drawn with the current text color.
const paths = {
  arrowDown: '<path d="M12 3v18m7-7-7 7-7-7"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
  globe: '<circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4.1" ry="9.4"/><path d="M3 12h18"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  pen: '<path d="m12 20-8-2-2-15 15 2 2 8M3 4l6 6m3 10 8-8 2 2-8 8z"/><circle cx="10" cy="11" r="2"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  arrowUpRight: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  arrowUp: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  music: '<path d="M9 18V5l12-3v13"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="15" rx="3" ry="2.5"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  github:
    '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  linkedin:
    '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  x: '<path d="M4 4l11.7 16H20L8.3 4H4z"/><path d="M4 20l6.8-6.8"/><path d="M20 4l-6.8 6.8"/>',
  instagram:
    '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
  phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  rocket:
    '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  folder:
    '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  list: '<path d="M10 12h11"/><path d="M10 18h11"/><path d="M10 6h11"/><path d="M4 10h2"/><path d="M4 6h1v4"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sparkles:
    '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
  messageSquare: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  graduation:
    '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  wrench:
    '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
} as const

export type IconName = keyof typeof paths

export function icon(name: IconName, extraClass = ''): string {
  return `<svg class="icon ${extraClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
}

export function socialIcon(label: string): string {
  const name = label.toLowerCase()
  if (name.includes('github')) return icon('github')
  if (name.includes('linkedin')) return icon('linkedin')
  if (name.includes('instagram')) return icon('instagram')
  if (name.includes('twitter') || name === 'x') return icon('x')
  if (name.includes('mail')) return icon('mail')
  return icon('link')
}

type SkillGraphic = { path: string; color?: string }

const skillGraphics: Record<string, SkillGraphic> = {
  html: {
    color: '#F16529',
    path: '<path d="M4 3h16l-1.6 15.2L12 21l-6.4-2.8Z"/><path d="M8.5 8h7l-.3 3H9l.3 3 2.7.9 2.7-.9.3-1.8"/>',
  },
  css: {
    color: '#38BDF8',
    path: '<path d="M8 4c-1.5 0-2 1-2 2.5V10c0 1-1 2-2 2 1 0 2 1 2 2v3.5c0 1.5.5 2.5 2 2.5"/><path d="M16 4c1.5 0 2 1 2 2.5V10c0 1 1 2 2 2-1 0-2 1-2 2v3.5c0 1.5-.5 2.5-2 2.5"/><path d="M10 10h4"/><path d="M10 14h4"/>',
  },
  javascript: {
    color: '#F7DF1E',
    path: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M11 9.5v5.5a2 2 0 0 1-2 2H8"/><path d="M17 10c-.5-.35-1.15-.5-1.75-.5-1.05 0-1.75.6-1.75 1.4 0 1.85 3.5 1.15 3.5 3.15 0 1-.8 1.45-1.95 1.45-.8 0-1.45-.2-2-.6"/>',
  },
  typescript: {
    color: '#4D9BFF',
    path: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10h5"/><path d="M10 10v7"/><path d="M17 10.2c-.5-.35-1.1-.5-1.7-.5-1 0-1.7.6-1.7 1.4 0 1.8 3.4 1.1 3.4 3.1 0 1-.8 1.5-1.9 1.5-.8 0-1.4-.2-1.9-.6"/>',
  },
  react: {
    color: '#61DAFB',
    path: '<circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/>',
  },
  'tailwind css': {
    color: '#38BDF8',
    path: '<path d="M6.5 10.5C7.3 7.5 9.2 6 12 6c3.8 0 4.3 2.8 6.2 3.3 1.3.3 2.4-.1 3.3-1.3-.8 3-2.7 4.5-5.5 4.5-3.8 0-4.3-2.8-6.2-3.3-1.3-.3-2.4.1-3.3 1.3Z"/><path d="M2.5 16.5C3.3 13.5 5.2 12 8 12c3.8 0 4.3 2.8 6.2 3.3 1.3.3 2.4-.1 3.3-1.3-.8 3-2.7 4.5-5.5 4.5-3.8 0-4.3-2.8-6.2-3.3-1.3-.3-2.4.1-3.3 1.3Z"/>',
  },
  vite: {
    path: '<path d="M3.5 5.5 12 20.5 20.5 5.5" stroke="#A78BFA"/><path d="M13 3.5 9.5 10.5h3.5L11.5 16l5-6.5H13l1.5-6Z" stroke="#FACC15"/>',
  },
  pwa: {
    color: '#818CF8',
    path: '<rect x="3" y="4" width="18" height="14" rx="2.5"/><path d="M12 8v6"/><path d="m9.5 11.5 2.5 2.5 2.5-2.5"/><path d="M8 21h8"/>',
  },
  android: {
    color: '#3DDC84',
    path: '<path d="M5 14a7 7 0 0 1 14 0Z"/><path d="M8.5 7.5 6.8 4.5"/><path d="M15.5 7.5 17.2 4.5"/><circle cx="9.5" cy="11" r=".8" fill="currentColor" stroke="none"/><circle cx="14.5" cy="11" r=".8" fill="currentColor" stroke="none"/><path d="M4 17h16"/>',
  },
  kotlin: {
    path: '<path d="M4 4h16l-8 8H4Z" stroke="#FB923C"/><path d="M4 12h8l8 8H4Z" stroke="#A855F7"/>',
  },
  'jetpack compose': {
    path: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9Z" stroke="#3B82F6"/><path d="M12 3v9l8 4.5" stroke="#3B82F6"/><path d="M12 12 4 16.5" stroke="#3DDC84"/><circle cx="12" cy="12" r="2.2" fill="#020305" stroke="#3DDC84"/>',
  },
  java: {
    color: '#F89820',
    path: '<path d="M5 11h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-4Z"/><path d="M16 12h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 4c0 1.5 1.5 2 1.5 3.5"/><path d="M12 3.5c0 1.5 1.5 2 1.5 3.5"/><path d="M4 21h13"/>',
  },
  python: {
    path: '<path d="M12 3c-3 0-4 1.3-4 3v2h5v1H6c-2 0-3 1.4-3 3.5S4 16 6 16h2v-2c0-1.7 1.3-3 3-3h4c1.7 0 3-1.3 3-3V6c0-1.7-1-3-6-3Z" stroke="#3B82F6"/><path d="M12 21c3 0 4-1.3 4-3v-2h-5v-1h7c2 0 3-1.4 3-3.5S20 8 18 8h-2v2c0 1.7-1.3 3-3 3H9c-1.7 0-3 1.3-3 3v2c0 1.7 1 3 6 3Z" stroke="#FACC15"/><circle cx="10" cy="6" r=".8" fill="#3B82F6" stroke="none"/><circle cx="14" cy="18" r=".8" fill="#FACC15" stroke="none"/>',
  },
  fastapi: {
    color: '#14B8A6',
    path: '<circle cx="12" cy="12" r="9"/><path d="M13 6.5 8.5 13H12l-1 4.5L15.5 11H12l1-4.5Z"/>',
  },
  flask: {
    color: '#E2E8F0',
    path: '<path d="M9 3h6"/><path d="M10 3v5.5L5.2 17.2A2.2 2.2 0 0 0 7.1 20.5h9.8a2.2 2.2 0 0 0 1.9-3.3L14 8.5V3"/><path d="M7.5 15h9"/>',
  },
  supabase: {
    color: '#3ECF8E',
    path: '<path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12L13 3Z"/>',
  },
  firebase: {
    path: '<path d="M5 18 8 4l4 6 3.5-4.5L19 18l-7 3.5L5 18Z" stroke="#FFCA28"/><path d="M5 18 12 10l3.5 4.5L19 18" stroke="#FF7043"/>',
  },
  cloudinary: {
    color: '#38BDF8',
    path: '<path d="M6.5 18.5h11a4.5 4.5 0 0 0 .7-8.9A5.5 5.5 0 0 0 7.4 8.2 4 4 0 0 0 6.5 18.5Z"/><path d="M12 15v-4.5"/><path d="m9.5 12.5 2.5-2.5 2.5 2.5"/>',
  },
  tensorflow: {
    color: '#FF8F00',
    path: '<path d="m12 3-8 4.5v3.5l5 2.8v6.7L12 22V9.5l8-4.5L12 3Z"/><path d="m12 9.5 8-4.5v3.5l-5 2.8v2.7l3-1.7v3l-3 1.7v3.3L12 22"/>',
  },
  'scikit-learn': {
    path: '<path d="M4 4v16h16" stroke="#38BDF8"/><path d="M6 16c3-1 5-6 12-9" stroke="#FB923C"/><circle cx="8" cy="11" r="1.2" stroke="#FB923C"/><circle cx="13" cy="15" r="1.2" stroke="#38BDF8"/><circle cx="17" cy="7" r="1.2" stroke="#FB923C"/>',
  },
  ollama: {
    color: '#F8FAFC',
    path: '<path d="M9 4v4l-2 2v8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-7l-2-3V4l-2 2h-2L9 4Z"/><circle cx="10.5" cy="11" r=".75" fill="currentColor" stroke="none"/><circle cx="13.5" cy="11" r=".75" fill="currentColor" stroke="none"/>',
  },
  whisper: {
    color: '#10B981',
    path: '<path d="M12 4v16"/><path d="M8 8v8"/><path d="M16 8v8"/><path d="M4 11v2"/><path d="M20 11v2"/>',
  },
  figma: {
    path: '<path d="M12 3H8.5a2.5 2.5 0 0 0 0 5H12V3Z" stroke="#F24E1E"/><path d="M12 3h3.5a2.5 2.5 0 0 1 0 5H12V3Z" stroke="#FF7262"/><path d="M12 8H8.5a2.5 2.5 0 0 0 0 5H12V8Z" stroke="#A259FF"/><path d="M12 13H9.5a2.5 2.5 0 1 0 2.5 2.5V13Z" stroke="#0ACF83"/><circle cx="14.5" cy="10.5" r="2.5" stroke="#1ABCFE"/>',
  },
  'three.js': {
    color: '#E2E8F0',
    path: '<path d="M12 3 3.5 19h17L12 3Z"/><path d="M7.8 11h8.4L12 19 7.8 11Z"/>',
  },
  webgl: {
    color: '#F43F5E',
    path: '<path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z"/><path d="M12 12v9.5"/><path d="M12 12 20 7"/><path d="M12 12 4 7"/>',
  },
  vpython: {
    color: '#60A5FA',
    path: '<path d="M12 3v9l7.5 4.5"/><path d="M12 12 4.5 16.5"/><circle cx="12" cy="12" r="3.2"/><path d="m9.5 5.5 2.5-2.5 2.5 2.5"/>',
  },
  'next.js': {
    color: '#F8FAFC',
    path: '<circle cx="12" cy="12" r="9"/><path d="M9 15V9l8 10"/><path d="M15 9v4"/>',
  },
  'node.js': {
    color: '#5FA04E',
    path: '<path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z"/><path d="M9 15V9l6 6V9"/>',
  },
  postgresql: {
    color: '#4EA8DE',
    path: '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6"/><path d="M4.5 12v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-6"/>',
  },
  'rest apis': {
    color: '#38BDF8',
    path: '<path d="M7 8h10"/><path d="m14 5 3 3-3 3"/><path d="M17 16H7"/><path d="m10 13-3 3 3 3"/>',
  },
  stripe: {
    color: '#635BFF',
    path: '<rect x="3" y="4" width="18" height="16" rx="3.5"/><path d="M14.5 9.2c-.6-.4-1.5-.6-2.4-.6-1.4 0-2.4.7-2.4 1.7 0 2.3 5 1.4 5 3.9 0 1.2-1 1.9-2.6 1.9-1 0-2-.25-2.7-.7"/>',
  },
  vercel: {
    color: '#F8FAFC',
    path: '<path d="M12 4 3.5 19h17L12 4Z"/>',
  },
  'gemini api': {
    path: '<path d="M12 3c.6 4.6 4.4 8.4 9 9-4.6.6-8.4 4.4-9 9-.6-4.6-4.4-8.4-9-9 4.6-.6 8.4-4.4 9-9Z" stroke="#60A5FA"/><circle cx="18.5" cy="5.5" r="1.1" fill="#C084FC" stroke="none"/>',
  },
  'claude api': {
    color: '#E07A5F',
    path: '<path d="M12 3v5"/><path d="M12 16v5"/><path d="M3 12h5"/><path d="M16 12h5"/><path d="m5.6 5.6 3.5 3.5"/><path d="m14.9 14.9 3.5 3.5"/><path d="m18.4 5.6-3.5 3.5"/><path d="m9.1 14.9-3.5 3.5"/><circle cx="12" cy="12" r="2.2" fill="#F59E0B" stroke="none"/>',
  },
  'design systems': {
    path: '<rect x="3" y="3" width="8" height="8" rx="2" stroke="#A78BFA"/><rect x="13" y="3" width="8" height="8" rx="4" stroke="#38BDF8"/><rect x="3" y="13" width="8" height="8" rx="2" stroke="#38BDF8"/><rect x="13" y="13" width="8" height="8" rx="2" stroke="#A78BFA"/>',
  },
  accessibility: {
    color: '#34D399',
    path: '<circle cx="12" cy="5.5" r="1.7"/><path d="M5 9.5h14"/><path d="m12 9.5-.5 5-2.5 5.5"/><path d="m12 9.5.5 5 2.5 5.5"/>',
  },
  'framer motion': {
    path: '<path d="M5 4h14l-7 7H5V4Z" stroke="#E879F9"/><path d="M5 11h7l7 7H5v-7Z" stroke="#38BDF8"/><path d="M5 18h7v3l-7-3Z" stroke="#A78BFA"/>',
  },
  glsl: {
    path: '<path d="M3 9c2.5-3 5-3 7.5 0s5 3 7.5 0 3-1 3 0" stroke="#F43F5E"/><path d="M3 15c2.5-3 5-3 7.5 0s5 3 7.5 0 3-1 3 0" stroke="#FACC15"/>',
  },
}

export function skillIcon(skill: string): string {
  const entry = skillGraphics[skill.trim().toLowerCase()]
  const path = entry?.path ?? paths.code
  const color = entry ? (entry.color ? ` style="color:${entry.color}"` : '') : ' style="color:#94A3B8"'
  return `<svg class="skill-icon"${color} viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
}
