import { arcRise, arcSpan, getArcTexture } from './arc-texture.ts'
import { getSmokeTexture } from './smoke.ts'
import fragment from './arc.frag?raw'
import waterFragment from './water.frag?raw'

export type WaterStickInput = {
  fromX: number
  fromY: number
  toX: number
  toY: number
  power: number
}

export interface ArcRenderer {
  resize(): void
  setTitle(text: string): void
  stepWater(stick: WaterStickInput | null, steps?: number): void
  clearWater(): void
  draw(
    time: number,
    pointerX: number,
    pointerY: number,
    arcHover: number,
    pulse: number,
    reveal: number,
    subpage: boolean,
  ): void
}

const HORIZON = 0.565
const TITLE_TEX_W = 2048
const TITLE_TEX_H = 512
const TITLE_MAX_FONT_PX = 250
const WATER_W = 256
const WATER_H = 128
const WATER_DAMPING = 0.988
const CPU_WATER_W = 96
const CPU_WATER_H = 48
const SOFTWARE_RENDERER_RE = /SwiftShader|llvmpipe|softpipe/i

type TitleTextureEntry = {
  data: ImageData
  inkRange: [number, number]
}

const titleCache = new Map<string, TitleTextureEntry>()

export function clearTitleCache(): void {
  titleCache.clear()
}

const CONTEXT_OPTIONS: WebGLContextAttributes = {
  premultipliedAlpha: false,
  antialias: false,
  depth: false,
  failIfMajorPerformanceCaveat: true,
}

const VERTEX_SOURCE = `#version 300 es
void main() {
  vec2 v = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(v, 0.0, 1.0);
}`

const WATER_VERTEX_SOURCE = `#version 300 es
out vec2 vUv;
void main() {
  vec2 v = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  vUv = v * 0.5 + 0.5;
  gl_Position = vec4(v, 0.0, 1.0);
}`

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function getCanvasSize(canvas: HTMLCanvasElement): [number, number] {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const width = Math.max(1, Math.round(canvas.clientWidth * dpr))
  const height = Math.max(1, Math.round(canvas.clientHeight * dpr))
  return [width, height]
}

// Both renderers use the same mapping from screen space to the padded arc.
// In portrait, widen the opening so the strands stay clear of the name.
function arcMap(aspect: number, time: number, pointerX: number, pointerY: number, hover: number) {
  const portrait = 1 - smoothstep(0.55, 1.05, aspect)
  const lift = 0.009 + (0.35 - pointerY) * 0.025
  const rise = 0.377 - portrait * 0.11 + hover * lift - Math.sin(time * 0.95) * 0.011
  const lean = Math.sin(time * 0.65) * 0.017 + (pointerX - 0.5) * 0.032 * hover
  const span = arcSpan * (0.986 - portrait * 0.065)
  return { span, scaleY: arcRise / rise, shear: lean * span / rise }
}

// Screen x in [-1, 1]. The warm light loops beyond the edges, after its tail
// has cleared the glass. Keep the ambient lighting continuous across that seam.
function lightPositions(time: number, pointerX: number, hover: number, subpage: boolean) {
  const warm = subpage ? Math.sin(time * 0.48 - 1.35) * 0.88 : -1.32 + 3 * ((time * 0.16 + 0.085) % 1)
  const cool = Math.sin(time * 0.72 + 1.4) * 0.78
  const ambient = cool * 0.45 + (subpage ? warm : Math.sin(time * 0.96 - 1.35) * 0.92) * 0.55
  const crest = ambient + ((pointerX - 0.5) * 1.65 - ambient) * hover * 0.65
  return { warm, cool, crest }
}

function computeTitleRect(canvas: HTMLCanvasElement, subpage: boolean): [number, number, number, number] {
  const w = Math.max(1, canvas.width)
  const h = Math.max(1, canvas.height)
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const cssWidth = Math.max(1, canvas.clientWidth || w / dpr)
  const cssHeight = Math.max(1, canvas.clientHeight || h / dpr)
  const aspect = w / h

  if (subpage) {
    const mastPx = cssWidth <= 760 ? 68 : 76
    const centerY = ((mastPx + Math.max(mastPx + 40, cssHeight - 44)) * 0.5) / cssHeight
    const displayFontPx = Math.min(132, Math.max(82, cssWidth * 0.088))
    const targetBoxPx = Math.min(
      cssHeight * 0.80,
      Math.max(160, Math.min(236, displayFontPx * (TITLE_TEX_H / TITLE_MAX_FONT_PX) * 0.86)),
    )
    const boxH = targetBoxPx / cssHeight
    const boxW = (boxH * 4) / aspect
    const boxX = (1 - boxW) * 0.5
    const boxY = centerY - boxH * 0.5
    return [boxX, boxY, boxW, boxH]
  }

  // Keep the ends of the name clear of the glints on short landscape screens.
  const boxW = Math.min(0.84, 1.44 / aspect, Math.max(0.58, 980 / cssWidth))
  const boxH = (boxW * aspect) / 4
  const boxX = (1 - boxW) * 0.5
  const boxY = HORIZON - boxH * 0.80
  return [boxX, boxY, boxW, boxH]
}

function fitTitleFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  targetWidth: number,
  maxSize = TITLE_MAX_FONT_PX,
): number {
  let size = Math.min(maxSize, 216)
  ctx.font = `700 ${size}px "Inter Tight", Geist, sans-serif`
  const measured = ctx.measureText(text).width
  if (measured > 0) {
    size = Math.min(maxSize, Math.max(32, Math.round((size * targetWidth) / measured)))
    ctx.font = `700 ${size}px "Inter Tight", Geist, sans-serif`
    const remeasured = ctx.measureText(text).width
    if (remeasured > targetWidth * 1.03) {
      size = Math.max(32, Math.floor((size * targetWidth) / remeasured))
    }
  }
  return size
}

