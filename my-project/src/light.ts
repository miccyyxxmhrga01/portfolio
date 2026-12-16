let initialized = false

/**
 * Mounts a subtle `.cursor-light` element attached to the pointer on fine-pointer
 * devices when reduced motion is not preferred, animating via composite-only
 * `transform` with automatic rAF sleep when settled.
 */
export function initCursorLight(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') return
  initialized = true

  const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
  const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)')

  let enabled = false
  let visible = false
  let el: HTMLDivElement | null = null
  let targetX = 0
  let targetY = 0
  let currentX = 0
  let currentY = 0
  let rafId = 0
  let previous = 0

  function stopLoop(): void {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    previous = 0
  }

  function applyTransform(x: number, y: number): void {
    if (!el) return
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
  }

  function hide(): void {
    if (!visible) return
    visible = false
    el?.classList.remove('is-visible')
    stopLoop()
  }

  function tick(now: number): void {
    rafId = 0
    if (!enabled || !visible || !el) {
      previous = 0
      return
    }

    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60
    previous = now

    const ease = 1 - Math.exp(-dt * 20)
    currentX += (targetX - currentX) * ease
    currentY += (targetY - currentY) * ease

    if (Math.abs(targetX - currentX) <= 0.15 && Math.abs(targetY - currentY) <= 0.15) {
      currentX = targetX
      currentY = targetY
      applyTransform(currentX, currentY)
      previous = 0
      return
    }

    applyTransform(currentX, currentY)
    rafId = requestAnimationFrame(tick)
  }

  function onPointerMove(event: PointerEvent): void {
    if (!enabled || !el) return
    if (event.pointerType === 'touch') {
      hide()
      return
    }

    targetX = event.clientX
    targetY = event.clientY

    if (!visible) {
      visible = true
      currentX = targetX
      currentY = targetY
      applyTransform(currentX, currentY)
      el.classList.add('is-visible')
      return
    }

    if (!rafId) {
      previous = 0
      rafId = requestAnimationFrame(tick)
    }
  }

  function onPointerEnter(event: PointerEvent): void {
    if (!enabled || !el || event.pointerType === 'touch') return
    targetX = event.clientX
    targetY = event.clientY
    currentX = targetX
    currentY = targetY
    visible = true
    applyTransform(currentX, currentY)
    el.classList.add('is-visible')
  }

  function enable(): void {
    if (enabled) return
    enabled = true
    el = document.createElement('div')
    el.className = 'cursor-light'
    el.setAttribute('aria-hidden', 'true')
    document.body.appendChild(el)

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerenter', onPointerEnter, { passive: true })
    document.documentElement.addEventListener('mouseleave', hide, { passive: true })
    window.addEventListener('blur', hide, { passive: true })
  }

  function disable(): void {
    if (!enabled) return
    enabled = false
    visible = false
    stopLoop()
    window.removeEventListener('pointermove', onPointerMove)
    document.documentElement.removeEventListener('pointerenter', onPointerEnter)
    document.documentElement.removeEventListener('mouseleave', hide)
    window.removeEventListener('blur', hide)
    el?.remove()
    el = null
  }

  function sync(): void {
    if (hoverQuery.matches && motionQuery.matches) enable()
    else disable()
  }

  hoverQuery.addEventListener('change', sync)
  motionQuery.addEventListener('change', sync)
  sync()
}
