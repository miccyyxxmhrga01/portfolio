import { profile, projects, skillGroups, services, steps, budgets } from './data.ts'
import type { Project, Step } from './data.ts'
import brandMark from './caybin-mark.svg?raw'
import introMark from './caybin-mark.svg'
import { icon, skillIcon, socialIcon, type IconName } from './icons.ts'
import activity from './activity.json'

const esc = (value: string) => value.replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`)
const firstName = profile.name.split(' ')[0]
const github = profile.socials.find(link => link.label === 'GitHub')
const external = 'target="_blank" rel="noopener noreferrer"'
const closeButton = `<button class="modal-close" type="button" data-close aria-label="Close">${icon('close')}</button>`
const contactButton = `<button class="btn outline" type="button" data-contact aria-haspopup="dialog">Get in touch ${icon('arrowUpRight')}</button>`
const chatButton = `<button class="btn outline" type="button" data-chat aria-haspopup="dialog">${icon('sparkles')} Ask me anything</button>`

function header() {
  return `
    <a class="skip" href="#main-content">Skip to content</a>
    <header class="mast">
      <a class="monogram" href="#home" data-route="home" aria-label="${esc(profile.name)}, home">
        <span class="brand-mark" aria-hidden="true">${brandMark}</span>
        <span class="brand-word">CAYBIN</span>
      </a>
      <nav aria-label="Main" id="navigation">
        <a href="#home" data-route="home" aria-current="page">Home</a>
        <a href="#works" data-route="works">Works</a>
        <a href="#lab" data-route="lab">Lab</a>
        <a href="#about" data-route="about">About</a>
      </nav>
      <button type="button" class="contact-link" data-contact aria-haspopup="dialog">Contact Me</button>
    </header>`
}

function introStage() {
  return `
    <div class="intro-stage" role="presentation">
      <div class="intro-backdrop"></div>
      <div class="intro-reach" aria-hidden="true">
        <video muted playsinline preload="none" disablepictureinpicture width="1920" height="768"></video>
      </div>
      <div class="intro-glint"></div>
      <div class="intro-emblem">
        <div class="intro-mark"><img src="${introMark}" alt="" width="277" height="190"></div>
      </div>
      <button type="button" class="intro-skip">Skip intro ${icon('arrowRight')}</button>
    </div>`
}

function hero() {
  return `
    <section class="hero" id="home" data-hero-mode="home" aria-label="Introduction">
      <div class="screen">
        <canvas class="arc-canvas" aria-hidden="true"></canvas>
        <div class="hero-stage">
          <h1 class="sr-only" id="page-title">${esc(profile.name)}</h1>
          <div class="horizon-hairline" aria-hidden="true"></div>
          <div class="hero-ground">
            <div class="hero-meta">
              <div class="hero-roles">${profile.roles.map(r => `<span>${esc(r)}</span>`).join('')}</div>
              <p class="hero-sub" hidden>Skills and experience</p>
            </div>
          </div>
          <a class="hero-work-link" href="#works" data-route="works">View my work ${icon('arrowDown')}</a>
        </div>
      </div>
    </section>`
}

function appChrome(title: string, badge: string) {
  return `
    <div class="app-chrome">
      <div class="chrome-dots"><span></span><span></span><span></span></div>
      <span class="chrome-title">${esc(title)}</span>
      <span class="chrome-pill">${esc(badge)}</span>
    </div>`
}

function spotShowcase() {
  const bars = Array.from({ length: 20 }, (_, i) =>
    `<i style="height:${24 + Math.round(64 * Math.abs(Math.sin(i * 0.68 + 0.4)))}%"></i>`
  ).join('')
  return `
    <div class="app-mock mock-spot">
      ${appChrome('SPOT · Campus Talent App · Kotlin + Jetpack Compose', 'BISU Campus')}
      <div class="app-panels">
        <div class="mock-panel spot-feed">
          <div class="panel-head">
            <span class="panel-brand"><img src="/projects/spot-logo.png" alt="" width="20" height="20" loading="lazy"><strong>SPOT</strong></span>
            <span class="mock-pill pill-live"><i></i>Live</span>
          </div>
          <div class="mock-tabs">
            <span class="is-active">Music</span><span>Dance</span><span>Art</span><span>Film</span>
          </div>
          <div class="spot-card">
            <div class="spot-stage-art">
              <div class="spot-bars">${bars}</div>
              <span class="mock-pill pill-tag">AI Tag: Acoustic Guitar</span>
            </div>
            <div class="spot-card-meta">
              <strong>BISU Acoustic Night</strong>
              <span>2m ago</span>
            </div>
            <span class="spot-stats">148 likes · 24 comments</span>
          </div>
          <div class="mock-nav">
            <span class="is-active">Feed</span><span>Reels</span><span>Events</span><span>Chat</span>
          </div>
        </div>
        <div class="mock-panel spot-events">
          <div class="panel-head">
            <strong class="panel-title">Campus Events</strong>
            <span class="mock-pill">2 Active</span>
          </div>
          <div class="spot-event-card">
            <div>
              <strong>BISU Talent Showcase</strong>
              <span>Open · 42 Joined</span>
            </div>
            <span class="mock-pill pill-gold">Apply</span>
          </div>
          <div class="spot-chat-head">Live Chat</div>
          <div class="spot-chat-list">
            <div class="mock-row">
              <span class="row-dot dot-gold"></span>
              <div><strong>Music Guild</strong><span>"Soundcheck at 4 PM"</span></div>
            </div>
            <div class="mock-row">
              <span class="row-dot dot-amber"></span>
              <div><strong>Dance Troupe</strong><span>"New reel uploaded"</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>`
}

function axisShowcase() {
  const waveBars = Array.from({ length: 30 }, (_, i) =>
    `<i style="height:${20 + Math.round(72 * Math.abs(Math.sin(i * 0.48) * Math.cos(i * 0.23)))}%"></i>`
  ).join('')
  return `
    <div class="app-mock mock-axis">
      ${appChrome('Axis Desktop · Offline AI', 'Gemma 3 · Whisper')}
      <div class="app-panels">
        <div class="mock-panel axis-stage">
          <div class="axis-orb-wrap">
            <span class="axis-ring ring-1"></span>
            <span class="axis-ring ring-2"></span>
            <span class="axis-particles"></span>
            <img class="axis-orb-logo" src="/projects/axis-logo.png" alt="" width="76" height="76" loading="lazy">
          </div>
          <div class="wave">${waveBars}</div>
          <span class="mock-pill pill-cyan"><i></i>Hey Axis · Listening locally</span>
        </div>
        <div class="mock-panel axis-hud">
          <div class="axis-weather">
            <div>
              <span class="hud-kicker">Local Telemetry</span>
              <strong>28°C · Clear Sky</strong>
            </div>
            <span class="hud-loc">Bohol</span>
          </div>
          <div class="axis-stack-grid">
            <div class="axis-tile"><span>Ollama</span><strong>Gemma 3</strong></div>
            <div class="axis-tile"><span>Voice</span><strong>Kokoro Neural</strong></div>
          </div>
          <pre class="axis-code"><code><span class="kw">def</span> <span class="fn">open_workspace</span>():
  launch(<span class="str">"VS Code"</span>)
  set_volume(<span class="num">70</span>)</code></pre>
          <div class="mock-tabs">
            <span>Volume 70%</span><span class="is-active">Offline</span><span>0ms net</span>
          </div>
        </div>
      </div>
    </div>`
}

function aionShowcase() {
  return `
    <div class="app-mock mock-aion">
      ${appChrome('Aion Memory · Local-First MCP & 3D Cortex', 'Obsidian · Three.js · MCP')}
      <div class="app-panels">
        <div class="mock-panel aion-stage">
          <div class="panel-head">
            <span class="panel-brand"><img src="/projects/aion-logo.svg" alt="" width="20" height="20" loading="lazy"><strong>Aion</strong></span>
            <span class="mock-pill pill-violet"><i></i>MCP Live</span>
          </div>
          <div class="aion-cortex-wrap">
            <span class="aion-ring ring-1"></span>
            <span class="aion-ring ring-2"></span>
            <img class="aion-cortex-img" src="/projects/aion-cortex.png" alt="" width="156" height="156" loading="lazy">
          </div>
          <span class="mock-pill pill-violet">Local Vault · 127.0.0.1 · Markdown</span>
        </div>
        <div class="mock-panel aion-hud">
          <div class="aion-banner">
            <div>
              <span class="hud-kicker">Shared AI Vault</span>
              <strong>Claude · Codex · Gemini</strong>
            </div>
            <span class="hud-loc">Local</span>
          </div>
          <div class="aion-stack-grid">
            <div class="aion-tile"><span>MCP Bridge</span><strong>5 Stdio Tools</strong></div>
            <div class="aion-tile"><span>Desktop</span><strong>WebView2 · .NET</strong></div>
          </div>
          <div class="aion-links">
            <div class="mock-row">
              <span class="row-dot dot-cyan"></span>
              <div><strong>Core Memory</strong><span>"Linked via [[wikilinks]]"</span></div>
            </div>
            <div class="mock-row">
              <span class="row-dot dot-violet"></span>
              <div><strong>Context Pack</strong><span>"1-Click prompt export"</span></div>
            </div>
          </div>
          <div class="mock-tabs">
            <span class="is-active">3D Cortex</span><span>Memories</span><span>Connect</span>
          </div>
        </div>
      </div>
    </div>`
}

// Keep the full app mockups in the dialogs and use compact covers in the gallery.
function projectCover(p: Project, name: string) {
  const logo = `<img loading="lazy" src="${esc(p.logo ?? '')}" alt="">`
  if (name === 'Aion') {
    return `
      <div class="cover-name">${logo}Aion</div>
      <img class="cover-cortex" loading="lazy" src="/projects/aion-cortex.png" alt="">
      <svg viewBox="0 0 600 340" fill="none" aria-hidden="true">
        <path stroke="#80dfff" stroke-opacity=".32" d="M-10 84 80 40l98 49 128-48 45-56M-10 42l90-2 30-58M-15 262l86 28 102-36 71 41 80-81 82 16M71 290l32 66m70-102 15 98m56-57 139 51M306 41l18 173M178 89l84-100"/>
        <g fill="#aadaff"><circle cx="80" cy="40" r="3"/><circle cx="178" cy="89" r="2"/><circle cx="306" cy="41" r="4"/><circle cx="71" cy="290" r="2"/><circle cx="173" cy="254" r="4"/><circle cx="244" cy="295" r="2"/></g>
      </svg>`
  }
  if (name === 'SPOT') {
    return `
      <div class="cover-name">${logo}SPOT</div>
      <div class="cover-phone">
        <strong>Campus feed</strong>
        <div class="cover-event">${icon('music')}<b>Acoustic<br>Night</b></div>
        <span>Music Guild</span>
        <div class="cover-event"></div>
      </div>`
  }
  const waves = Array.from({ length: 12 }, (_, i) =>
    `<path d="M-5 170 Q55 ${65 + i * 18} 122 170 T250 170 T380 170 T505 170 T635 170"/>`
  ).join('')
  return `<svg viewBox="0 0 600 340" fill="none" stroke="#74f7db" stroke-opacity=".55">${waves}</svg>${logo}`
}

function projectArt(p: Project, stageClass = 'project-art') {
  const name = p.title.split(':')[0]
  if (p.image) {
    const { src, width, height, alt } = p.image
    const preview = `<img loading="lazy" class="preview" src="${esc(src)}" width="${width}" height="${height}" alt="${esc(alt)}">`
    const art = stageClass === 'work-stage' ? preview : `
      <a href="${esc(src)}" ${external} aria-label="Open full-size ${esc(name)} preview in a new tab">
        ${preview}<span class="preview-expand">${icon('expand')}</span>
      </a>`
    return `<div class="${stageClass} screenshot" data-brand="${esc(name)}">${art}</div>`
  }
  if (stageClass === 'work-stage' && ['Aion', 'SPOT', 'Axis'].includes(name)) {
    return `<div class="work-stage cover" data-brand="${name}" aria-hidden="true">${projectCover(p, name)}</div>`
  }
  if (name === 'Aion') {
    return `<div class="${stageClass} mock-stage" data-brand="Aion" style="--hue:${p.hue ?? 245}" aria-hidden="true">${aionShowcase()}</div>`
  }
  if (name === 'SPOT') {
    return `<div class="${stageClass} mock-stage" data-brand="SPOT" style="--hue:${p.hue ?? 45}" aria-hidden="true">${spotShowcase()}</div>`
  }
  if (name === 'Axis') {
    return `<div class="${stageClass} mock-stage" data-brand="Axis" style="--hue:${p.hue ?? 195}" aria-hidden="true">${axisShowcase()}</div>`
  }
  return `<div class="${stageClass}" data-brand="${esc(name)}" style="--hue:${p.hue ?? 220}" aria-hidden="true">
    <div class="orbits"></div>
    ${p.logo ? `<img class="brand" src="${esc(p.logo)}" alt="" loading="lazy">` : icon('code', 'brand')}
  </div>`
}

function works() {
  const featured = projects.slice(0, 9)
  const archived = projects.slice(9)
  return `
    <section class="wrap page page-works" id="works" data-page-panel="works" aria-labelledby="works-title" hidden>
      <h2 class="section-title" id="works-title">Works</h2>
      <div class="works-stack">
        ${featured.map((p, i) => `
          <article class="work-showcase">
            ${projectArt(p, 'work-stage')}
            <div class="work-plate">
              <h3><button type="button" data-project="${i}" aria-haspopup="dialog"><span>${esc(p.title.split(':')[0])}</span> ${icon('arrowUpRight')}</button></h3>
              <p>${esc(p.summary)}</p>
              <p class="work-meta">${esc(p.tech.slice(0, 3).join('  ·  '))}</p>
            </div>
          </article>`).join('')}
      </div>
      ${archived.length ? `
        <div class="plate archive-plate">
          <ul class="archive">
            ${archived.map((p, i) => `
              <li><button type="button" data-project="${i + featured.length}" aria-haspopup="dialog">
                <span>${esc(p.title.split(':')[0])}</span>
                <span>${esc(p.title.split(': ')[1] ?? p.category)}</span>
                ${icon('arrowUpRight')}
              </button></li>`).join('')}
          </ul>
        </div>` : ''}
    </section>`
}

export function projectModal(p: Project) {
  return `<div class="modal-body">
    ${closeButton}
    ${projectArt(p)}
    <div class="modal-content">
      <p class="kicker">${[p.category, p.year, p.status].filter(x => x !== undefined).map(esc).join(' &nbsp; / &nbsp; ')}</p>
      <h2 id="modal-title">${esc(p.title)}</h2>
      <p>${esc(p.description)}</p>
      ${p.highlights?.length ? `<ul class="highlights">${p.highlights.map(h => `<li>${icon('check')}${esc(h)}</li>`).join('')}</ul>` : ''}
      <ul class="chips">${p.tech.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="actions">
        ${p.liveUrl ? `<a class="btn primary" href="${esc(p.liveUrl)}" ${external}>${esc(p.liveLabel ?? 'View live site')} ${icon('arrowUpRight')}</a>` : ''}
        ${p.codeUrl ? `<a class="btn outline" href="${esc(p.codeUrl)}" ${external}>${icon('github')} Source code</a>` : ''}
      </div>
    </div>
  </div>`
}

function lab() {
  const panels: { id: string; name: string; entries: (Step & { icon?: IconName })[] }[] = [
    { id: 'services', name: 'Services', entries: services },
    { id: 'process', name: 'How I work', entries: steps },
  ]
  return `
    <section class="wrap page page-lab" id="lab" data-page-panel="lab" aria-labelledby="lab-title" hidden>
      <h2 class="section-title" id="lab-title">Lab</h2>
      <div class="lab-grid">
        ${skillGroups.map(group => `
          <div class="lab-group">
            <h2>${esc(group.title)}</h2>
            <ul class="skill-items">
              ${group.items.map(item => `<li>${skillIcon(item)}<span>${esc(item)}</span></li>`).join('')}
            </ul>
          </div>`).join('')}
      </div>
      <div class="lab-panels">
        ${panels.map(section => `
          <details id="${section.id}" class="plate">
            <summary>${section.name} ${icon('plus')}</summary>
            <ol class="offerings">${section.entries.map((item, i) => `
              <li>
                <h3>${item.icon ? icon(item.icon) : `<span>0${i + 1}</span>`}${esc(item.title)}</h3>
                <p>${esc(item.text)}</p>
              </li>`).join('')}
            </ol>
          </details>`).join('')}
      </div>
    </section>`
}

function calendar() {
  if (!github?.url.endsWith('/' + activity.username)) return ''
  const total = Object.values(activity.counts).reduce((sum, value) => sum + value, 0)
  const counts: Record<string, number> = activity.counts
  const format = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
  const start = Date.parse(activity.start)
  const range = `${format.format(start)} – ${format.format(Date.parse(activity.end))}`
  const cells = [...activity.levels].map((level, i) => {
    const date = format.format(start + i * 86400000)
    const count = counts[i] ?? 0
    return `<i data-level="${level}" title="${date} · ${count} contribution${count === 1 ? '' : 's'}"></i>`
  })
  return `
    <div class="activity plate activity-plate">
      <div class="activity-head">
        <h3><a href="${esc(github.url)}" ${external}>${icon('github')} GitHub activity ${icon('arrowUpRight')}</a></h3>
        <p>${total} contributions · ${range}</p>
      </div>
      <div class="scroller" tabindex="0" role="region" aria-label="Contribution calendar">
        <div class="graph" role="img" aria-label="${total} contributions, ${range}">${cells.join('')}</div>
      </div>
      <div class="activity-foot"><span class="legend">Less ${[0,1,2,3,4].map(n => `<i data-level="${n}"></i>`).join('')} More</span></div>
    </div>`
}

function about() {
  return `
    <section class="wrap page page-about" id="about" data-page-panel="about" aria-labelledby="about-title" hidden>
      <h2 class="section-title" id="about-title">About</h2>
      <div class="about-grid">
        <div class="plate about-bio">
          <div class="bio-status">
            <p class="location">${icon('globe')} ${esc(profile.shortLocation)} · <time id="clock"></time></p>
            ${profile.available ? '<p class="available"><i></i>Available for work</p>' : ''}
          </div>
          <div class="bio-copy">
            ${profile.about.map(s => `<p>${esc(s)}</p>`).join('')}
            <div class="actions">
              ${contactButton}
              ${chatButton}
              ${profile.cvUrl ? `<a class="text-link" href="${esc(profile.cvUrl)}" download>${icon('download')} Download CV</a>` : ''}
            </div>
          </div>
        </div>
        <div class="plate contact-plate">
          <p class="plate-kicker">Connect</p>
          <dl class="contact-table">
            ${profile.socials.map(s => `
              <div class="contact-row">
                <dt>${socialIcon(s.label)}<span>${esc(s.label)}</span></dt>
                <dd><a href="${esc(s.url)}" ${external}><span>${esc(s.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</span>${icon('arrowUpRight')}</a></dd>
              </div>`).join('')}
            <div class="contact-row">
              <dt>${icon('mail')}<span>Email</span></dt>
              <dd class="contact-email-cell">
                <a href="mailto:${esc(profile.email)}"><span>${esc(profile.email)}</span>${icon('arrowUpRight')}</a>
                <button type="button" class="copy-btn inline-copy" data-copy="${esc(profile.email)}" aria-label="Copy email address">
                  ${icon('copy', 'icon-copy')}${icon('check', 'icon-check')}<span>Copy</span>
                </button>
              </dd>
            </div>
          </dl>
        </div>
      </div>
      ${calendar()}
    </section>`
}

function footer() {
  return `
    <footer class="wrap footer">
      <p>© ${new Date().getFullYear()} ${esc(profile.name)}</p>
      <button type="button" class="text-link" data-scroll-top>Back to top ${icon('arrowUp')}</button>
    </footer>`
}

export function renderPage() {
  return `${introStage()}${header()}
    ${hero()}
    <main id="main-content" data-page="home">${works()}${lab()}${about()}</main>
    ${footer()}
    <dialog id="project-modal" aria-labelledby="modal-title"></dialog>
    ${contact()}
    ${chatWidget()}`
}

// One labelled form field. Required fields get a red * next to the label.
function field(id: string, label: string, control: string, required = false, full = false) {
  return `
    <div class="field${full ? ' field-full' : ''}">
      <label for="${id}">${label}${required ? '<span class="req" aria-hidden="true">*</span>' : ''}</label>
      ${control}
    </div>`
}

function contact() {
  return `
    <dialog id="contact" aria-labelledby="contact-title">
      <div class="modal-body">
        ${closeButton}
        <form class="contact-form">
          <p class="kicker">Project inquiry</p>
          <h2 id="contact-title">Get in touch</h2>
          <p>Tell me about your project and I’ll reply with ideas, a price and next steps.</p>
          <div class="inquiry-body">
            <div class="field-grid">
              ${field('f-name', 'Name', '<input id="f-name" name="name" type="text" autocomplete="name" placeholder="Your name" required>', true)}
              ${field('f-email', 'Email', '<input id="f-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>', true)}
              ${field('f-company', 'Company / business', '<input id="f-company" name="company" type="text" autocomplete="organization" placeholder="Optional">')}
              ${field('f-need', 'What do you need?', '<input id="f-need" name="need" type="text" placeholder="e.g. business website, mobile app" required>', true)}
              ${field(
                'f-budget',
                'Budget range',
                `<select id="f-budget" name="budget">
                  <option value="">Select one (optional)</option>
                  ${budgets.map((b) => `<option>${esc(b)}</option>`).join('')}
                </select>`,
              )}
              ${field('f-timeline', 'Ideal timeline', '<input id="f-timeline" name="timeline" type="text" placeholder="e.g. next month, before December, flexible">')}
              ${field(
                'f-message',
                'Project details',
                '<textarea id="f-message" name="message" rows="6" required placeholder="What do you want to build, who is it for, and what would a great result look like?"></textarea>',
                true,
                true,
              )}
            </div>
            <p class="field-note">Please don’t include passwords or other private information.</p>
          </div>

          <div class="inquiry-foot">
            <p>
              Prefer email? <a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>
              <button type="button" class="copy-btn" data-copy="${esc(profile.email)}">
                ${icon('copy', 'icon-copy')}${icon('check', 'icon-check')}<span>Copy</span>
              </button>
            </p>
            <button type="submit" class="btn primary">Send inquiry ${icon('arrowRight')}</button>
          </div>
          <p class="form-status" role="status" aria-live="polite"></p>

          <input type="hidden" name="_subject" value="New project inquiry from your portfolio">
          <input class="hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
        </form>
      </div>
    </dialog>`
}

function chatWidget() {
  return `
    <dialog class="chat" id="chat" aria-labelledby="chat-title">
      <header class="chat-head">
        <img class="chat-avatar" src="/caybin-icon.png" alt="" width="40" height="40">
        <div>
          <h2 id="chat-title">Ask about ${esc(firstName)}</h2>
          <p>${profile.chatUrl ? 'AI assistant · answers can be wrong' : 'Quick answers from this portfolio'}</p>
        </div>
        <button type="button" class="chat-close" data-close aria-label="Close chat">${icon('close')}</button>
      </header>
      <div class="chat-log" role="log" aria-live="polite"></div>
      <div class="chat-chips" aria-label="Suggested questions"></div>
      <form class="chat-form">
        <label for="chat-input" class="sr-only">Your question</label>
        <input id="chat-input" type="text" maxlength="500" autocomplete="off" placeholder="Ask about projects, skills, prices…">
        <button type="submit" aria-label="Send">${icon('send')}</button>
      </form>
    </dialog>`
}
