import {
  initShowcase,
  revealHeroTitle,
  setHeroPage,
  triggerHeroPulse,
  type HeroPage,
} from './showcase.ts'
import { profile, projects } from './data.ts'
import { projectModal } from './templates.ts'
import { initMotion, preparePanelReveals } from './motion.ts'
import { initCursorLight } from './light.ts'
import { initIntro } from './intro.ts'
import { initChat, openChat } from './chat.ts'

const PAGE_TITLES: Record<HeroPage, string> = {
  home: profile.name,
  works: 'Works',
  lab: 'Lab',
  about: 'About',
}

type ResolvedHash = {
  page: HeroPage | null
  detailsId?: 'services' | 'process'
  openContact?: boolean
}

function resolveHash(hash: string): ResolvedHash {
  const key = hash.replace(/^#/, '').toLowerCase()
  if (!key || key === 'home' || key === 'top') return { page: 'home' }
  if (key === 'works' || key === 'work') return { page: 'works' }
  if (key === 'lab') return { page: 'lab' }
  if (key === 'services') return { page: 'lab', detailsId: 'services' }
  if (key === 'process') return { page: 'lab', detailsId: 'process' }
  if (key === 'about') return { page: 'about' }
  if (key === 'contact') return { page: null, openContact: true }
  return { page: null }
}

export function initInteractions() {
  const initialRoute = resolveHash(location.hash)
  const initialPage: HeroPage = initialRoute.page ?? 'home'
  const isHome = initialPage === 'home'
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  const router = createRouter(initialPage, initialRoute.detailsId)
  initShowcase(initialPage, !isHome || reduced.matches)
  initIntro(() => triggerHeroPulse(), instant => revealHeroTitle(instant))
  initClock()
  initMotion()
  initCursorLight()
  initDialogs(router.getActivePage)
  initChat()
  initCopyEmail()
  initContactForm()
}

function createRouter(initialPage: HeroPage, initialDetailsId?: 'services' | 'process') {
  const root = document.documentElement
  const header = document.querySelector<HTMLElement>('.mast')
  const menu = header?.querySelector<HTMLButtonElement>('.menu-btn')
  const navLinks = [...(header?.querySelectorAll<HTMLAnchorElement>('nav a[data-route]') ?? [])]
  const routeLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-route]')]
  const main = document.querySelector<HTMLElement>('main')
  const hero = document.querySelector<HTMLElement>('.hero')
  const heroRoles = document.querySelector<HTMLElement>('.hero-roles')
  const heroSub = document.querySelector<HTMLElement>('.hero-sub')
  const pageTitle = document.querySelector<HTMLElement>('#page-title')
  const panels = [...document.querySelectorAll<HTMLElement>('[data-page-panel]')]
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  let activePage: HeroPage = initialPage
  let leaveTimer = 0
  let enterTimer = 0

  const toggleMenu = (open: boolean) => {
    if (!header || !menu) return
    header.classList.toggle('expanded', open)
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    menu.setAttribute('aria-expanded', String(open))
  }

  const updateScroll = () => {
    header?.classList.toggle('scrolled', window.scrollY > 24)
  }

  if (header && menu) {
    menu.addEventListener('click', event => {
      const opening = !header.classList.contains('expanded')
      toggleMenu(opening)
      if (opening && event.detail === 0) navLinks[0]?.focus()
    })
    document.addEventListener('click', e => {
      if (!(e.target instanceof Element && e.target.closest('.menu-btn'))) toggleMenu(false)
    })
    header.addEventListener('focusout', e => {
      if (!header.contains(e.relatedTarget as Node | null)) toggleMenu(false)
    })
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && header.classList.contains('expanded')) {
        toggleMenu(false)
        menu.focus()
      }
    })
    window.matchMedia('(min-width: 761px)').addEventListener('change', () => toggleMenu(false))
  }

  window.addEventListener('scroll', updateScroll, { passive: true })
  window.addEventListener('resize', updateScroll)

  const syncPage = (
    page: HeroPage,
    options: { syncHero: boolean; instantReveal: boolean; detailsId?: 'services' | 'process'; prepareReveals?: boolean },
  ) => {
    activePage = page
    root.classList.toggle('is-home', page === 'home')
    if (hero) hero.dataset.heroMode = page === 'home' ? 'home' : 'subpage'
    if (main) main.dataset.page = page

    let activePanel: HTMLElement | null = null
    for (const panel of panels) {
      const match = panel.dataset.pagePanel === page
      panel.hidden = !match
      if (match) activePanel = panel
    }

    if (options.prepareReveals && activePanel) {
      preparePanelReveals(activePanel)
    }

    if (heroRoles) heroRoles.hidden = page !== 'home' && page !== 'about'
    if (heroSub) heroSub.hidden = page !== 'lab'

    if (pageTitle) pageTitle.textContent = PAGE_TITLES[page]
    document.title =
      page === 'home' ? `${profile.name} | ${profile.role}` : `${PAGE_TITLES[page]} | ${profile.name}`

    for (const link of navLinks) {
      if (link.dataset.route === page) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    }

    if (options.detailsId) {
      const details = document.getElementById(options.detailsId)
      if (details instanceof HTMLDetailsElement) details.open = true
    }

    if (page === 'about') {
      const graph = document.querySelector<HTMLElement>('.scroller')
      if (graph) graph.scrollLeft = graph.scrollWidth
    }

    updateScroll()

    if (options.syncHero) {
      setHeroPage(page, options.instantReveal)
    }
  }

  const navigateTo = (nextPage: HeroPage, detailsId?: 'services' | 'process') => {
    toggleMenu(false)

    if (nextPage === activePage && !leaveTimer) {
      if (detailsId) {
        const details = document.getElementById(detailsId)
        if (details instanceof HTMLDetailsElement) {
          details.open = true
          details.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'nearest' })
        }
      } else if (window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' })
      }
      return
    }

    window.clearTimeout(leaveTimer)
    window.clearTimeout(enterTimer)
    leaveTimer = 0
    enterTimer = 0

    if (!main || reduced.matches) {
      main?.classList.remove('page-leaving', 'page-entering')
      window.scrollTo({ top: 0, behavior: 'instant' })
      syncPage(nextPage, { syncHero: true, instantReveal: true, detailsId, prepareReveals: true })
      return
    }

    if (activePage === 'home') {
      main.classList.remove('page-leaving', 'page-entering')
      window.scrollTo({ top: 0, behavior: 'instant' })
      syncPage(nextPage, { syncHero: true, instantReveal: false, detailsId, prepareReveals: true })
      void main.offsetWidth
      main.classList.add('page-entering')
      enterTimer = window.setTimeout(() => {
        enterTimer = 0
        main.classList.remove('page-entering')
      }, 600)
      return
    }

    main.classList.remove('page-entering')
    void main.offsetWidth
    main.classList.add('page-leaving')

    leaveTimer = window.setTimeout(() => {
      leaveTimer = 0
      main.classList.remove('page-leaving')
      window.scrollTo({ top: 0, behavior: 'instant' })
      syncPage(nextPage, { syncHero: true, instantReveal: false, detailsId, prepareReveals: true })
      if (nextPage !== 'home') {
        void main.offsetWidth
        main.classList.add('page-entering')
        enterTimer = window.setTimeout(() => {
          enterTimer = 0
          main.classList.remove('page-entering')
        }, 600)
      }
    }, 260)
  }

  syncPage(initialPage, {
    syncHero: false,
    instantReveal: initialPage !== 'home',
    detailsId: initialDetailsId,
  })

  for (const link of routeLinks) {
    link.addEventListener('click', event => {
      const target = link.dataset.route as HeroPage | undefined
      if (!target) return
      event.preventDefault()
      const nextHash = `#${target}`
      if (location.hash !== nextHash) {
        history.pushState(null, '', nextHash)
      }
      navigateTo(target)
    })
  }

  document.querySelector<HTMLButtonElement>('[data-scroll-top]')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' })
  })

  window.addEventListener('hashchange', () => {
    const resolved = resolveHash(location.hash)
    if (resolved.page) {
      navigateTo(resolved.page, resolved.detailsId)
    }
  })

  return {
    getActivePage: () => activePage,
  }
}

