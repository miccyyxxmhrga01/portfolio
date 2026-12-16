import { lightMonogram } from './mark-light.ts'

export function initIntro(onIgnite?: () => void, onReveal?: (instant?: boolean) => void): void {
  const root = document.documentElement
  const stage = document.querySelector<HTMLElement>('.intro-stage')
  const anchor = stage?.querySelector<HTMLElement>('.intro-emblem')
  const mark = stage?.querySelector<HTMLElement>('.intro-mark')
  const brand = document.querySelector<HTMLElement>('.brand-mark')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const home = !location.hash || location.hash === '#' || location.hash === '#home' || location.hash === '#top'

  if (!home || reduced.matches || !stage || !anchor || !mark || !brand) {
    stage?.remove()
    root.classList.add('intro-done')
    onReveal?.(true)
    return
  }

  // Measure the stationary wrapper so resizing mid-flight doesn't offset the destination.
  const positionMark = () => {
    const from = anchor.getBoundingClientRect()
    const to = brand.getBoundingClientRect()
    mark.style.setProperty('--dock-x', `${to.left + (to.width - from.width) / 2 - from.left}px`)
    mark.style.setProperty('--dock-y', `${to.top + (to.height - from.height) / 2 - from.top}px`)
    mark.style.setProperty('--dock-scale', String(to.width / Math.max(1, from.width)))
  }

  const controller = new AbortController()
  const { signal } = controller
  const finish = (instant: boolean) => {
    if (signal.aborted) return
    controller.abort()
    window.clearTimeout(timeout)
    stage.remove()
    root.classList.remove('intro-active')
    root.classList.add('intro-done')
    if (!instant) onIgnite?.()
    onReveal?.(instant)
  }

  const skip = () => finish(true)
  let timeout: number | undefined
  stage.addEventListener('click', skip, { signal })
  window.addEventListener('keydown', event => {
    if (event.key === 'Tab') return skip()
    if (['Escape', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      skip()
    }
  }, { signal })
  window.addEventListener('resize', positionMark, { signal })
  window.addEventListener('hashchange', skip, { signal })
  reduced.addEventListener('change', skip, { signal })

  // Reveal the name only after the logo has cleared the center of the page.
  mark.addEventListener('animationend', event => {
    if (event.animationName === 'intro-dock') finish(false)
  }, { signal })

  positionMark()
  root.classList.add('intro-active')
  // GPU uploads can delay first paint even after the first animation frames.
  // Start the CSS timeline only once the opening scene can actually be seen.
  const play = () => {
    if (signal.aborted) return
    window.clearTimeout(timeout)
    stage.classList.add('is-playing')
    timeout = window.setTimeout(skip, 3000)
    lightMonogram(mark, signal)
  }
  if (window.PerformanceObserver?.supportedEntryTypes?.includes('paint')) {
    const start = () => {
      observer.disconnect()
      window.clearTimeout(timeout)
      requestAnimationFrame(play)
    }
    const observer = new PerformanceObserver(start)
    signal.addEventListener('abort', () => observer.disconnect(), { once: true })
    observer.observe({ type: 'paint', buffered: true })
    timeout = window.setTimeout(start, 1300)
  } else {
    requestAnimationFrame(() => requestAnimationFrame(play))
  }
}
