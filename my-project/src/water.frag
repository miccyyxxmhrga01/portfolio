#version 300 es
precision highp float;

uniform sampler2D uPrev;
uniform vec2 uTexel;
uniform vec2 uStickFrom;
uniform vec2 uStickTo;
uniform float uStickPower;
uniform float uDamping;
uniform float uEncoded;

in vec2 vUv;
out vec4 fragColor;

vec2 decode(vec2 rg) {
  if (uEncoded > 0.5) {
    return ((rg * 255.0 - 128.0) / 127.0) * vec2(0.35, 0.25);
  }
  return rg;
}

vec2 encode(vec2 hv) {
  if (uEncoded > 0.5) {
    vec2 scaled = clamp(hv / vec2(0.35, 0.25), -1.0, 1.0);
    return clamp(scaled * (127.0 / 255.0) + (128.0 / 255.0), 0.0, 1.0);
  }
  return hv;
}

void main() {
  vec2 uv = clamp(vUv, 0.0, 1.0);
  vec2 center = decode(texture(uPrev, uv).rg);
  float h = center.x;
  float v = center.y;

  float left = decode(texture(uPrev, uv - vec2(uTexel.x, 0.0)).rg).x;
  float right = decode(texture(uPrev, uv + vec2(uTexel.x, 0.0)).rg).x;
  float up = decode(texture(uPrev, uv - vec2(0.0, uTexel.y)).rg).x;
  float down = decode(texture(uPrev, uv + vec2(0.0, uTexel.y)).rg).x;

  float lap = left + right + up + down - 4.0 * h;
  float vel = (v + lap * 0.22) * uDamping;

  float edgeFade =
    smoothstep(0.0, 0.06, uv.x) *
    smoothstep(1.0, 0.94, uv.x) *
    smoothstep(0.0, 0.06, uv.y) *
    smoothstep(1.0, 0.94, uv.y);
  vel *= mix(0.84, 1.0, edgeFade);

  float nextH = clamp(h + vel, -1.0, 1.0);

  if (uStickPower > 0.001) {
    vec2 ab = uStickTo - uStickFrom;
    float ab2 = max(dot(ab, ab), 1e-6);
    float t = clamp(dot(uv - uStickFrom, ab) / ab2, 0.0, 1.0);
    vec2 delta = (uv - (uStickFrom + ab * t)) * vec2(1.85, 1.0);
    float d2 = dot(delta, delta);
    float r = 0.024;
    float push = exp(-d2 / (r * r)) * uStickPower;
    vel -= push * 0.42;
    nextH = clamp(nextH - push * 0.14, -1.0, 1.0);
  }

  fragColor = vec4(encode(vec2(nextH, vel)), 0.0, 1.0);
}
