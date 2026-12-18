import { createChrome, initBrandHover } from './mark-light.ts'
import { createMorph } from './mark-morph.ts'

export function initIntro(onDock?: (progress: number) => void): void {
  const root = document.documentElement
  const stage = document.querySelector<HTMLElement>('.intro-stage')
  const anchor = stage?.querySelector<HTMLElement>('.intro-emblem')
  const mark = stage?.querySelector<HTMLElement>('.intro-mark')
  const brand = document.querySelector<HTMLElement>('.brand-mark')
  const svg = brand?.querySelector('svg')
  const hands = stage?.querySelector<HTMLVideoElement>('.intro-reach video')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const home = !location.hash || location.hash === '#' || location.hash === '#home' || location.hash === '#top'

  if (brand && svg) initBrandHover(brand, svg)
  if (!home || reduced.matches || !stage || !anchor || !mark || !brand || !svg) {
    stage?.remove()
    root.classList.add('intro-done')
    onDock?.(1)
    return
  }

  // Measure the stationary wrapper so a resize doesn't offset the destination.
  const positionMark = () => {
    const from = anchor.getBoundingClientRect()
    const to = brand.getBoundingClientRect()
    mark.style.setProperty('--dock-x', `${to.left + (to.width - from.width) / 2 - from.left}px`)
    mark.style.setProperty('--dock-y', `${to.top + (to.height - from.height) / 2 - from.top}px`)
    mark.style.setProperty('--dock-scale', String(to.width / Math.max(1, from.width)))
  }

  const controller = new AbortController()
  const { signal } = controller
  let frame = 0
  let morph: ReturnType<typeof createMorph>
  const finish = () => {
    if (signal.aborted) return
    controller.abort()
    window.clearTimeout(timeout)
    cancelAnimationFrame(frame)
    if (hands?.hasAttribute('src')) {
      hands.pause()
      hands.removeAttribute('src')
      hands.load()
    }
    stage.remove()
    root.classList.remove('intro-active')
    root.classList.add('intro-done')
    onDock?.(1)
  }

  let timeout: number | undefined
  stage.addEventListener('click', finish, { signal })
  window.addEventListener('scroll', finish, { signal, passive: true })
  window.addEventListener('keydown', event => {
    if (event.key === 'Tab') return finish()
    if (['Escape', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      finish()
    }
  }, { signal })
  window.addEventListener('resize', positionMark, { signal })
  window.addEventListener('hashchange', finish, { signal })
  reduced.addEventListener('change', finish, { signal })

  mark.addEventListener('animationend', event => {
    if (event.animationName === 'intro-dock') finish()
  }, { signal })

  positionMark()
  root.classList.add('intro-active')

  const revealLogo = () => {
    if (signal.aborted || stage.classList.contains('is-playing')) return
    window.clearTimeout(timeout)
    if (morph) stage.classList.add('is-morphing')
    const animations = mark.getAnimations?.() ?? []
    const dock = animations.find(a => 'animationName' in a && a.animationName === 'intro-dock')
    const reveal = animations.find(a => 'animationName' in a && a.animationName === 'intro-reveal')
    const timing = dock?.effect?.getTiming()
    if (!dock || !timing?.delay || !Number(timing.duration)) return finish()

    // Use the mark's clock for the morph, the chrome and the home scene.
    const hold = timing.delay
    const duration = Number(timing.duration)
    const delay = reveal?.effect?.getTiming().delay ?? 0
    const chrome = createChrome(mark, svg, 2)
    const draw = () => {
      const elapsed = Number(dock.currentTime)
      if (morph) {
        morph(Math.min(1, elapsed / delay))
        if (elapsed >= delay) morph = undefined
      }
      if (elapsed >= hold) {
        onDock?.(Math.min(1, (elapsed - hold) / duration))
      } else if (elapsed >= delay) {
        chrome?.((elapsed - delay) / (hold - delay))
      }
      if (elapsed < hold + duration) frame = requestAnimationFrame(draw)
    }
    stage.classList.add('is-playing')
    timeout = window.setTimeout(finish, hold + duration + 900)
    draw()
  }

  // Let the fingertips cue the glint. A slow connection or blocked autoplay
  // falls back to the chrome mark without holding up navigation.
  if (!hands) return revealLogo()
  hands.muted = true
  hands.src = '/glass/reach.mp4'
  hands.addEventListener('playing', () => {
    if (stage.classList.contains('is-playing')) return
    stage.classList.add('is-reaching')
    morph = createMorph(anchor, svg)
    window.clearTimeout(timeout)
    timeout = window.setTimeout(revealLogo, hands.duration * 1000 + 1200)
    // The fingers meet at 4.85s, then settle during the final 750ms.
    const contact = hands.duration - 0.75
    if (hands.requestVideoFrameCallback) {
      const watch: VideoFrameRequestCallback = (_, frame) => {
        if (signal.aborted || stage.classList.contains('is-playing')) return
        if (frame.mediaTime >= contact) revealLogo()
        else hands.requestVideoFrameCallback(watch)
      }
      hands.requestVideoFrameCallback(watch)
    } else {
      hands.addEventListener('timeupdate', () => {
        if (hands.currentTime >= contact) revealLogo()
      }, { signal })
    }
  }, { once: true, signal })
  hands.addEventListener('ended', revealLogo, { signal })
  hands.addEventListener('error', revealLogo, { signal })
  timeout = window.setTimeout(revealLogo, 2200)
  hands.play().catch(revealLogo)
}
