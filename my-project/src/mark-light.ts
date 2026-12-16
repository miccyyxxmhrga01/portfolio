// A strip of studio lights reflected in the rounded faces of the monogram.
const STRIP_WIDTH = 512

function lightStrip(ctx: CanvasRenderingContext2D) {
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

// Precompute the curved surface from the actual SVG so the animated and
// static silhouettes agree at every size. Only the light direction changes.
function prepareSurface(ctx: CanvasRenderingContext2D, svg: SVGSVGElement) {
  const box = svg.viewBox.baseVal
  const scale = 2
  const w = box.width * scale
  const h = box.height * scale
  ctx.canvas.width = w
  ctx.canvas.height = h
  const shape = new Path2D()
  for (const path of svg.querySelectorAll('path')) {
    shape.addPath(new Path2D(path.getAttribute('d') ?? ''))
  }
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
  const strip = lightStrip(ctx)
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

  return (progress: number) => {
    const lightX = 0.48 + 0.19 * Math.cos(7 * progress)
    const lightY = -0.34 - 0.13 * Math.sin(8 * progress)
    const shift = 2.04 + 1.02 * progress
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

export function lightMonogram(mark: HTMLElement, signal: AbortSignal) {
  const svg = mark.querySelector('svg')
  const flight = mark.getAnimations?.().find(a => 'animationName' in a && a.animationName === 'intro-dock')
  const hold = flight?.effect?.getTiming().delay
  if (!svg || !flight || !hold || typeof Path2D === 'undefined') return

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return
  const render = prepareSurface(ctx, svg)
  mark.append(canvas)

  // Follow the CSS timeline, including its initial pause until first paint.
  let frame = 0
  const draw = () => {
    const progress = Math.min(1, Number(flight.currentTime) / hold)
    render(progress)
    if (progress < 1) frame = requestAnimationFrame(draw)
  }
  draw()
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true })
}
