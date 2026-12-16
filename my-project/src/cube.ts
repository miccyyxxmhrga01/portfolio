import fragment from './glass.frag?raw'

// Quarter-second poses for a ten-second loop. The cube turns, rocks back,
// briefly faces the camera and then tips to reveal its upper face.
// [pitch, yaw, roll in degrees, horizontal and vertical drift]
const poses = [
  [  0,  40,   2,   8, -3], [  4,  28,  -5,   8, -8],
  [  9,  21,  -8,   9,-13], [ 11,   9,   4,  10,-16],
  [  6,  -4,  14,  10,-14], [  1, -18,  22,   7,-10],
  [  0, -49,   8,   3, -2], [ -3, -77,  -7,  -5,  4],
  [-12, -91,  -5,  -7,  6], [ -6, -97,   6,  -3,  7],
  [  2, -97,  18,   0,  6], [  6,-116,  22,   3,  4],
  [  9,-149,  15,   8,  1], [  7,-163,   5,  11, -7],
  [  3,-171,  -3,  13,-11], [  0,-173,  -7,  14,-13],
  [  3,-171,  -3,  14,-13], [  8,-157,   9,  10,-12],
  [ 10,-136,  14,   5,-10], [  8,-115,  20,   0, -8],
  [  6,-109,  21,  -5, -6], [  3,-117,  15,  -7, -5],
  [  1,-142,   8,  -5, -8], [  2,-163,  14,   1,-13],
  [  3,-176,  10,   7,-17], [  2,-180,  -1,   8,-18],
  [  2,-173, -10,   9,-19], [  5,-156, -17,   9,-17],
  [  8,-141, -21,   9,-10], [  3,-123, -15,  10, -6],
  [ -3,-125,   4,  12,  0], [-17,-147,  10,  15,  3],
  [-26,-152,   2,  15,  6], [-33,-141,  -6,  10,  9],
  [-35,-136,  -1,   4, 11], [-35,-134,   1,   2, 11],
  [-34,-135,   3,   1, 10], [-32,-139,   4,   3,  8],
  [-28,-147,  -1,   6,  6], [-17,-156, -12,   8,  3],
]

function poseAt(seconds: number) {
  const position = (seconds * 4) % poses.length
  const index = Math.floor(position)
  const t = position - index
  const key = (offset: number) => poses[(index + offset + poses.length) % poses.length]
  const [a,b,c,d] = [key(-1), key(0), key(1), key(2)]
  // Smooth tangents across the wrap. A cube is identical after a half-turn.
  return b.map((v, i) => {
    const relative = (value: number) => i === 1 ? value - 180 * Math.round((value-v)/180) : value
    const next = relative(c[i])
    const startSlope = (next - relative(a[i])) / 2
    const endSlope = (relative(d[i]) - v) / 2
    return v + (next-v)*t*t*(3-2*t) + t*(1-t)*(startSlope*(1-t) - endSlope*t)
  })
}

// Column-major rotation matrix, applied in yaw, pitch, roll order.
function rotation(pitch: number, yaw: number, roll: number) {
  const [x,y,z] = [pitch,yaw,roll].map(a => a * Math.PI / 180)
  const [sx,sy,sz] = [Math.sin(x),Math.sin(y),Math.sin(z)]
  const [cx,cy,cz] = [Math.cos(x),Math.cos(y),Math.cos(z)]
  return [
    cy*cz - sx*sy*sz, cy*sz + sx*sy*cz, -cx*sy,
    -cx*sz, cx*cz, sx,
    sy*cz + sx*cy*sz, sy*sz - sx*cy*cz, cx*cy,
  ]
}

// Render the words only when a slide changes. The same texture is sampled
// both outside the cube and through its faces, so the letters line up.
function typeset(words: string[]) {
  const surface = document.createElement('canvas')
  surface.width = surface.height = 1440
  const ctx = surface.getContext('2d')!
  ctx.scale(4, 4)
  ctx.font = '900 80px Poppins, sans-serif'
  ctx.fillStyle = '#fff'
  ctx.letterSpacing = '-3px'
  words.forEach((word, i) => {
    const metrics = ctx.measureText(word)
    const width = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight
    ctx.save()
    ctx.translate(181, [121, 205, 288][i])
    ctx.scale(Math.min(1, 295 / width), 1)
    ctx.fillText(word, metrics.actualBoundingBoxLeft - width / 2, 0)
    ctx.restore()
  })
  return surface
}

const vertex = `#version 300 es
out vec2 point;
void main() {
  vec2 v = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  point = v * vec2(180., -180.);
  gl_Position = vec4(v, 0., 1.);
}`

export function createCube(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true })
  if (!gl) return
  // Software implementations can still claim hardware-quality performance.
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  if (info && /SwiftShader|llvmpipe|softpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) return
  const program = gl.createProgram()!
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    for (const shader of gl.getAttachedShaders(program) ?? []) console.warn(gl.getShaderInfoLog(shader))
    gl.deleteProgram(program)
    return
  }

  gl.useProgram(program)
  const angles = gl.getUniformLocation(program, 'rotation')
  const center = gl.getUniformLocation(program, 'center')
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  return {
    setTitle(words: string[]) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, typeset(words))
    },
    resize() {
      const side = Math.min(1440, Math.round(canvas.clientWidth * Math.max(devicePixelRatio, 1.45)))
      if (canvas.width !== side) {
        canvas.width = canvas.height = side
        gl.viewport(0, 0, side, side)
      }
    },
    draw(time: number, tiltX: number, tiltY: number) {
      const [pitch, yaw, roll, x, y] = poseAt(time)
      gl.uniformMatrix3fv(angles, false, rotation(pitch + tiltY, yaw + tiltX, roll))
      gl.uniform2f(center, x, y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