function renderBlurAlpha(
  source: HTMLCanvasElement,
  workCtx: CanvasRenderingContext2D,
  radiusPx: number,
): Uint8ClampedArray {
  workCtx.clearRect(0, 0, TITLE_TEX_W, TITLE_TEX_H)
  workCtx.save()
  workCtx.filter = `blur(${radiusPx}px)`
  workCtx.drawImage(source, 0, 0)
  workCtx.restore()
  return workCtx.getImageData(0, 0, TITLE_TEX_W, TITLE_TEX_H).data
}

function createTitleTexture(text: string): TitleTextureEntry {
  const crispCanvas = document.createElement('canvas')
  crispCanvas.width = TITLE_TEX_W
  crispCanvas.height = TITLE_TEX_H
  const crispCtx = crispCanvas.getContext('2d')

  const blurCanvas = document.createElement('canvas')
  blurCanvas.width = TITLE_TEX_W
  blurCanvas.height = TITLE_TEX_H
  const blurCtx = blurCanvas.getContext('2d', { willReadFrequently: true })

  const out = new ImageData(TITLE_TEX_W, TITLE_TEX_H)
  if (!crispCtx || !blurCtx || !text.trim()) {
    return { data: out, inkRange: [0.02, 0.98] }
  }

  const fontSize = fitTitleFontSize(crispCtx, text, TITLE_TEX_W * 0.86)
  crispCtx.clearRect(0, 0, TITLE_TEX_W, TITLE_TEX_H)
  crispCtx.font = `700 ${fontSize}px "Inter Tight", Geist, sans-serif`
  crispCtx.textAlign = 'center'
  crispCtx.textBaseline = 'alphabetic'
  crispCtx.fillStyle = '#ffffff'
  const measuredW = crispCtx.measureText(text).width
  const halfWidth = Math.max(1, measuredW * 0.5)
  const minNormX = Math.min(0.98, Math.max(0.02, 0.5 - halfWidth / TITLE_TEX_W))
  const maxNormX = Math.min(0.98, Math.max(0.02, 0.5 + halfWidth / TITLE_TEX_W))
  crispCtx.fillText(text, TITLE_TEX_W * 0.5, Math.round(TITLE_TEX_H * 0.69))

  const crispData = crispCtx.getImageData(0, 0, TITLE_TEX_W, TITLE_TEX_H).data
  const blur5Data = renderBlurAlpha(crispCanvas, blurCtx, 5)
  const blur13Data = renderBlurAlpha(crispCanvas, blurCtx, 13)

  const dst = out.data
  const totalPixels = TITLE_TEX_W * TITLE_TEX_H
  for (let i = 0; i < totalPixels; i++) {
    const p = i * 4
    dst[p] = crispData[p + 3]
    dst[p + 1] = blur5Data[p + 3]
    dst[p + 2] = blur13Data[p + 3]
    dst[p + 3] = 255
  }
  return { data: out, inkRange: [minNormX, maxNormX] }
}

function createTitleTextureCached(text: string): TitleTextureEntry {
  const cached = titleCache.get(text)
  if (cached) return cached
  const created = createTitleTexture(text)
  titleCache.set(text, created)
  return created
}

// Probe on a disposable 1x1 canvas so a software-rendered WebGL2 context never
// locks the target <canvas> out of falling back to Canvas 2D.
function canUseHardwareWebGL2(): boolean {
  const probe = document.createElement('canvas')
  probe.width = 1
  probe.height = 1
  const gl = probe.getContext('webgl2', CONTEXT_OPTIONS)
  if (!gl) return false
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const rendererName = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  const isHardware = !SOFTWARE_RENDERER_RE.test(rendererName)
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return isHardware
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createLinkedProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
): WebGLProgram | null {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertexSource)
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource)
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert)
    if (frag) gl.deleteShader(frag)
    return null
  }

  const program = gl.createProgram()
  if (!program) {
    gl.deleteShader(vert)
    gl.deleteShader(frag)
    return null
  }

  gl.attachShader(program, vert)
  gl.attachShader(program, frag)
  gl.linkProgram(program)
  gl.deleteShader(vert)
  gl.deleteShader(frag)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  return program
}

type WaterTarget = {
  textures: [WebGLTexture, WebGLTexture]
  fbos: [WebGLFramebuffer, WebGLFramebuffer]
  encoded: boolean
}

function createWaterTarget(gl: WebGL2RenderingContext, useFloat: boolean): WaterTarget | null {
  const textures: WebGLTexture[] = []
  const fbos: WebGLFramebuffer[] = []

  const cleanup = () => {
    for (const fbo of fbos) gl.deleteFramebuffer(fbo)
    for (const tex of textures) gl.deleteTexture(tex)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  let initialRgba8: Uint8Array | null = null
  if (!useFloat) {
    initialRgba8 = new Uint8Array(WATER_W * WATER_H * 4)
    for (let i = 0; i < initialRgba8.length; i += 4) {
      initialRgba8[i] = 128
      initialRgba8[i + 1] = 128
      initialRgba8[i + 2] = 0
      initialRgba8[i + 3] = 255
    }
  }

  gl.activeTexture(gl.TEXTURE1)
  for (let i = 0; i < 2; i++) {
    const tex = gl.createTexture()
    const fbo = gl.createFramebuffer()
    if (!tex || !fbo) {
      if (tex) gl.deleteTexture(tex)
      if (fbo) gl.deleteFramebuffer(fbo)
      cleanup()
      return null
    }
    textures.push(tex)
    fbos.push(fbo)

    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

    if (useFloat) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, WATER_W, WATER_H, 0, gl.RGBA, gl.HALF_FLOAT, null)
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, WATER_W, WATER_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, initialRgba8)
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      cleanup()
      return null
    }
  }

  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  return {
    textures: [textures[0], textures[1]],
    fbos: [fbos[0], fbos[1]],
    encoded: !useFloat,
  }
}

