import { profile } from './data.ts'
import { clearTitleCache, createArcRenderer, type ArcRenderer, type WaterStickInput } from './arc.ts'

export type HeroPage = 'home' | 'works' | 'lab' | 'about'

// Park the light beyond the name when motion is disabled.
const STATIC_HOME_TIME = 5.4
const STATIC_BANNER_TIME = 1.6
const PULSE_DURATION = 0.9
const REVEAL_DURATION = 0.95
const HORIZON = 0.565
const WATER_SETTLE_SECONDS = 5.0
const WATER_FIXED_DT = 1 / 120
const WATER_MAX_SUBSTEPS = 4

const PAGE_TITLES: Record<HeroPage, string> = {
  home: profile.name,
  works: 'Works',
  lab: 'Lab',
  about: 'About',
}

let currentPage: HeroPage = 'home'
let hasExplicitPage = false
let pulseTrigger: (() => void) | null = null
let revealTrigger: ((instant?: boolean) => void) | null = null
let pageTrigger: ((page: HeroPage, instantReveal?: boolean) => void) | null = null
let pendingRevealInstant: boolean | null = null

export function triggerHeroPulse(): void {
  pulseTrigger?.()
}

export function revealHeroTitle(instant = false): void {
  if (revealTrigger) {
    revealTrigger(instant)
  } else {
    pendingRevealInstant = instant
  }
}

export function setHeroPage(page: HeroPage, instantReveal?: boolean): void {
  currentPage = page
  hasExplicitPage = true
  if (pageTrigger) {
    pageTrigger(page, instantReveal)
  } else if (instantReveal !== undefined) {
    pendingRevealInstant = instantReveal
  }
}

function mapWaterY(ny: number): number {
  return Math.min(1, Math.max(0, (ny - HORIZON) / (1 - HORIZON)))
}

