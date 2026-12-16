// Draw the optical layers once, at a common resolution for WebGL and Canvas.
// The crest is at y = 0. Leave room for light to spill beyond both edges.
const WIDTH = 712
const RISE = 136
const MARGIN = 44
const HEIGHT = 240

export const arcSpan = WIDTH / (WIDTH + 2 * MARGIN)
export const arcRise = RISE / HEIGHT

let texture: HTMLCanvasElement | undefined

export function getArcTexture(): HTMLCanvasElement {
  if (texture) return texture

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const hasFilter = 'filter' in ctx
  const scale = hasFilter ? 2.5 : 1.5
  canvas.width = (WIDTH + 2 * MARGIN) * scale
  canvas.height = HEIGHT * scale
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.scale(scale, scale)
  ctx.translate(MARGIN, HEIGHT - RISE)
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'

  function ramp(stops: [number, string][]) {
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, 0)
    for (const [x, color] of stops) gradient.addColorStop(x / WIDTH, color)
    return gradient
  }

  // Some WebKit builds lack Canvas filters. In those engines use a blurred
  // shadow as an alpha mask, then tint it with the same horizontal gradient.
  const mask = hasFilter ? null : (canvas.cloneNode() as HTMLCanvasElement).getContext('2d')
  mask?.setTransform(ctx.getTransform())

  function stroke(path: Path2D, light: CanvasGradient, width: number, blur: number, gain = 1) {
    ctx.globalAlpha = gain
    if (mask && blur > 0) {
      mask.clearRect(-MARGIN, RISE - HEIGHT, WIDTH + 2 * MARGIN, HEIGHT)
      mask.save()
      mask.translate(-canvas.width / scale, 0)
      mask.shadowOffsetX = canvas.width
      mask.shadowColor = '#fff'
      mask.shadowBlur = blur * scale * 2
      mask.lineCap = 'round'
      mask.lineWidth = width
      mask.stroke(path)
      mask.restore()

      mask.save()
      mask.globalCompositeOperation = 'source-in'
      mask.fillStyle = light
      mask.fillRect(-MARGIN, RISE - HEIGHT, WIDTH + 2 * MARGIN, HEIGHT)
      mask.restore()

      ctx.save()
      ctx.resetTransform()
      ctx.drawImage(mask.canvas, 0, 0)
      ctx.restore()
      return
    }

    ctx.strokeStyle = light
    ctx.lineWidth = width
    if (hasFilter) ctx.filter = blur ? `blur(${blur * scale}px)` : 'none'
    ctx.stroke(path)
  }

  const arch = new Path2D('M -60 149 Q 138 0 333 0 Q 529 0 700 153')
  const veil = new Path2D('M -26 169 Q 104 5 333 5 Q 535 5 679 156')

  // A diffuse pearly envelope, cooler and less exposed on the trailing side.
  const haze = ramp([
    [0, '#8492af'], [100, '#c9c9d5'], [214, '#dbd0df'], [287, '#f9e7ea'],
    [399, '#b8a9a2'], [495, '#626b84'], [561, '#4a5572'], [712, '#627295'],
  ])
  stroke(arch, haze, 42, 30, 0.89)
  stroke(veil, haze, 20, 15, 0.40)
  stroke(arch, haze, 8, 6.4, 0.37)

  const silk = ramp([
    [0, '#748dc8'], [61, '#a6abe4'], [166, '#928bcd'], [245, '#77618b'],
    [325, '#393849'], [468, '#282c43'], [580, '#595d8a'], [695, '#99abdb'],
  ])
  stroke(veil, silk, 14, 6, 0.30)

  // A wider band of reflected lilac light pools inside the left shoulder.
  const shoulder = new Path2D('M 36 157 Q 110 19 272 12')
  const lilac = ramp([
    [0, '#cce3ff'], [78, '#d4c8fa'], [166, '#aba4e1'], [235, '#8f7db7'], [275, '#000000'],
  ])
  stroke(shoulder, lilac, 30, 20, 0.39)
  stroke(shoulder, lilac, 12, 6, 0.095)

  // Fanned strands separate at the horizon and merge into a fine silver edge.
  // The offsets are deterministic so there is no noise flicker on resize.
  for (let i = 0; i < 32; i++) {
    const t = i / 31
    const offset = 4 * Math.sin(14 * t) + 2 * Math.sin(23 * i)
    const top = 2 + 13 * t + offset * 0.5
    const path = new Path2D()
    path.moveTo(-60 + 145 * t, 143)
    path.quadraticCurveTo(128 - 38 * t + offset, top, 334, top)
    path.quadraticCurveTo(525 + offset, top, 726 - 115 * t, 146)
    stroke(path, silk, 0.55 + 0.55 * (1 + Math.sin(5 * i)), 0, 0.052 + 0.051 * Math.cos(8 * i))
  }

  const edge = ramp([
    [0, '#869ad4'], [62, '#d2ddff'], [169, '#afabed'], [273, '#fff0ea'],
    [353, '#ffc8ae'], [411, '#ffd0a9'], [475, '#b3c7ff'], [553, '#8f9fd0'],
    [605, '#8595c0'], [667, '#e1f6ff'], [712, '#9bbafa'],
  ])
  stroke(arch, edge, 3.4, 1.9, 0.38)
  stroke(arch, edge, 1.05, 0.4, 0.24)
  stroke(veil, silk, 1.2, 0.7, 0.34)

  // The ivory highlight tapers to two little glints as it crosses the crest.
  const core = ramp([
    [0, '#000000'], [42, '#394566'], [84, '#c3ccff'], [117, '#b5beea'],
    [151, '#343864'], [163, '#5a5979'], [184, '#323154'], [212, '#8478b9'],
    [235, '#c98eb3'], [260, '#9e878c'], [285, '#ffdec4'], [315, '#a4786a'], [352, '#000000'],
  ])
  const ribbon = new Path2D('M -34 159 C 27 85 168 4 305 2 Q 378 -1 465 19')
  stroke(ribbon, core, 11.5, 4, 0.35)
  stroke(ribbon, core, 6.2, 2.1, 0.49)
  stroke(arch, core, 3.6, 1.5, 0.26)

  const crest = ramp([
    [100, '#000000'], [152, '#9daae0'], [169, '#322f48'], [195, '#7469a7'], [210, '#000000'], [312, '#ac8174'],
    [340, '#ffcc9a'], [362, '#79493b'], [395, '#ffbe88'], [410, '#ffe4c2'], [455, '#000000'],
  ])
  stroke(arch, crest, 5.5, 2.8, 0.48)
  stroke(arch, crest, 2.4, 0.7, 0.64)

  // Cool gaps and crossed glints keep the brightest band from reading as a solid strip.
  const seams = ramp([
    [0, '#47548d88'], [39, '#556fa47a'], [67, '#7189c600'], [117, '#666bae00'], [163, '#8385cb99'],
    [195, '#9380bb55'], [232, '#ad91c000'],
  ])
  ctx.globalCompositeOperation = 'source-over'
  stroke(new Path2D('M -18 122 Q 73 56 234 13'), seams, 7, 2.3, 0.82)
  stroke(new Path2D('M -20 128 C 50 82 132 26 232 17'), seams, 2.1, 0.82, 0.67)
  stroke(new Path2D('M -8 129 Q 50 66 115 53'), seams, 3.1, 1.6, 0.76)
  ctx.globalCompositeOperation = 'lighter'
  const flare = new Path2D('M 124 59 Q 178 24 245 12')
  const pearl = ramp([[124, '#000000'], [158, '#fff5e0'], [171, '#6b6699'], [186, '#000000']])
  stroke(flare, pearl, 6.8, 3.5, 0.46)
  stroke(flare, pearl, 1.5, 0.7, 0.46)
  stroke(new Path2D('M 119 67 Q 151 40 199 22'), pearl, 1.6, 1.2, 0.72)

  // Narrow internal reflections, including the small hooked return under the left shoulder.
  const glints = ramp([
    [0, '#7b96d1'], [61, '#343e62'], [104, '#475783'], [133, '#27355c'],
    [153, '#0a0f24'], [173, '#000000'], [224, '#13121b'], [315, '#444455'], [435, '#1c2031'],
    [545, '#000000'], [600, '#141b32'], [632, '#7792d2'], [712, '#a5c2fd'],
  ])
  const rim = new Path2D('M 173 59 C 144 66 93 93 100 83 C 112 58 189 28 301 24 Q 467 17 549 80')
  stroke(rim, glints, 3.5, 2, 0.40)
  stroke(rim, glints, 1.15, 0.55, 0.71)
  stroke(new Path2D('M 96 84 C 96 70 183 18 316 20 Q 466 10 546 66'), glints, 0.9, 0.3, 0.39)
  stroke(new Path2D('M -15 98 C 60 56 164 25 245 11 M 545 46 C 560 48 616 108 735 125'), glints, 2, 1, 0.45)
  stroke(new Path2D('M -20 147 Q 52 53 202 24 M 538 42 Q 604 79 686 148'), glints, 2, 1.3, 0.6)

  // Thin, unevenly spaced highlights cut through the haze at both ends.
  const highlights = new Path2D([
    'M -20 153 Q 55 57 210 26', 'M -14 135 Q 62 54 214 22',
    'M 0 152 Q 87 33 208 29', 'M -8 103 Q 69 62 192 34',
    'M 552 52 Q 638 89 720 147', 'M 550 49 Q 625 92 665 150',
    'M 543 41 Q 638 100 671 143',
  ].join(' '))
  stroke(highlights, glints, 3.4, 2.2, 0.28)
  stroke(highlights, glints, 0.9, 0.55, 0.51)

  texture = canvas
  return canvas
}