function createWebGLRenderer(canvas: HTMLCanvasElement): ArcRenderer | null {
  if (!canUseHardwareWebGL2()) return null
  const gl = canvas.getContext('webgl2', CONTEXT_OPTIONS)
  if (!gl) return null

  const program = createLinkedProgram(gl, VERTEX_SOURCE, fragment)
  const waterProgram = createLinkedProgram(gl, WATER_VERTEX_SOURCE, waterFragment)
  if (!program || !waterProgram) {
    if (program) gl.deleteProgram(program)
    if (waterProgram) gl.deleteProgram(waterProgram)
    return null
  }

  const floatExt = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
  const waterTarget = (floatExt ? createWaterTarget(gl, true) : null) ?? createWaterTarget(gl, false)
  if (!waterTarget) {
    gl.deleteProgram(program)
    gl.deleteProgram(waterProgram)
    return null
  }

  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.useProgram(program)

  const uResolution = gl.getUniformLocation(program, 'uResolution')
  const uTime = gl.getUniformLocation(program, 'uTime')
  const uLightX = gl.getUniformLocation(program, 'uLightX')
  const uPointer = gl.getUniformLocation(program, 'uPointer')
  const uArcHover = gl.getUniformLocation(program, 'uArcHover')
  const uPulse = gl.getUniformLocation(program, 'uPulse')
  const uReveal = gl.getUniformLocation(program, 'uReveal')
  const uSubpage = gl.getUniformLocation(program, 'uSubpage')
  const uTitleRect = gl.getUniformLocation(program, 'uTitleRect')
  const uTitleInkRange = gl.getUniformLocation(program, 'uTitleInkRange')
  const uTitleTex = gl.getUniformLocation(program, 'uTitleTex')
  const uWaterTex = gl.getUniformLocation(program, 'uWaterTex')
  const uArcTex = gl.getUniformLocation(program, 'uArcTex')
  const uSmokeTex = gl.getUniformLocation(program, 'uSmokeTex')
  const uArcMap = gl.getUniformLocation(program, 'uArcMap')
  const uWaterEncoded = gl.getUniformLocation(program, 'uWaterEncoded')

  const uWaterPrev = gl.getUniformLocation(waterProgram, 'uPrev')
  const uWaterTexel = gl.getUniformLocation(waterProgram, 'uTexel')
  const uStickFrom = gl.getUniformLocation(waterProgram, 'uStickFrom')
  const uStickTo = gl.getUniformLocation(waterProgram, 'uStickTo')
  const uStickPower = gl.getUniformLocation(waterProgram, 'uStickPower')
  const uWaterDamping = gl.getUniformLocation(waterProgram, 'uDamping')
  const uWaterSimEncoded = gl.getUniformLocation(waterProgram, 'uEncoded')

  let lastTitleData: ImageData | null = null
  let currentInkRange: [number, number] = [0.02, 0.98]
  let pingIdx = 0

  const titleTexture = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, titleTexture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]))
  gl.uniform1i(uTitleTex, 0)
  gl.uniform1i(uWaterTex, 1)

  // The mip levels also supply the diffuse glow and the blurred wet-floor reflection.
  const arcTexture = gl.createTexture()
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(gl.TEXTURE_2D, arcTexture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, getArcTexture())
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.uniform1i(uArcTex, 2)

  let smokeTexture: WebGLTexture | null = null
  const setTitle = (text: string) => {
    const entry = createTitleTextureCached(text)
    currentInkRange = entry.inkRange
    if (entry.data === lastTitleData) return
    lastTitleData = entry.data
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, titleTexture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, entry.data)
  }

  const clearWater = () => {
    gl.viewport(0, 0, WATER_W, WATER_H)
    if (waterTarget.encoded) {
      gl.clearColor(128 / 255, 128 / 255, 0, 1)
    } else {
      gl.clearColor(0, 0, 0, 1)
    }
    for (let i = 0; i < 2; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, waterTarget.fbos[i])
      gl.clear(gl.COLOR_BUFFER_BIT)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    pingIdx = 0
  }

  const stepWater = (stick: WaterStickInput | null, steps = 1) => {
    const passCount = Math.max(1, Math.round(steps))
    const encodedFlag = waterTarget.encoded ? 1 : 0

    gl.useProgram(waterProgram)
    gl.bindVertexArray(vao)
    gl.viewport(0, 0, WATER_W, WATER_H)
    gl.uniform1i(uWaterPrev, 1)
    gl.uniform2f(uWaterTexel, 1 / WATER_W, 1 / WATER_H)
    gl.uniform1f(uWaterDamping, WATER_DAMPING)
    gl.uniform1f(uWaterSimEncoded, encodedFlag)

    for (let s = 0; s < passCount; s++) {
      const pongIdx = 1 - pingIdx
      if (s === 0 && stick && stick.power > 0.001) {
        gl.uniform2f(uStickFrom, stick.fromX, stick.fromY)
        gl.uniform2f(uStickTo, stick.toX, stick.toY)
        gl.uniform1f(uStickPower, stick.power)
      } else {
        gl.uniform1f(uStickPower, 0)
      }

      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, waterTarget.textures[pingIdx])
      gl.bindFramebuffer(gl.FRAMEBUFFER, waterTarget.fbos[pongIdx])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      pingIdx = pongIdx
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
  }

  const resize = () => {
    const [w, h] = getCanvasSize(canvas)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl.viewport(0, 0, canvas.width, canvas.height)
  }

  resize()
  clearWater()

  return {
    resize,
    setTitle,
    stepWater,
    clearWater,
    draw(time, pointerX, pointerY, arcHover, pulse, reveal, subpage) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(program)
      gl.bindVertexArray(vao)

      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, titleTexture)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, waterTarget.textures[pingIdx])

      if (subpage && !smokeTexture) {
        smokeTexture = gl.createTexture()
        gl.activeTexture(gl.TEXTURE3)
        gl.bindTexture(gl.TEXTURE_2D, smokeTexture)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, getSmokeTexture())
        gl.uniform1i(uSmokeTex, 3)
      }

      const [tx, ty, tw, th] = computeTitleRect(canvas, subpage)
      const map = arcMap(canvas.width / canvas.height, time, pointerX, pointerY, arcHover)
      const { warm, cool, crest } = lightPositions(time, pointerX, arcHover, subpage)
      gl.uniform3f(uLightX, warm, cool, crest)
      gl.uniform3f(uArcMap, map.span, map.scaleY, map.shear)
      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.uniform1f(uTime, time)
      gl.uniform2f(uPointer, pointerX, pointerY)
      gl.uniform1f(uArcHover, arcHover)
      gl.uniform1f(uPulse, pulse)
      gl.uniform1f(uReveal, reveal)
      gl.uniform1f(uSubpage, subpage ? 1 : 0)
      gl.uniform4f(uTitleRect, tx, ty, tw, th)
      gl.uniform2f(uTitleInkRange, currentInkRange[0], currentInkRange[1])
      gl.uniform1i(uWaterTex, 1)
      gl.uniform1f(uWaterEncoded, waterTarget.encoded ? 1 : 0)

      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}