export function initShowcase(initialPage: HeroPage = 'home', instantReveal = false): void {
  const screen = document.querySelector<HTMLElement>('.screen')
  if (!screen) return

  const canvas = screen.querySelector<HTMLCanvasElement>('.arc-canvas')
  if (!canvas) return

  if (!hasExplicitPage || initialPage !== 'home') {
    currentPage = initialPage
  }
  if (instantReveal) {
    pendingRevealInstant = true
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')

  let renderer: ArcRenderer = createArcRenderer(canvas)
  let isSubpage = currentPage !== 'home'
  let currentTitle = PAGE_TITLES[currentPage]
  // Use the change event as the source of truth, including between animation frames.
  let motionEnabled = !reduced.matches
  let awaitingIntro = !isSubpage && !instantReveal && motionEnabled
  let visible = true
  let frame = 0
  let previous = 0
  let arcSeconds = 0
  let targetPointerX = 0.5
  let targetPointerY = 0.5
  let pointerX = 0.5
  let pointerY = 0.5
  let targetArcHover = 0
  let arcHover = 0
  let pulseRemaining = 0
  let pulse = 0
  let reveal = motionEnabled ? 0 : 1
  let revealElapsed = 0
  let revealing = false

  let prevWaterX = 0
  let prevWaterY = 0
  let hasWaterPrev = false
  let pendingStick: WaterStickInput | null = null
  let waterIdleRemaining = 0
  let waterAccum = 0

  function isWaterActive(): boolean {
    return !isSubpage && (waterIdleRemaining > 0 || pendingStick !== null)
  }

  function redraw(): void {
    const drawTime = motionEnabled ? arcSeconds : isSubpage ? STATIC_BANNER_TIME : STATIC_HOME_TIME
    renderer.draw(drawTime, pointerX, pointerY, arcHover, pulse, reveal, isSubpage)
  }

  function animate(now: number): void {
    frame = 0
    if (!motionEnabled || !visible || document.hidden) {
      previous = 0
      return
    }

    const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0
    previous = now

    arcSeconds += dt
    const pointerEase = 1 - Math.exp(-dt * 16)
    const hoverEase = 1 - Math.exp(-dt * 12)
    pointerX += (targetPointerX - pointerX) * pointerEase
    pointerY += (targetPointerY - pointerY) * pointerEase
    arcHover += (targetArcHover - arcHover) * hoverEase

    if (pulseRemaining > 0) {
      pulseRemaining = Math.max(0, pulseRemaining - dt)
      pulse = Math.pow(pulseRemaining / PULSE_DURATION, 1.35)
    }

    if (isWaterActive()) {
      waterAccum = Math.min(waterAccum + dt, WATER_FIXED_DT * WATER_MAX_SUBSTEPS)
      let steps = Math.floor(waterAccum / WATER_FIXED_DT)
      if (steps > 0) {
        waterAccum -= steps * WATER_FIXED_DT
        steps = Math.min(WATER_MAX_SUBSTEPS, steps)
        const stick = pendingStick
        pendingStick = null
        renderer.stepWater(stick, steps)
      } else if (pendingStick !== null) {
        const stick = pendingStick
        pendingStick = null
        renderer.stepWater(stick, 1)
      }

      if (waterIdleRemaining > 0) {
        waterIdleRemaining = Math.max(0, waterIdleRemaining - dt)
        if (waterIdleRemaining === 0 && pendingStick === null) {
          waterAccum = 0
          renderer.clearWater()
        }
      }
    }

    if (revealing) {
      revealElapsed += dt
      const t = Math.min(1, revealElapsed / REVEAL_DURATION)
      reveal = 1 - Math.pow(1 - t, 4)
      if (t >= 1) {
        reveal = 1
        revealing = false
      }
    }

    redraw()

    frame = requestAnimationFrame(animate)
  }

  function syncPlayback(): void {
    const active = !awaitingIntro && motionEnabled && visible && !document.hidden
    if (active) {
      if (!frame) frame = requestAnimationFrame(animate)
    } else {
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
      previous = 0
    }
  }

  pulseTrigger = () => {
    if (!motionEnabled || !visible || document.hidden) return
    pulseRemaining = PULSE_DURATION
    pulse = 1
    syncPlayback()
  }

  revealTrigger = (instant = false) => {
    awaitingIntro = false
    if (instant || !motionEnabled) {
      reveal = 1
      revealElapsed = REVEAL_DURATION
      revealing = false
      redraw()
      syncPlayback()
      return
    }
    reveal = 0
    revealElapsed = 0
    revealing = true
    redraw()
    syncPlayback()
  }

  pageTrigger = (page, instantReveal = false) => {
    const title = PAGE_TITLES[page]
    isSubpage = page !== 'home'
    currentTitle = title
    renderer.setTitle(title)
    renderer.resize()

    if (isSubpage) {
      renderer.clearWater()
      pendingStick = null
      waterIdleRemaining = 0
      waterAccum = 0
    }
    hasWaterPrev = false
    arcHover = targetArcHover = 0

    if (motionEnabled) {
      pulseRemaining = 0.7
      pulse = 0.7
    }

    revealHeroTitle(instantReveal)
  }

  if (pendingRevealInstant !== null) {
    const requestedInstant = pendingRevealInstant
    pendingRevealInstant = null
    revealTrigger(requestedInstant)
  }

  screen.addEventListener('pointerdown', event => {
    if (!motionEnabled || isSubpage) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.target instanceof Element && event.target.closest('a, button')) return

    const bounds = screen.getBoundingClientRect()
    const nx = Math.min(1, Math.max(0, (event.clientX - bounds.left) / Math.max(1, bounds.width)))
    const ny = Math.min(1, Math.max(0, (event.clientY - bounds.top) / Math.max(1, bounds.height)))

    if (ny > HORIZON) {
      const wy = mapWaterY(ny)
      pendingStick = { fromX: nx, fromY: wy, toX: nx, toY: wy, power: 0.65 }
      waterIdleRemaining = WATER_SETTLE_SECONDS
      prevWaterX = nx
      prevWaterY = wy
      hasWaterPrev = true
    }

    syncPlayback()
  })

  const resetHover = () => {
    targetArcHover = 0
    hasWaterPrev = false
  }

  screen.addEventListener(
    'pointermove',
    event => {
      if (!motionEnabled || awaitingIntro || !finePointer.matches) return
      if (event.pointerType === 'touch' || document.querySelector('dialog[open]')) {
        resetHover()
        return
      }

      const bounds = screen.getBoundingClientRect()
      const nx = (event.clientX - bounds.left) / Math.max(1, bounds.width)
      const ny = (event.clientY - bounds.top) / Math.max(1, bounds.height)
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) {
        resetHover()
        return
      }

      if (isSubpage || ny <= HORIZON) {
        // Start at the entry point instead of flying in from the previous hover.
        if (arcHover < 0.01) {
          pointerX = nx
          pointerY = ny
        }
        targetArcHover = 1
        targetPointerX = nx
        targetPointerY = ny
        hasWaterPrev = false
        return
      }

      targetArcHover = 0
      const wy = mapWaterY(ny)
      if (hasWaterPrev) {
        const speed = Math.hypot(nx - prevWaterX, wy - prevWaterY)
        if (speed > 0.0004) {
          const fromX = pendingStick ? pendingStick.fromX : prevWaterX
          const fromY = pendingStick ? pendingStick.fromY : prevWaterY
          const strokeDist = Math.hypot(nx - fromX, wy - fromY)
          pendingStick = {
            fromX,
            fromY,
            toX: nx,
            toY: wy,
            power: Math.min(0.45, Math.max(pendingStick?.power ?? 0, strokeDist * 6.5)),
          }
          waterIdleRemaining = WATER_SETTLE_SECONDS
          syncPlayback()
        }
      }
      prevWaterX = nx
      prevWaterY = wy
      hasWaterPrev = true
    },
    { passive: true },
  )

  screen.addEventListener('pointerleave', resetHover)
  screen.addEventListener('pointercancel', resetHover)
  finePointer.addEventListener('change', resetHover)
  document.documentElement.addEventListener('mouseleave', resetHover)
  window.addEventListener('blur', resetHover)

  reduced.addEventListener('change', event => {
    motionEnabled = !event.matches
    arcSeconds = 0
    pointerX = targetPointerX = 0.5
    pointerY = targetPointerY = 0.5
    arcHover = targetArcHover = 0
    pulseRemaining = 0
    pulse = 0
    pendingStick = null
    waterIdleRemaining = 0
    waterAccum = 0
    hasWaterPrev = false
    renderer.clearWater()
    if (!motionEnabled) {
      reveal = 1
      revealing = false
    }
    redraw()
    syncPlayback()
  })

  new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting)
    syncPlayback()
  }).observe(screen)

  document.addEventListener('visibilitychange', syncPlayback)

  new ResizeObserver(() => {
    renderer.resize()
    redraw()
  }).observe(screen)

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
  })

  canvas.addEventListener('webglcontextrestored', () => {
    renderer = createArcRenderer(canvas)
    renderer.setTitle(currentTitle)
    renderer.resize()
    redraw()
  })

  const syncTitleFont = () => {
    clearTitleCache()
    renderer.setTitle(currentTitle)
    redraw()
  }

  renderer.setTitle(currentTitle)
  if ('fonts' in document) {
    void document.fonts
      .load('700 96px "Inter Tight"')
      .then(syncTitleFont)
      .catch(() => {})
    void document.fonts.ready.then(syncTitleFont)
  }

  renderer.resize()
  redraw()
  syncPlayback()
}
