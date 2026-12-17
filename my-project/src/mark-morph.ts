import { markShape } from './mark-light.ts'

// Measure the distance to the nearest outline on both sides of the SVG.
// Two raster passes propagate the edge distances across the entire frame.
function outline(mask: ImageData) {
  const { data, width, height } = mask
  const distance = new Float32Array(width * height).fill(width)
  for (let i = 0; i < distance.length; i++) {
    const p = 4 * i + 3
    const a = data[p]
    if ((i > 0 && a !== data[p - 4]) || (i >= width && a !== data[p - width * 4])) {
      distance[i] = Math.abs(a / 255 - 0.5)
    }
  }
  for (const step of [1, -1]) {
    for (let j = width + 1; j < distance.length - 1; j++) {
      const i = step === 1 ? j : distance.length - j - 1
      const row = i - step * width
      distance[i] = Math.min(distance[i],
        1 + Math.min(distance[i - step], distance[row]),
        Math.SQRT2 + Math.min(distance[row - 1], distance[row + 1]))
    }
  }
  for (let i = 0; i < distance.length; i++) {
    if (data[4 * i + 3] >= 128) distance[i] *= -1
  }
  return distance
}

// Smooth the valleys between strokes while the mark is still liquid.
function soften(field: Float32Array, w: number, radius: number) {
  const result = field.slice()
  for (const stride of [1, w]) {
    const source = result.slice()
    const length = stride === 1 ? w : field.length / w
    for (let line = 0; line < field.length / length; line++) {
      const start = stride === 1 ? line * w : line
      const sample = (i: number) => {
        if (i < 0) return source[start] - i
        if (i >= length) return source[start + (length - 1) * stride] + i - length + 1
        return source[start + i * stride]
      }
      let total = 0
      for (let i = -radius; i <= radius; i++) total += sample(i)
      for (let i = 0; i < length; i++) {
        result[start + i * stride] = total / (2 * radius + 1)
        total += sample(i + radius + 1) - sample(i - radius)
      }
    }
  }
  return result
}

export function createMorph(anchor: HTMLElement, svg: SVGSVGElement) {
  if (typeof Path2D === 'undefined') return
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const box = svg.viewBox.baseVal
  const w = box.width * 2
  const h = box.height * 2
  canvas.width = w
  canvas.height = h
  ctx.setTransform(2, 0, 0, 2, -box.x * 2, -box.y * 2)
  ctx.fill(markShape(svg))
  const frame = ctx.getImageData(0, 0, w, h)
  const pixels = frame.data
  const mark = outline(frame)
  const liquid = soften(mark, w, 18)
  const orb = new Float32Array(w * h)
  for (let i = 0; i < orb.length; i++) {
    const x = i % w - w / 2
    const y = Math.floor(i / w) - h / 2
    orb[i] = (Math.hypot(x, y) - h * 0.24) * 0.46
  }

  canvas.className = 'intro-morph'
  anchor.append(canvas)

  // The zero contour of the blended fields stretches, then separates into
  // the three pieces of the mark. Keep the travelling highlight on that edge.
  return (t: number) => {
    const mix = t * t * (3 - 2 * t)
    const bulge = 14 * Math.sin(Math.PI * mix)
    const sharpness = Math.max(0, 2 * mix - 1) ** 2
    const light = w * (1.42 * t - 0.15)
    const base = 54 + 262 * (1 - mix) ** 2
    canvas.style.transform = `scale(${0.035 + 0.965 * mix})`
    for (let i = 0; i < mark.length; i++) {
      const p = i * 4
      const shape = liquid[i] + (mark[i] - liquid[i]) * sharpness
      const d = orb[i] + (shape - orb[i]) * mix - bulge
      pixels[p + 3] = (0.5 - d) * 255
      if (d > 0.5) continue
      const x = i % w
      const y = Math.floor(i / w)
      const sweep = (x + 0.55 * (y - h / 2) + 2.2 * d - light) / 44
      const edge = 1 / (1 + d * d * 0.05)
      const shine = 335 / (1 + sweep * sweep) + 192 * edge
      const inner = 1 / (1 + (d + 22) ** 2 * 0.013)
      pixels[p] = base + shine + 28 * inner
      pixels[p + 1] = base + shine + 10 + 34 * inner
      pixels[p + 2] = base + shine + 29 + 62 * inner
    }
    ctx.putImageData(frame, 0, 0)
  }
}