function createCanvas2DRenderer(canvas: HTMLCanvasElement): ArcRenderer {
  const ctx = canvas.getContext('2d')
  let titleText = ''

  // 96 x 48 CPU 2D damped wave solver for Canvas2D fallback
  const cellCount = CPU_WATER_W * CPU_WATER_H
  let waterH = new Float32Array(cellCount)
  const waterV = new Float32Array(cellCount)
  let waterNext = new Float32Array(cellCount)
  let waterHasEnergy = false

  const causticCanvas = document.createElement('canvas')
  causticCanvas.width = CPU_WATER_W
  causticCanvas.height = CPU_WATER_H
  const causticCtx = causticCanvas.getContext('2d')
  const causticImage = causticCtx ? causticCtx.createImageData(CPU_WATER_W, CPU_WATER_H) : null

  const clearWater = () => {
    waterH.fill(0)
    waterV.fill(0)
    waterNext.fill(0)
    waterHasEnergy = false
  }

  const stepWater = (stick: WaterStickInput | null, steps = 1) => {
    const passCount = Math.max(1, Math.round(steps))
    const hasStick = Boolean(stick && stick.power > 0.001)
    if (!waterHasEnergy && !hasStick) return

    for (let s = 0; s < passCount; s++) {
      let maxMag = 0
      const applyStick = s === 0 && stick && stick.power > 0.001
      const abX = applyStick ? stick.toX - stick.fromX : 0
      const abY = applyStick ? stick.toY - stick.fromY : 0
      const ab2 = Math.max(abX * abX + abY * abY, 1e-6)
      const invR2 = 1 / (0.038 * 0.038)

      for (let y = 0; y < CPU_WATER_H; y++) {
        const uvY = (y + 0.5) / CPU_WATER_H
        const yEdge = smoothstep(0, 0.06, uvY) * smoothstep(1, 0.94, uvY)
        const yUp = Math.max(0, y - 1) * CPU_WATER_W
        const yMid = y * CPU_WATER_W
        const yDown = Math.min(CPU_WATER_H - 1, y + 1) * CPU_WATER_W

        for (let x = 0; x < CPU_WATER_W; x++) {
          const idx = yMid + x
          const uvX = (x + 0.5) / CPU_WATER_W
          const xEdge = smoothstep(0, 0.06, uvX) * smoothstep(1, 0.94, uvX)
          const edgeFade = xEdge * yEdge

          const h = waterH[idx]
          const hL = waterH[yMid + Math.max(0, x - 1)]
          const hR = waterH[yMid + Math.min(CPU_WATER_W - 1, x + 1)]
          const hU = waterH[yUp + x]
          const hD = waterH[yDown + x]

          const lap = hL + hR + hU + hD - 4 * h
          let v = (waterV[idx] + lap * 0.22) * WATER_DAMPING
          v *= 0.84 + 0.16 * edgeFade
          let nh = Math.max(-1, Math.min(1, h + v))

          if (applyStick && stick) {
            const t = Math.max(0, Math.min(1, ((uvX - stick.fromX) * abX + (uvY - stick.fromY) * abY) / ab2))
            const dx = (uvX - (stick.fromX + abX * t)) * 1.85
            const dy = uvY - (stick.fromY + abY * t)
            const d2 = dx * dx + dy * dy
            if (d2 < 0.04) {
              const push = Math.exp(-d2 * invR2) * stick.power
              v -= push * 0.55
              nh = Math.max(-1, Math.min(1, nh - push * 0.14))
            }
          }

          waterV[idx] = v
          waterNext[idx] = nh
          const mag = Math.abs(nh) + Math.abs(v)
          if (mag > maxMag) maxMag = mag
        }
      }

      const swap = waterH
      waterH = waterNext
      waterNext = swap
      waterHasEnergy = maxMag > 0.0008
    }
  }

  const resize = () => {
    const [w, h] = getCanvasSize(canvas)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
  }

  resize()

  const light = getArcTexture()
  const reflection = document.createElement('canvas')
  reflection.width = light.width / 16
  reflection.height = light.height / 16
  const reflectionCtx = reflection.getContext('2d')
  if (reflectionCtx) {
    reflectionCtx.imageSmoothingQuality = 'high'
    reflectionCtx.drawImage(light, 0, 0, reflection.width, reflection.height)
  }

  const buildCometGradient = (
    c: CanvasRenderingContext2D,
    w: number,
    comet1X: number,
    comet2X: number,
    crestX: number,
    pulse: number,
  ): CanvasGradient => {
    const grad = c.createLinearGradient(0, 0, w, 0)
    const surgeX = -1.2 + 2.4 * (1 - Math.min(1, Math.max(0, pulse)))
    const samples = 24
    for (let s = 0; s <= samples; s++) {
      const stop = s / samples
      const px = stop * 2 - 1
      const d1 = px - comet1X
      const c1 = Math.exp(-(d1 * d1) * 4.2)
      const d2 = px - comet2X
      const c2 = Math.exp(-(d2 * d2) * 3.8)
      const dc = px - crestX
      const cg = Math.exp(-(dc * dc) * 3.4)
      const ds = (px - surgeX) * 3.2
      const sw = pulse > 0.01 ? Math.exp(-(ds * ds)) * pulse : 0

      const hot = Math.min(1, c1 * 0.95 + cg * 0.35 + sw * 0.95)
      const silver = Math.min(1, c2 * 0.72 + c1 * 0.35 + cg * 0.3)
      const r = Math.round(157 + 98 * hot + 88 * silver * (1 - hot))
      const g = Math.round(192 + 58 * hot + 56 * silver * (1 - hot))
      const b = Math.round(255 - 15 * hot * 0.4)
      const edge = 1 - smoothstep(0.72, 1.02, Math.abs(px))
      const a = edge * Math.min(1, 0.58 + c1 * 0.42 + c2 * 0.35 + cg * 0.25 + sw * 0.55)
      grad.addColorStop(stop, `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`)
    }
    return grad
  }

  const drawFlares = (
    c: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    crestX: number,
    time: number,
    pulse: number,
  ) => {
    for (const side of [-1, 1]) {
      c.save()
      c.translate(side === -1 ? 0 : w, horizonY)
      c.scale(-side * w, h)
      const source = side === -1 ? 0.105 : 0.08
      const energy = 0.86 + 0.06 * Math.sin(time * 1.45 + side)
        + 0.14 * Math.exp(-4 * (crestX - side * 0.86) ** 2) + 0.35 * pulse

      const bloom = (x: number, rx: number, ry: number, color: string, gain: number) => {
        c.save()
        c.translate(x, 0)
        c.scale(rx, ry)
        const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1)
        grad.addColorStop(0, color)
        grad.addColorStop(1, 'transparent')
        c.globalAlpha = Math.min(1, gain * energy)
        c.fillStyle = grad
        c.fillRect(-1, -1, 2, 2)
        c.restore()
      }
      bloom(0.035, 0.165, 0.19, '#9dacfd', 0.75)
      bloom(0.029, 0.13, 0.029, '#e3f4ff', 1.1)
      bloom(source, 0.04, 0.064, '#ffeae4', 0.62)
      bloom(source, 0.15, 0.005, '#fff3e8', 0.97)

      const streak = c.createLinearGradient(0, 0, 0, 0.25)
      streak.addColorStop(0, side === -1 ? '#ffe2cc' : '#cedfff')
      streak.addColorStop(1, 'transparent')
      c.fillStyle = streak
      for (const offset of [0, -0.013, 0.009]) {
        c.globalAlpha = Math.min(1, (offset ? 0.22 : 0.58) * energy)
        c.fillRect(source + offset, 0, offset ? 0.0016 : 0.003, 0.25)
      }
      c.restore()
    }
  }

  // Trace the same two moving ridges as the shader. Layer strokes of different
  // widths to give the trail a soft edge without blurring a full frame.
  function drawArcThreads(
    c: CanvasRenderingContext2D,
    map: ReturnType<typeof arcMap>,
    lights: ReturnType<typeof lightPositions>,
    time: number,
    pointerX: number,
    pointerY: number,
    hover: number,
  ) {
    const { width: w, height: h } = c.canvas
    const horizon = HORIZON * h
    const scale = h / map.scaleY
    const width = Math.max(1, scale * 0.0025)
    const inner = new Path2D()
    const outer = new Path2D()
    for (let s = 0; s <= 128; s++) {
      const x = s / 128
      const focus = hover * Math.exp(-(((x - pointerX) * 6.5) ** 2))
      const offset = (x - 0.5) * map.span + 0.01
      const q = offset - (0.5 - 2.65 * offset * offset) * map.shear / map.scaleY
      const ridge = 0.50 - 2.65 * q * q
      const lift = focus * (0.038 + 0.074 * (0.5 - pointerY))
      const a = ridge + 0.018 * Math.sin(q * 16 - time * 1.65) - 0.029 * focus
      const b = ridge + 0.041 + 0.013 * Math.sin(q * 19 + time * 1.12)
      inner.lineTo(x * w, horizon - a * scale * (1 + lift))
      outer.lineTo(x * w, horizon - b * scale * (1 + lift))
    }

    c.save()
    c.beginPath()
    c.rect(0, 0, w, horizon)
    c.clip()
    const stroke = (path: Path2D, color: CanvasGradient, size: number, gain: number) => {
      c.strokeStyle = color
      c.lineWidth = width * size
      c.globalAlpha = gain
      c.stroke(path)
    }
    const highlight = (x: number, gain: number, tail: number) => {
      const trail = c.createLinearGradient((x - tail) * w, 0, (x + 0.06) * w, 0)
      const peak = tail / (tail + 0.06)
      trail.addColorStop(0, 'transparent')
      trail.addColorStop(peak * 0.65, '#92bcff88')
      trail.addColorStop(peak, '#fff1e4')
      trail.addColorStop(1, 'transparent')
      stroke(inner, trail, 7, gain * 0.09)
      stroke(inner, trail, 2, gain * 0.27)
      stroke(inner, trail, 1, gain)
      const hot = c.createLinearGradient((x - 0.042) * w, 0, (x + 0.042) * w, 0)
      hot.addColorStop(0, 'transparent')
      hot.addColorStop(0.5, '#fff4ea')
      hot.addColorStop(1, 'transparent')
      stroke(inner, hot, 10, gain * 0.16)
      stroke(inner, hot, 4, gain * 0.68)
    }
    const coolX = (lights.cool + 1) * 0.5
    const cool = c.createLinearGradient((coolX - 0.25) * w, 0, (coolX + 0.25) * w, 0)
    cool.addColorStop(0, '#aecfff18')
    cool.addColorStop(0.5, '#d0e2ff88')
    cool.addColorStop(1, '#aecfff18')
    stroke(outer, cool, 1, 1)
    highlight((lights.warm + 1) * 0.5, 1, 0.28)
    if (hover > 0.001) highlight(pointerX, hover, 0.12)
    c.restore()
  }

  const titleLayer = document.createElement('canvas').getContext('2d')
  const drawGlassTitle = (
    target: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    lights: ReturnType<typeof lightPositions>,
    reveal: number,
    pulse: number,
    subpage: boolean,
    pointerX: number,
    pointerY: number,
    hover: number,
  ) => {
    if (!titleText.trim() || reveal <= 0.001) return

    const [tx, ty, tw, th] = computeTitleRect(canvas, subpage)
    const boxX = tx * w
    const boxY = ty * h
    const boxW = tw * w
    const boxH = th * h

    // Only the moving reveal needs a separate strip for the name and reflection.
    const c = !subpage && reveal < 1 && titleLayer ? titleLayer : target
    const top = Math.floor(boxY)
    if (c !== target) {
      const height = Math.ceil(2 * (horizonY - top))
      if (c.canvas.width !== w) c.canvas.width = w
      if (c.canvas.height !== height) c.canvas.height = height
      c.clearRect(0, 0, w, height)
      c.save()
      c.translate(0, -top)
    }

    const maxSize = Math.max(24, Math.round(boxH * (TITLE_MAX_FONT_PX / TITLE_TEX_H)))
    const fontSize = fitTitleFontSize(c, titleText, boxW * 0.86, maxSize)
    c.font = `700 ${fontSize}px "Inter Tight", Geist, sans-serif`
    const centerX = boxX + boxW * 0.5
    const baselineY = boxY + boxH * 0.69
    const measuredW = c.measureText(titleText).width
    const inkPad = Math.max(8, fontSize * 0.08)
    const inkLeft = Math.max(boxX, centerX - measuredW * 0.5 - inkPad)
    const inkWidth = Math.min(boxW, measuredW + inkPad * 2)
    const revealW = c === target ? inkWidth * reveal : inkWidth
    const crestScreenX = (lights.crest * 0.5 + 0.5) * w
    const titleY = boxY + boxH * 0.54

    const sheen = (x: number, y: number, span: number, gain: number) => {
      if (gain <= 0.001 || x + span < inkLeft || x - span > inkLeft + revealW) return
      const slant = span * (subpage ? 1 / 3.5 : 0.35)
      const grad = c.createLinearGradient(x - span, y - slant, x + span, y + slant)
      grad.addColorStop(0, 'transparent')
      grad.addColorStop(0.35, '#b8d9ff66')
      grad.addColorStop(0.5, '#fff5e7')
      grad.addColorStop(0.65, '#c0d7ff66')
      grad.addColorStop(1, 'transparent')
      c.globalAlpha = gain
      c.fillStyle = grad
      c.fillText(titleText, centerX, baselineY)
      c.globalAlpha = 1
    }
    const lightGlass = (strength: number) => {
      if (subpage) {
        sheen(pointerX * w, pointerY * h, h * 0.35, hover * Math.exp(-((pointerY - 0.55) ** 2) * 5))
        return
      }
      const proximity = Math.exp(-(((pointerY * h - titleY) / boxW * 8) ** 2))
      sheen((lights.warm + 1) * w * 0.5, titleY, boxW * 0.12, strength * (0.73 - hover * 0.42))
      sheen(pointerX * w, pointerY * h, boxW * 0.18, strength * hover * proximity)
    }

    // Soft double-pass translucent mirrored floor reflection below H (Home only, zero per-frame blur filter)
    if (!subpage) {
      c.save()
      c.beginPath()
      c.rect(inkLeft, horizonY, revealW, h - horizonY)
      c.clip()

      c.translate(0, horizonY * (1 + 1 / 1.18))
      c.scale(1, -1 / 1.18)
      c.font = `700 ${fontSize}px "Inter Tight", Geist, sans-serif`
      c.textAlign = 'center'
      c.textBaseline = 'alphabetic'
      const reflGrad = c.createLinearGradient(0, boxY, 0, boxY + boxH)
      reflGrad.addColorStop(0, 'rgba(150, 188, 248, 0.03)')
      reflGrad.addColorStop(0.65, 'rgba(195, 222, 255, 0.16)')
      reflGrad.addColorStop(1, 'rgba(232, 244, 255, 0.24)')
      c.lineJoin = 'round'
      c.lineWidth = Math.max(4, fontSize * 0.06)
      c.strokeStyle = 'rgba(157, 192, 255, 0.10)'
      c.strokeText(titleText, centerX, baselineY)
      c.fillStyle = reflGrad
      c.fillText(titleText, centerX, baselineY)
      lightGlass(0.12)
      c.restore()
    }

    // Crisp 3D crystal-styled title (Home above H, Subpage full banner)
    c.save()
    c.beginPath()
    c.rect(inkLeft, 0, revealW, subpage ? h : horizonY)
    c.clip()

    c.font = `700 ${fontSize}px "Inter Tight", Geist, sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'alphabetic'

    const bodyGrad = c.createLinearGradient(crestScreenX - boxW * 0.45, boxY, crestScreenX + boxW * 0.45, boxY + boxH)
    bodyGrad.addColorStop(0, 'rgba(182, 206, 242, 0.30)')
    bodyGrad.addColorStop(0.45, `rgba(242, 248, 255, ${(0.56 + 0.16 * pulse).toFixed(3)})`)
    bodyGrad.addColorStop(1, 'rgba(165, 195, 240, 0.28)')

    c.shadowColor = 'rgba(180, 214, 255, 0.26)'
    c.shadowBlur = Math.max(6, boxH * 0.06)
    c.fillStyle = bodyGrad
    c.fillText(titleText, centerX, baselineY)

    c.shadowBlur = 0
    lightGlass(1)
    c.lineWidth = Math.max(1.2, fontSize * 0.014)
    c.strokeStyle = 'rgba(244, 249, 255, 0.88)'
    c.strokeText(titleText, centerX, baselineY)
    c.restore()

    if (c !== target) {
      // Match the feathered leading edge in arc.frag across both surfaces.
      const right = inkLeft + (1.36 * reveal - 0.18) * inkWidth
      const edge = c.createLinearGradient(right - 0.14 * inkWidth, 0, right, 0)
      edge.addColorStop(0, '#fff')
      edge.addColorStop(1, 'transparent')
      c.globalCompositeOperation = 'destination-in'
      c.fillStyle = edge
      c.fillRect(0, top, w, c.canvas.height)
      c.restore()
      target.drawImage(c.canvas, 0, top)
    }
  }

  let smokePattern: CanvasPattern | null = null

  function drawSmoke(
    c: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    pointerX: number,
    pointerY: number,
    hover: number,
  ) {
    const smoke = getSmokeTexture()
    smokePattern ??= c.createPattern(smoke, 'repeat')
    if (!smokePattern) return

    c.save()
    c.clearRect(0, 0, w, h)
    c.globalCompositeOperation = 'lighter'
    c.fillStyle = smokePattern
    for (const direction of [-1, 1]) {
      const scale = direction > 0 ? 1.41 : 1.82
      const width = h * scale * 1.12
      const height = h * scale
      const drift = time * direction * h * 0.072
      const lift = time * h * 0.09
      const shift = (pointerX - 0.5) * hover * h
      const transform = new DOMMatrix()
      transform.translateSelf(w * 0.5 - drift + shift * direction * 0.53, -lift - h * hover * 0.052)
      transform.rotateSelf(direction > 0 ? 11 : -16)
      transform.skewXSelf(direction * 12 * Math.sin(time * 0.35))
      transform.scaleSelf(width / smoke.width, height / smoke.height)
      smokePattern.setTransform(transform)
      c.globalAlpha = direction > 0 ? 0.43 : 0.33
      c.fillRect(0, 0, w, h)
    }

    c.globalAlpha = 1
    c.globalCompositeOperation = 'destination-in'
    const fade = c.createLinearGradient(0, 0, 0, h)
    fade.addColorStop(0.12, 'transparent')
    fade.addColorStop(0.67, '#fff')
    fade.addColorStop(0.74, '#fff')
    fade.addColorStop(0.83, 'transparent')
    c.fillStyle = fade
    c.fillRect(0, 0, w, h)

    const sides = c.createLinearGradient(0, 0, w, 0)
    sides.addColorStop(0, 'transparent')
    sides.addColorStop(0.27, '#fff')
    sides.addColorStop(0.5, '#ffffff40')
    sides.addColorStop(0.73, '#fff')
    sides.addColorStop(1, 'transparent')
    c.fillStyle = sides
    c.fillRect(0, 0, w, h)

    c.globalCompositeOperation = 'destination-over'
    c.fillStyle = '#020305'
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'lighter'
    const x = pointerX * w
    const y = pointerY * h
    const glow = c.createRadialGradient(x, y, 0, x, y, h * 0.56)
    glow.addColorStop(0, '#b6d2ff')
    glow.addColorStop(1, 'transparent')
    c.globalAlpha = hover * 0.30
    c.fillStyle = glow
    c.fillRect(0, 0, w, h)
    c.restore()
  }

  const drawWaterCaustics = (
    c: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    crestX: number,
  ) => {
    if (!waterHasEnergy || !causticCtx || !causticImage) return
    const data = causticImage.data
    for (let y = 0; y < CPU_WATER_H; y++) {
      const floorDepth = (y + 0.5) / CPU_WATER_H
      const yUp = Math.max(0, y - 1) * CPU_WATER_W
      const yMid = y * CPU_WATER_W
      const yDown = Math.min(CPU_WATER_H - 1, y + 1) * CPU_WATER_W
      const depthFade = Math.exp(-floorDepth * 2.2)

      for (let x = 0; x < CPU_WATER_W; x++) {
        const px = ((x + 0.5) / CPU_WATER_W) * 2 - 1
        const dWx = waterH[yMid + Math.min(CPU_WATER_W - 1, x + 1)] - waterH[yMid + Math.max(0, x - 1)]
        const dWy = waterH[yDown + x] - waterH[yUp + x]
        const slope = Math.max(0, dWy * 2.4 + dWx * crestX * 1.5)
        const crestLight = 0.45 + 0.55 * Math.exp(-Math.pow(px - crestX * 0.6, 2) * 1.8) * depthFade
        const spec = Math.min(1, Math.pow(Math.max(slope, 0), 1.25) * crestLight * 0.95)
        const p = (yMid + x) * 4
        data[p] = 199
        data[p + 1] = 227
        data[p + 2] = 255
        data[p + 3] = Math.round(spec * 210)
      }
    }
    causticCtx.putImageData(causticImage, 0, 0)
    c.drawImage(causticCanvas, 0, horizonY, w, h - horizonY)
  }

  return {
    resize,
    setTitle(text) {
      titleText = text
    },
    stepWater,
    clearWater,
    draw(time, pointerX, pointerY, arcHover, pulse, reveal, subpage) {
      if (!ctx) return
      const w = canvas.width
      const h = canvas.height
      if (w === 0 || h === 0) return

      const horizonY = h * HORIZON
      const aspect = w / h
      const lights = lightPositions(time, pointerX, arcHover, subpage)
      const { warm: comet1X, cool: comet2X, crest: crestX } = lights

      if (subpage) {
        drawSmoke(ctx, w, h, time, pointerX, pointerY, arcHover)
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'

        const glow = ctx.createLinearGradient(0, 0, 0, h)
        glow.addColorStop(0.2, 'transparent')
        glow.addColorStop(0.79, '#567bc844')
        glow.addColorStop(0.93, 'transparent')
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, w, h)
        const arcGradient = buildCometGradient(ctx, w, comet1X, comet2X, crestX, pulse)
        const steps = 96
        for (let i = 0; i < 3; i++) {
          ctx.beginPath()
          for (let s = 0; s <= steps; s++) {
            const px = (s / steps) * 2 - 1
            const edgeFlat = smoothstep(0.65, 1.0, Math.abs(px))
            const base = 0.84 - 0.065 * Math.cos(px * 1.45)
            const horizon = base + (0.86 - base) * edgeFlat
            const focus = Math.exp(-(((s / steps - pointerX) * aspect * 3.6) ** 2)) * arcHover
            const lift = focus * (0.009 + 0.052 * Math.max(0, horizon - pointerY))
            const spread = 0.012 + Math.sin(px * 5.6 - time * 1.2) * 0.005 + focus * 0.026
            const x = s / steps * w
            const y = (horizon - lift + (i - 1) * spread) * h
            if (s === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }

          ctx.strokeStyle = arcGradient
          ctx.shadowColor = '#96bcff'
          ctx.shadowBlur = h * 0.038
          ctx.globalAlpha = i === 1 ? 1 : 0.48
          ctx.lineWidth = Math.max(1, h * (i === 1 ? 0.013 : 0.006))
          ctx.stroke()
        }

        if (arcHover > 0.001) {
          ctx.shadowBlur = 0
          ctx.globalAlpha = arcHover
          ctx.translate(pointerX * w, h * 0.78)
          ctx.scale(h * 0.48, h * 0.095)
          const flare = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
          flare.addColorStop(0, '#ffecd6cf')
          flare.addColorStop(1, 'transparent')
          ctx.fillStyle = flare
          ctx.fillRect(-1, -1, 2, 2)
        }
        ctx.restore()
        drawGlassTitle(ctx, w, h, horizonY, lights, reveal, pulse, true, pointerX, pointerY, arcHover)
        return
      }

      // Obsidian sky above horizon
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#010204'
      ctx.fillRect(0, 0, w, horizonY + 1)

      // Deep glossy dark-slate floor below horizon
      const floorGrad = ctx.createLinearGradient(0, horizonY, 0, h)
      floorGrad.addColorStop(0, '#070b15')
      floorGrad.addColorStop(1, '#020306')
      ctx.fillStyle = floorGrad
      ctx.fillRect(0, horizonY, w, h - horizonY)

      ctx.save()
      ctx.globalCompositeOperation = 'lighter'

      const map = arcMap(aspect, time, pointerX, pointerY, arcHover)
      const width = w / map.span
      const height = h / map.scaleY

      const wash = ctx.createLinearGradient(0, horizonY - height * 0.5, 0, horizonY + height * 0.20)
      wash.addColorStop(0, '#000000')
      wash.addColorStop(0.4, '#151a25')
      wash.addColorStop(0.68, '#424e70')
      wash.addColorStop(0.8, '#1f2637')
      wash.addColorStop(1, '#000000')
      ctx.fillStyle = wash
      ctx.fillRect(0, 0, w, h)

      // Anchor the shear at the horizon. Use the small, prefiltered copy below it.
      const shear = -(width / h) * map.shear
      ctx.save()
      ctx.setTransform(1, 0, shear, 1, w / 2, horizonY)
      ctx.drawImage(light, -width / 2, -height, width, height)
      ctx.setTransform(1, 0, shear, -1 / 1.15, w / 2, horizonY)
      ctx.globalAlpha = 0.115
      ctx.drawImage(reflection, -width / 2, -height, width, height)
      ctx.restore()
      drawArcThreads(ctx, map, lights, time, pointerX, pointerY, arcHover)

      // Follow the moving crest with a warm glow.
      const shineX = w * (0.5 + crestX * 0.5)
      const shineY = horizonY - height * 0.42
      const shine = ctx.createRadialGradient(shineX, shineY, 0, shineX, shineY, Math.min(w * 0.32, h * 0.42))
      shine.addColorStop(0, `rgba(255, 230, 220, ${0.1 + pulse * 0.16 + arcHover * 0.04})`)
      shine.addColorStop(1, 'transparent')
      ctx.fillStyle = shine
      ctx.fillRect(0, 0, w, horizonY)

      // Left & right anamorphic horizon flares
      drawFlares(ctx, w, h, horizonY, crestX, time, pulse)

      // CPU 2D wave caustic highlights across dark water floor
      drawWaterCaustics(ctx, w, h, horizonY, crestX)

      ctx.restore()

      // Glass-styled title + flipped floor reflection (drawn outside 'lighter' blend)
      drawGlassTitle(ctx, w, h, horizonY, lights, reveal, pulse, false, pointerX, pointerY, arcHover)
    },
  }
}

export function createArcRenderer(canvas: HTMLCanvasElement): ArcRenderer {
  return createWebGLRenderer(canvas) ?? createCanvas2DRenderer(canvas)
}
