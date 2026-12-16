const REVEAL_SELECTOR =
  '.work-showcase, .archive-plate, .lab-group, .lab-panels details, .about-bio, .contact-plate, .activity-plate'

let revealObserver: IntersectionObserver | null = null
const settledReveals = new WeakSet<Element>()

// Skip competing scroll-reveal fades for upper-viewport items already animating in with page-entering.
export function preparePanelReveals(panel: HTMLElement): void {
  const threshold = window.innerHeight * 0.92
  panel.querySelectorAll(REVEAL_SELECTOR).forEach(element => {
    if (element.classList.contains('revealed') || settledReveals.has(element)) return
    if (element.getBoundingClientRect().top < threshold) {
      settledReveals.add(element)
      revealObserver?.unobserve(element)
    } else {
      revealObserver?.observe(element)
    }
  })
}

// Each reveal runs once. Content remains visible if motion or observation is unavailable.
export function initMotion() {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  if (!motion.matches) {
    motion.addEventListener('change', initMotion, { once: true })
    return
  }

  const lifetime = new AbortController()
  const { signal } = lifetime

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) initCardTilt(signal)

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        settledReveals.add(entry.target)
        entry.target.classList.add('revealed')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -4% 0px' })
    revealObserver = observer
    document.querySelectorAll(REVEAL_SELECTOR)
      .forEach(element => {
        if (!settledReveals.has(element)) observer.observe(element)
      })
    signal.addEventListener('abort', () => {
      observer.disconnect()
      if (revealObserver === observer) revealObserver = null
    })
  }

  motion.addEventListener('change', () => {
    lifetime.abort()
    motion.addEventListener('change', initMotion, { once: true })
    document.querySelectorAll('.revealed').forEach(element => element.classList.remove('revealed'))
  }, { once: true })
}

function initCardTilt(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('.work-showcase').forEach(card => {
    const stage = card.querySelector<HTMLElement>('.work-stage')
    if (!stage) return
    let rafId = 0
    let lastX = 0
    let lastY = 0
    let active = false

    const apply = () => {
      rafId = 0
      if (!active) return
      const rect = card.getBoundingClientRect()
      const height = stage.offsetHeight || 1
      const x = (lastX - rect.left) / (rect.width || 1)
      const y = Math.min(1, Math.max(0, (lastY - rect.top) / height))
      const tiltX = (1.6 - y * 3.2).toFixed(2)
      const tiltY = (x * 3.2 - 1.6).toFixed(2)
      stage.style.transition = 'none'
      stage.style.transform = `perspective(1400px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`
    }

    card.addEventListener('pointermove', event => {
      lastX = event.clientX
      lastY = event.clientY
      active = true
      if (!rafId) rafId = requestAnimationFrame(apply)
    }, { signal })

    const reset = () => {
      active = false
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
      stage.style.transition = ''
      stage.style.transform = ''
    }

    card.addEventListener('pointerleave', reset, { signal })
    signal.addEventListener('abort', reset)
  })
}
