// A strip of studio lights reflected in the rounded faces of the monogram.
const STRIP_WIDTH = 512

function lightStrip(ctx: CanvasRenderingContext2D) {
  ctx.canvas.width = STRIP_WIDTH
  ctx.canvas.height = 1
  const strip = ctx.createLinearGradient(0, 0, STRIP_WIDTH, 0)
  const stops: [number, string][] = [
    [0, '#191922'], [.12, '#42424c'], [.22, '#85848c'], [.256, '#cbccd2'],
    [.30, '#666873'], [.44, '#262735'], [.52, '#131422'], [.551, '#172a65'],
    [.578, '#65b1fc'], [.592, '#f9fdff'], [.69, '#fffefa'], [.704, '#fff4a3'],
    [.707, '#ffd044'], [.716, '#c11f25'], [.729, '#351932'], [.747, '#0b1f51'],
    [.792, '#33405e'], [.885, '#242536'], [1, '#191922'],
  ]
  for (const [position, color] of stops) strip.addColorStop(position, color)
  ctx.fillStyle = strip
  ctx.fillRect(0, 0, STRIP_WIDTH, 1)
  return ctx.getImageData(0, 0, STRIP_WIDTH, 1).data
}

export function markShape(svg: SVGSVGElement) {
  const shape = new Path2D()
  for (const path of svg.querySelectorAll('path')) {
    shape.addPath(new Path2D(path.getAttribute('d') ?? ''))
  }
  return shape
}

// Precompute the curved surface from the actual SVG so the animated and
// static silhouettes agree at every size. Only the light direction changes.
export function createChrome(target: HTMLElement, svg: SVGSVGElement, scale: number) {
  if (typeof Path2D === 'undefined') return
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return

  const strip = lightStrip(ctx)
  const box = svg.viewBox.baseVal
  const w = box.width * scale
  const h = box.height * scale
  ctx.canvas.width = w
  ctx.canvas.height = h
  const shape = markShape(svg)
  ctx.setTransform(scale, 0, 0, scale, -box.x * scale, -box.y * scale)
  ctx.fill(shape)
  const frame = ctx.getImageData(0, 0, w, h)
  ctx.resetTransform()
  ctx.clearRect(0, 0, w, h)

  // Render only the soft shadow to estimate how each edge curves away.
  ctx.save()
  ctx.setTransform(scale, 0, 0, scale, -box.x * scale - w, -box.y * scale)
  ctx.shadowOffsetX = w
  ctx.shadowBlur = 14 * scale
  ctx.shadowColor = '#000'
  ctx.fill(shape)
  ctx.restore()
  const heightMap = ctx.getImageData(0, 0, w, h).data
  // Cache only the covered pixels for the frame loop. Sample the slope two
  // SVG units to either side, within the three-unit margin of the viewBox.
  const pixels = new Uint32Array(w * h)
  const horizontal = new Float32Array(w * h)
  const vertical = new Float32Array(w * h)
  const depth = new Float32Array(w * h)
  const rim = new Uint8ClampedArray(w * h)
  let count = 0
  const step = 2 * scale * 4
  for (let i = 0; i < frame.data.length; i += 4) {
    if (frame.data[i + 3] === 0) continue
    const x = (i / 4 % w) / w - 0.5
    const y = Math.floor(i / 4 / w) / h - 0.5
    const dx = (heightMap[i + 3 + step] - heightMap[i + 3 - step]) / 255
    const dy = (heightMap[i + 3 + step * w] - heightMap[i + 3 - step * w]) / 255
    pixels[count] = i
    const curve = Math.min(1, Math.max(0, (245 - heightMap[i + 3]) / 118))
    horizontal[count] = x + dx * (0.18 + 0.55 * curve) + 0.093 * Math.sin(7 * y + 4 * x)
    vertical[count] = y + dy * (0.26 + 0.67 * curve) + 0.16 * Math.cos(8 * x - 4 * y)
    depth[count] = curve * curve * 0.125
    rim[count] = 97 * Math.exp(-(((curve - 0.905) / 0.066) ** 2))
    count++
  }

  target.append(canvas)
  return (progress: number) => {
    // Both the moving lights and the repeating strip meet at the loop point.
    const angle = 2 * Math.PI * progress
    const lightX = 0.48 + 0.19 * Math.cos(angle)
    const lightY = -0.34 - 0.13 * Math.sin(angle)
    const shift = 2.04 + progress
    for (let n = 0; n < count; n++) {
      const reflection = shift + horizontal[n] * lightX + vertical[n] * lightY + depth[n]
      const color = (Math.floor(reflection * STRIP_WIDTH) % STRIP_WIDTH) * 4
      const pixel = pixels[n]
      const shine = rim[n] * (0.26 + strip[color + 2] / 220)
      frame.data[pixel] = strip[color] + shine
      frame.data[pixel + 1] = strip[color + 1] + shine
      frame.data[pixel + 2] = strip[color + 2] + shine
    }
    ctx.putImageData(frame, 0, 0)
  }
}

export function initBrandHover(brand: HTMLElement, svg: SVGSVGElement) {
  const link = brand.closest('a')
  if (!link) return
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  let render: ReturnType<typeof createChrome>
  let frame = 0
  let last = 0
  let phase = 0

  const draw = (time: number) => {
    if (last) phase = (phase + (time - last) / 1780) % 1
    last = time
    render?.(phase)
    frame = requestAnimationFrame(draw)
  }
  const stop = () => {
    cancelAnimationFrame(frame)
    frame = last = 0
    brand.classList.remove('is-lit')
  }
  link.addEventListener('pointerenter', event => {
    if (frame || !enabled.matches || event.pointerType === 'touch') return
    render ??= createChrome(brand, svg, 1)
    if (!render) return
    brand.classList.add('is-lit')
    frame = requestAnimationFrame(draw)
  })
  link.addEventListener('pointerleave', stop)
  link.addEventListener('pointercancel', stop)
  window.addEventListener('blur', stop)
  document.addEventListener('visibilitychange', stop)
  enabled.addEventListener('change', stop)
}
