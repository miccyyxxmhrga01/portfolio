// Reuse a seamless density field for both renderers. Build it only when a
// subpage is first shown, so drifting smoke costs no noise generation per frame.
let smoke: HTMLCanvasElement | undefined

export function getSmokeTexture(): HTMLCanvasElement {
  if (smoke) return smoke

  const size = 256
  const mask = size - 1
  const field = new Float32Array(size * size)
  let seed = 1729
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }

  // Periodic turbulence with progressively finer eddies.
  for (let cells = 4, gain = 1; cells <= size / 4; cells *= 2, gain *= 0.52) {
    const grid = Float32Array.from({ length: cells * cells }, random)
    for (let y = 0; y < size; y++) {
      const v = y * cells / size
      const row = Math.floor(v)
      const next = (row + 1) % cells
      const fy = v - row
      const sy = fy * fy * (3 - 2 * fy)
      for (let x = 0; x < size; x++) {
        const u = x * cells / size
        const col = Math.floor(u)
        const right = (col + 1) % cells
        const fx = u - col
        const sx = fx * fx * (3 - 2 * fx)
        const a = grid[row * cells + col] * (1 - sx) + grid[row * cells + right] * sx
        const b = grid[next * cells + col] * (1 - sx) + grid[next * cells + right] * sx
        field[y * size + x] += gain * (a + (b - a) * sy)
      }
    }
  }

  function sample(x: number, y: number) {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    const u = x - ix
    const v = y - iy
    const x0 = ix & mask
    const x1 = (ix + 1) & mask
    const y0 = (iy & mask) * size
    const y1 = ((iy + 1) & mask) * size
    return (field[y0 + x0] * (1 - u) + field[y0 + x1] * u) * (1 - v)
      + (field[y1 + x0] * (1 - u) + field[y1 + x1] * u) * v
  }

  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const pixels = ctx.createImageData(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Fold the broad shapes twice to bring out translucent, curling edges.
      const u = x + 25.5 * sample(x, y)
      const v = y + 22 * sample(x + 126, y + 48)
      const density = sample(u + 19 * sample(u, v), v + 21 * sample(v, u + 48))
      const mist = 0.5 + 0.5 * density
      const wisp = Math.exp(-Math.abs(density - 0.26) * 5)
      const light = Math.min(1, 0.68 * mist * mist + 0.39 * wisp)
      const index = (y * size + x) * 4
      pixels.data[index] = 174 * light
      pixels.data[index + 1] = 199 * light
      pixels.data[index + 2] = 255 * light
      pixels.data[index + 3] = 255
    }
  }
  ctx.putImageData(pixels, 0, 0)
  smoke = canvas
  return canvas
}