function initClock() {
  const clock = document.querySelector<HTMLTimeElement>('#clock')
  if (!clock) return
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
  function tick() { clock!.textContent = formatter.format(new Date()) }
  tick()
  window.setInterval(tick, 1000)
}

function initDialogs(getActivePage: () => HeroPage) {
  const dialog = document.querySelector<HTMLDialogElement>('#project-modal')!
  document.querySelectorAll<HTMLButtonElement>('[data-project]').forEach(button =>
    button.addEventListener('click', () => {
      dialog.innerHTML = projectModal(projects[Number(button.dataset.project)])
      dialog.showModal()
      dialog.scrollTop = 0
    }),
  )
  document.querySelectorAll<HTMLElement>('.work-showcase').forEach(card =>
    card.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('button[data-project], a')) return
      card.querySelector<HTMLButtonElement>('button[data-project]')?.click()
    }),
  )
  const contact = document.querySelector<HTMLDialogElement>('#contact')!
  const getInTouch = () => {
    contact.showModal()
    contact.scrollTop = 0
    contact.querySelector<HTMLInputElement>('#f-name')?.focus({ preventScroll: true })
  }
  if (location.hash === '#contact') getInTouch()
  window.addEventListener('hashchange', () => {
    if (location.hash === '#contact') getInTouch()
  })
  contact.addEventListener('close', () => {
    if (location.hash === '#contact') {
      history.replaceState(null, '', `#${getActivePage()}`)
    }
  })
  document.querySelectorAll('[data-contact]').forEach(button => button.addEventListener('click', getInTouch))
  document.querySelectorAll('dialog').forEach(panel => {
    panel.addEventListener('click', e => {
      const target = e.target as Element
      if (target.closest('[data-close]') || target === panel) panel.close()
    })
  })

  window.addEventListener('keydown', e => {
    if (!e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
    if (!['KeyK', 'KeyC', 'KeyM'].includes(e.code)) return
    e.preventDefault()
    if (e.code === 'KeyC') {
      document.querySelector<HTMLButtonElement>('[data-copy]')?.click()
    } else if (!document.querySelector('dialog[open]')) {
      if (e.code === 'KeyK') openChat()
      else getInTouch()
    }
  })
}

// "Copy" button next to the email address.
function initCopyEmail() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
    const label = button.querySelector('span')
    let timer = 0
    button.addEventListener('click', async () => {
      const text = button.dataset.copy ?? ''
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        // Clipboard blocked (old browser or no permission): open the email app instead.
        window.location.href = `mailto:${text}`
        return
      }
      button.classList.add('is-copied')
      if (label) label.textContent = 'Copied!'
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        button.classList.remove('is-copied')
        if (label) label.textContent = 'Copy'
      }, 2000)
    })
  })
}

// Contact form: sends through Formspree if you set formspreeId in data.ts,
// otherwise opens the visitor's email app with the message filled in.
function initContactForm() {
  const form = document.querySelector<HTMLFormElement>('.contact-form')
  const status = form?.querySelector<HTMLElement>('.form-status')
  const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]')
  if (!form || !status || !submit) return

  const setStatus = (text: string, type: 'info' | 'ok' | 'error') => {
    status.textContent = text
    status.dataset.type = type
    if (form.closest('dialog[open]')) status.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const data = new FormData(form)
    if (data.get('_gotcha')) return // a spam bot filled the hidden field

    const value = (key: string) => String(data.get(key) ?? '').trim() || 'Not specified'

    if (!profile.formspreeId) {
      const subject = `New project inquiry from ${value('name')}`
      const body = [
        `Name: ${value('name')}`,
        `Email: ${value('email')}`,
        `Company: ${value('company')}`,
        `Needs: ${value('need')}`,
        `Budget: ${value('budget')}`,
        `Timeline: ${value('timeline')}`,
        '',
        value('message'),
      ].join('\n')
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      setStatus('Opening your email app…', 'info')
      return
    }

    submit.disabled = true
    setStatus('Sending…', 'info')
    try {
      const response = await fetch(`https://formspree.io/f/${encodeURIComponent(profile.formspreeId)}`, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) throw new Error(`Formspree responded ${response.status}`)
      form.reset()
      setStatus('Thanks! Your message was sent. I’ll get back to you soon.', 'ok')
    } catch {
      setStatus(`Sorry, the message could not be sent. Please email me at ${profile.email}.`, 'error')
    } finally {
      submit.disabled = false
    }
  })
}
