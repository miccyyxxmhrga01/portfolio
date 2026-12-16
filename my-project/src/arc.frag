#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uLightX;
uniform vec2 uPointer;
uniform float uArcHover;
uniform float uPulse;
uniform float uReveal;
uniform float uSubpage;
uniform vec4 uTitleRect;
uniform vec2 uTitleInkRange;
uniform sampler2D uTitleTex;
uniform sampler2D uWaterTex;
uniform sampler2D uArcTex;
uniform sampler2D uSmokeTex;
uniform vec3 uArcMap;
uniform float uWaterEncoded;

out vec4 fragColor;

const float H = 0.565;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += amp * valueNoise(p);
    p = rot * p * 2.02 + vec2(13.7, 7.1);
    amp *= 0.5;
  }
  return v;
}

float sampleWaterH(vec2 wUV) {
  float raw = texture(uWaterTex, clamp(wUV, 0.0, 1.0)).r;
  return uWaterEncoded > 0.5 ? ((raw * 255.0 - 128.0) / 127.0) * 0.35 : raw;
}

float bell(float d) {
  return exp(-d * d);
}

// Two filaments follow the inner edge of the arch in texture space. The
// leading point has a short, bright core and a longer, tapered wake.
vec3 arcThreads(vec2 st, float x, float focus, float blur) {
  float q = st.x - 0.49;
  float ridge = 0.50 - 2.65 * q * q;
  float d = 1.0 - st.y - ridge;
  if (abs(d) > 0.24) return vec3(0.0);

  float dx = x - (uLightX.x * 0.5 + 0.5);
  float pointer = x - uPointer.x;
  float tail = smoothstep(-0.28, -0.012, dx) * (1.0 - smoothstep(0.0, 0.018, dx));
  float peak = bell(dx * 44.0);
  float catchLight = uArcHover * bell(pointer * 30.0);
  float drift = sin(q * 16.0 - uTime * 1.65);
  float inner = d - 0.018 * drift + 0.029 * focus;
  float outer = d - 0.041 - 0.013 * sin(q * 19.0 + uTime * 1.12);
  float width = max(0.0018, uArcMap.y / uResolution.y + abs(q) * 2.0 / uResolution.x);
  width += blur * 0.032;
  float blue = bell((x * 2.0 - 1.0 - uLightX.y) * 4.2);
  float energy = 0.085 + tail * 0.62 + peak * 0.76 + focus * 0.38;
  vec3 ice = vec3(0.56, 0.74, 1.0);
  vec3 pearl = vec3(1.0, 0.86, 0.77);
  vec3 tint = mix(ice, pearl, min(1.0, peak + catchLight));

  vec3 lines = tint * energy * (bell(inner / width) + 0.24 * bell(inner / (width * 4.0)));
  lines += ice * (0.06 + blue * 0.35 + focus * 0.50) * bell(outer / width);
  // Broaden and dim the highlights as they recede into the water.
  float hotspot = max(peak, catchLight);
  lines += pearl * hotspot * bell(inner / (width * 2.5)) * 1.45;
  lines += ice * (0.34 * tail + hotspot + focus * 0.28) * bell(inner / (0.016 + blur * 0.06)) * 0.56;
  lines += tint * (0.22 * peak + 0.36 * catchLight + 0.18 * focus) * bell(inner * 12.0);
  return lines * exp(-blur * 3.5);
}

// Sample the same curved light field for the sky, the glass and the water.
// Lean is proportional to height so the two flares stay fixed at the horizon.
vec3 evalArc(vec2 uv, float crestX, float surgeX, float comet1X, float comet2X, float blur) {
  float px = uv.x * 2.0 - 1.0;
  float height = H - uv.y;
  vec2 st = vec2(0.5 + (uv.x - 0.5) * uArcMap.x - height * uArcMap.z, 1.0 - height * uArcMap.y);
  float wave = sin(7.0 * px - uTime * 1.1);
  float focus = uArcHover * bell((uv.x - uPointer.x) * 6.5);
  float lift = focus * (0.038 + 0.074 * (0.5 - uPointer.y));
  st.y += (1.0 - st.y) * (0.012 * wave + lift);

  // Keep the fine moving light separate from the diffuse, slower halo.
  float lod = max(0.0, log2(float(textureSize(uArcTex, 0).x) * uArcMap.x / uResolution.x));
  vec3 light = textureLod(uArcTex, st, mix(lod, 4.5, blur)).rgb;
  vec3 halo = textureLod(uArcTex, st, 4.2 + blur * 0.5).rgb;
  vec3 detail = max(light - halo, vec3(0.0));
  float warm = bell((px - comet1X) * 5.2);
  float cool = bell((px - comet2X) * 6.0);
  float crest = bell((px - crestX) * 3.6);
  float surge = bell((px - surgeX) * 4.2) * uPulse;
  vec3 glint = vec3(1.0, 0.82, 0.72) * warm + vec3(0.65, 0.78, 1.0) * cool;
  light += detail * (glint * 0.44 + 0.11 * wave + surge * 1.2 + focus * 0.38);
  light += halo * (0.025 * crest + focus * 0.12 + surge * 0.32);

  // Compensate for the final highlight roll-off, retaining the peach and lilac midtones.
  return light / (1.0 - min(light, 1.0) * 0.25) + arcThreads(st, uv.x, focus, blur);
}

vec3 evalFlares(vec2 uv, float crestX, float blur) {
  float px = uv.x * 2.0 - 1.0;
  float side = sign(px);
  float x = abs(px);
  float dy = abs(uv.y - H) * uArcMap.y;
  float energy = 0.88 + 0.06 * sin(uTime * 1.45 + side) + 0.14 * bell((px - crestX) * 2.0) + 0.42 * uPulse;
  float source = side < 0.0 ? 0.79 : 0.84;
  float streak = exp(-dy * 215.0 / (1.0 + blur * 14.0)) * bell((x - source) * 6.5);
  float core = bell(dy * 42.0 / (1.0 + blur * 3.0)) * bell((x - 0.94) * 7.3);
  float spot = bell(dy * 18.0) * bell((x - source) * 19.0);
  float glow = bell(dy * 6.0) * bell((x - 0.93) * 5.7);
  return energy * (
    vec3(1.0, 0.94, 0.90) * (streak * 0.70 + spot * 0.50) +
    vec3(0.86, 0.92, 1.0) * core * 0.90 +
    vec3(0.62, 0.68, 0.96) * glow * 0.56
  );
}

// Light the vapor from the horizon. Drift two scales of the same seamless
// texture in different directions and let the lower layer bend the upper one.
float smokeDensity(vec2 p, vec2 delta, float hover) {
  vec2 curl = vec2(-delta.y, delta.x);
  p += hover * (curl * 0.95 - delta * 0.45 + vec2(0.0, 0.065));
  vec2 drift = vec2(0.041, 0.071) * uTime;
  float back = textureLod(uSmokeTex, p * vec2(0.48, 0.55) + drift * vec2(-0.56, 0.72), 0.0).b;
  p += vec2(0.13, -0.075) * (back - 0.32);
  p.x += 0.065 * sin(6.0 * p.y + uTime * 0.8 + p.x * 2.5);
  float front = textureLod(uSmokeTex, p * vec2(0.65, 0.71) + drift + vec2(0.56, 0.28), 0.0).b;
  return back * 0.5 + front * 0.72;
}

vec3 evalSubpageBackground(
  vec2 uv, float aspect, float crestX, float surgeX, float comet1X, float comet2X, bool lowDetail
) {
  float x = uv.x * 2.0 - 1.0;
  float edge = smoothstep(0.65, 1.0, abs(x));
  float fade = 1.0 - smoothstep(0.72, 1.02, abs(x));
  vec2 delta = (uv - uPointer) * vec2(aspect, 1.0);
  float hover = exp(-dot(delta, delta) * 6.5) * uArcHover;
  float focus = bell(delta.x * 3.6) * uArcHover;

  // A localized bend travels with the pointer without moving the ends.
  float horizon = mix(0.84 - 0.065 * cos(x * 1.45), 0.86, edge);
  horizon -= focus * (0.009 + 0.052 * max(0.0, horizon - uPointer.y)) * fade;
  float height = horizon - uv.y;
  float crest = bell((x - crestX) * 3.3);
  float surge = bell((x - surgeX) * 4.5) * uPulse;
  float warm = bell((x - comet1X) * 4.3);
  float cool = bell((x - comet2X) * 3.5);
  float energy = 0.8 + crest * 0.26 + warm * 0.30 + cool * 0.16 + surge + focus * 0.9;

  vec3 col = vec3(0.0078, 0.0118, 0.0196);
  float rise = smoothstep(-0.012, 0.06, height) * smoothstep(0.12, 0.67, uv.y);
  float bank = 0.42 + 0.59 * bell((abs(x) - 0.41) * 4.2);
  float titleWidth = uTitleRect.z * (uTitleInkRange.y - uTitleInkRange.x);
  float underTitle = (1.0 - smoothstep(0.6, 1.5, abs(x) / max(titleWidth, 0.01))) * bell((uv.y - 0.56) * 3.7);
  float density = 0.29;
  if (!lowDetail && rise > 0.0) {
    vec2 p = vec2(x * aspect * 0.5, -height);
    density = smokeDensity(p, delta, hover);
  }
  float mist = density * rise * (bank + hover * 1.06 + focus * 0.31) * (1.0 - underTitle * 0.56);
  col += vec3(0.61, 0.70, 0.98) * mist * 0.66;
  col += vec3(0.13, 0.21, 0.40) * (0.66 + 0.22 * crest) * rise * bell(x * 1.9) * 0.49;
  col += vec3(0.57, 0.71, 1.0) * (0.15 + 0.14 * mist) * exp(-abs(height) * 10.0) * energy;

  // A warm core and cooler, separated threads within the light.
  float width = max(0.005, 1.15 / uResolution.y);
  float shimmer = sin(x * 5.6 - uTime * 1.2);
  float spread = 0.012 + shimmer * 0.005 + focus * 0.026;
  float core = bell(height / width);
  float threads = bell((height - spread) / (width * 0.68)) * 0.26
    + bell((height + 0.009 + shimmer * 0.004) / (width * 0.75)) * 0.42;
  vec3 silver = vec3(0.68, 0.79, 1.0);
  vec3 ivory = vec3(1.0, 0.91, 0.81);
  vec3 tint = mix(silver, ivory, clamp(warm + focus, 0.0, 1.0));
  col += (tint * core * 1.16 + silver * threads + silver * bell(height / 0.024) * 0.41) * energy;
  col += ivory * (focus * 0.41 + warm * 0.14) * bell(height / 0.045);
  col += vec3(0.79, 0.87, 1.0) * bell(height / 0.085) * focus * 0.13;
  return mix(vec3(0.0078, 0.0118, 0.0196), col, fade);
}

// Evaluates the full live background (sky, living arc, flares, wet floor, pillars, caustics)
// at any UV so the refractive crystal title bends the real-time scene behind it.
vec3 evalBackground(
  vec2 sampleUV,
  float aspect,
  float crestX,
  float surgeX,
  float comet1X,
  float comet2X,
  vec2 waterDisp,
  float waterCaustic,
  bool lowDetail
) {
  if (uSubpage >= 0.5) {
    return evalSubpageBackground(sampleUV, aspect, crestX, surgeX, comet1X, comet2X, lowDetail);
  }

  float px = (sampleUV.x - 0.5) * 2.0;

  vec3 skyCol = vec3(0.0039, 0.0078, 0.0157);   // #010204
  vec3 floorTop = vec3(0.0275, 0.0431, 0.0824); // #070b15
  vec3 floorBot = vec3(0.0078, 0.0118, 0.0235); // #020306

  float floorDepth = clamp((sampleUV.y - H) / max(1.0 - H, 1e-4), 0.0, 1.0);
  float safeDepth = max(floorDepth, 1e-4);
  vec3 floorBase = mix(floorTop, floorBot, pow(safeDepth, 0.72));
  float floorMask = smoothstep(H - 0.0025, H + 0.0045, sampleUV.y);

  vec3 col = mix(skyCol, floorBase, floorMask);

  // The blue atmospheric fill peaks just above the seam and falls off into the floor.
  float altitude = (H - sampleUV.y) * uArcMap.y;
  float wash = bell((altitude - 0.024) * (altitude > 0.024 ? 4.5 : 14.5));
  col += vec3(0.256, 0.310, 0.456) * wash;

  if (sampleUV.y <= H + 0.03) {
    float arcFade = 1.0 - smoothstep(H - 0.006, H + 0.016, sampleUV.y);
    float flareFade = 1.0 - smoothstep(H + 0.002, H + 0.026, sampleUV.y);
    vec3 arcLight = evalArc(sampleUV + waterDisp * 0.16, crestX, surgeX, comet1X, comet2X, 0.0);
    col += arcLight * arcFade + evalFlares(sampleUV, crestX, 0.0) * flareFade;
  }

  // Glossy ground reflection below H
  if (sampleUV.y > H - 0.005) {
    float ry = H - (sampleUV.y - H) * 1.15;

    // Subtle micro-ripple on the wet floor
    float ripple = lowDetail ? 0.0 : (fbm(vec2(px * 18.0, floorDepth * 14.0 - uTime * 0.15)) - 0.5) * 0.009 * floorDepth;
    float rBlur = mix(0.04, 0.95, pow(safeDepth, 0.78));
    float fresnel = mix(0.58, 0.07, pow(safeDepth, 0.55));

    vec2 reflUV = vec2(sampleUV.x + ripple * 0.4, ry + ripple) + waterDisp;
    vec3 reflection = evalArc(reflUV, crestX, surgeX, comet1X, comet2X, rBlur);
    col += reflection * fresnel * floorMask * 0.47;
    col += evalFlares(reflUV, crestX, rBlur) * floorMask * 0.27;

    // Fine vertical light catches break up the reflections beneath the two flares.
    float x = abs(px + waterDisp.x * 2.0);
    float wDepth = max(0.0, floorDepth + waterDisp.y * 1.2);
    float streakTex = lowDetail ? 0.5 : valueNoise(vec2(x * 135.0, wDepth * 2.5));
    float streaks = smoothstep(0.44, 0.93, streakTex);
    float source = px < 0.0 ? 0.79 : 0.84;
    float shaft = bell((x - source) * 100.0) + 0.45 * bell((x - source - 0.026) * 160.0);
    vec3 tint = px < 0.0 ? vec3(1.0, 0.85, 0.78) : vec3(0.76, 0.86, 1.0);
    vec3 bars = tint * shaft * 0.74 + vec3(0.58, 0.64, 0.87) * bell((x - source) * 15.0) * (0.12 + 0.36 * streaks);
    vec3 spill = vec3(0.48, 0.51, 0.73) * bell((x - 0.94) * 6.4);
    col += (bars + spill) * exp(-wDepth * 7.0) * floorMask * (1.0 + 0.42 * uPulse);

    float poolX = px + waterDisp.x * 1.8 - crestX * 0.42;
    float poolGlow = bell(poolX * 1.65) * bell((wDepth - 0.13) * 4.1);
    col += vec3(0.46, 0.56, 0.81) * poolGlow * 0.115 * floorMask;
  }

  // Luminous grazing specular wave highlights across dark water
  col += vec3(0.78, 0.89, 1.0) * waterCaustic * floorMask;

  return col;
}

// The same moving source catches the front bevel and its mirrored image.
// Size the highlight relative to the type, including on narrow screens.
vec3 homeSheen(vec2 uv, float aspect) {
  vec2 units = vec2(1.0, 1.0 / aspect) / uTitleRect.z;
  vec2 center = vec2(uLightX.x * 0.5 + 0.5, uTitleRect.y + 0.54 * uTitleRect.w);
  vec2 beam = (uv - center) * units;
  float slant = beam.x + beam.y * 0.37;
  float sweep = (bell(slant * 44.0) * 0.36 + bell(slant * 11.0) * 0.19) * (1.0 - 0.6 * uArcHover);

  vec2 delta = (uv - uPointer) * units;
  float near = uArcHover * bell((uPointer.y - center.y) * units.y * 8.0);
  float shine = near * bell((delta.x + delta.y * 0.35) * 22.0);
  float glow = uArcHover * exp(-dot(delta, delta) * 49.0);
  return vec3(1.0, 0.94, 0.87) * (sweep + 0.52 * shine) + vec3(0.22, 0.32, 0.51) * glow;
}

void main() {
  vec2 res = max(uResolution, vec2(1.0));
  vec2 uv = vec2(gl_FragCoord.x / res.x, 1.0 - gl_FragCoord.y / res.y);
  float aspect = res.x / max(res.y, 1.0);
  float px = (uv.x - 0.5) * 2.0;

  float comet1X = uLightX.x;
  float comet2X = uLightX.y;
  float crestX = uLightX.z;
  float surgeX = mix(-1.2, 1.2, 1.0 - clamp(uPulse, 0.0, 1.0));

  float floorDepth = clamp((uv.y - H) / max(1.0 - H, 1e-4), 0.0, 1.0);
  float floorMask = smoothstep(H - 0.0025, H + 0.0045, uv.y);

  // Real 2D wave-equation GPU FBO displacement & grazing specular highlights (Home only)
  vec2 waterDisp = vec2(0.0);
  float waterCaustic = 0.0;
  if (uSubpage < 0.5 && uv.y > H - 0.005) {
    vec2 wUV = vec2(uv.x, floorDepth);
    vec2 wTexel = vec2(1.0 / 256.0, 1.0 / 128.0) * 1.4;
    float hL = sampleWaterH(wUV - vec2(wTexel.x, 0.0));
    float hR = sampleWaterH(wUV + vec2(wTexel.x, 0.0));
    float hU = sampleWaterH(wUV - vec2(0.0, wTexel.y));
    float hD = sampleWaterH(wUV + vec2(0.0, wTexel.y));

    float dWx = hR - hL;
    float dWy = hD - hU;

    waterDisp = clamp(vec2(dWx, dWy) * 0.14 * floorMask, vec2(-0.085), vec2(0.085));

    float waveSlope = max(0.0, dWy * 2.4 + dWx * crestX * 1.5);
    float crestFloorLight = 0.45 + 0.55 * exp(-((px - crestX * 0.6) * (px - crestX * 0.6)) * 1.8) * exp(-floorDepth * 2.2);
    waterCaustic = smoothstep(0.001, 0.015, waveSlope) * pow(max(waveSlope, 1e-4), 1.25) * crestFloorLight * 0.62;
  }

  vec3 col = evalBackground(uv, aspect, crestX, surgeX, comet1X, comet2X, waterDisp, waterCaustic, false);

  float revealSpan = max(uTitleInkRange.y - uTitleInkRange.x, 0.05);
  float revealEdge = mix(-0.18, 1.18, clamp(uReveal, 0.0, 1.0));

  // Water-distorted mirrored floor reflection of the 3D glass title below H (Home only)
  if (uSubpage < 0.5 && uv.y > H - 0.003 && uReveal > 0.001) {
    float refY = H - (uv.y - H) * 1.18;
    float floorRippleX = (fbm(vec2(px * 18.0, floorDepth * 14.0 - uTime * 0.15)) - 0.5) * 0.006 * floorDepth;
    vec2 rSample = (vec2(uv.x + floorRippleX, refY) + waterDisp * 1.35 - uTitleRect.xy) / max(uTitleRect.zw, vec2(1e-4));

    if (rSample.x >= 0.0 && rSample.x <= 1.0 && rSample.y >= 0.0 && rSample.y <= 1.0) {
      float refLocalX = (rSample.x - uTitleInkRange.x) / revealSpan;
      float refRevealMask = 1.0 - smoothstep(revealEdge - 0.14, revealEdge, refLocalX);
      float blurGlyph = texture(uTitleTex, rSample).b;
      float refSpan = max(uTitleRect.w / 1.18, 1e-4);
      float refNormDepth = clamp((uv.y - H) / refSpan, 0.0, 1.0);
      float fresnelFade = (1.0 - smoothstep(0.0, 0.94, refNormDepth)) * mix(0.46, 0.09, pow(max(refNormDepth, 1e-4), 0.72));
      float crestProximity = exp(-((px - crestX * 0.5) * (px - crestX * 0.5)) * 2.2);
      vec3 refTint = mix(vec3(0.56, 0.72, 0.96), vec3(0.88, 0.94, 1.0), 0.35 + 0.45 * crestProximity);
      refTint += homeSheen(rSample * uTitleRect.zw + uTitleRect.xy, aspect) * 1.6;
      col += refTint * blurGlyph * refRevealMask * fresnelFade * floorMask * 0.42;
    }
  }

  // Real-time 3D beveled refractive crystal glass title (Home above H, Subpage full banner)
  if ((uSubpage >= 0.5 || uv.y <= H + 0.006) && uReveal > 0.001) {
    vec2 tUV = (uv - uTitleRect.xy) / max(uTitleRect.zw, vec2(1e-4));
    if (tUV.x >= 0.0 && tUV.x <= 1.0 && tUV.y >= 0.0 && tUV.y <= 1.0) {
      float localX = (tUV.x - uTitleInkRange.x) / revealSpan;
      float revealMask = 1.0 - smoothstep(revealEdge - 0.14, revealEdge, localX);
      vec4 t = texture(uTitleTex, tUV);
      float horizonClip = uSubpage >= 0.5 ? 1.0 : (1.0 - smoothstep(H - 0.002, H + 0.003, uv.y));
      float mask = smoothstep(0.28, 0.70, t.r) * revealMask * horizonClip;

      if (mask > 0.002) {
        vec2 eps = vec2(1.0 / 2048.0, 1.0 / 512.0) * 1.6;
        vec4 tL = texture(uTitleTex, clamp(tUV - vec2(eps.x, 0.0), 0.0, 1.0));
        vec4 tR = texture(uTitleTex, clamp(tUV + vec2(eps.x, 0.0), 0.0, 1.0));
        vec4 tU = texture(uTitleTex, clamp(tUV - vec2(0.0, eps.y), 0.0, 1.0));
        vec4 tD = texture(uTitleTex, clamp(tUV + vec2(0.0, eps.y), 0.0, 1.0));

        float hL = 0.65 * tL.g + 0.35 * tL.b;
        float hR = 0.65 * tR.g + 0.35 * tR.b;
        float hU = 0.65 * tU.g + 0.35 * tU.b;
        float hD = 0.65 * tD.g + 0.35 * tD.b;

        float dHx = hR - hL;
        float dHy = hD - hU;
        vec3 N = normalize(vec3(-dHx * 11.5, -dHy * 11.5, 1.0));

        // Chromatic RGB background refraction driven strictly by live background scene
        vec2 dispR = N.xy * vec2(0.028, 0.044);
        vec2 dispG = N.xy * vec2(0.023, 0.036);
        vec2 dispB = N.xy * vec2(0.018, 0.029);

        float rChan = evalBackground(clamp(uv - dispR, 0.0, 1.0), aspect, crestX, surgeX, comet1X, comet2X, vec2(0.0), 0.0, true).r;
        float gChan = evalBackground(clamp(uv - dispG, 0.0, 1.0), aspect, crestX, surgeX, comet1X, comet2X, vec2(0.0), 0.0, true).g;
        float bChan = evalBackground(clamp(uv - dispB, 0.0, 1.0), aspect, crestX, surgeX, comet1X, comet2X, vec2(0.0), 0.0, true).b;
        vec3 refractCol = vec3(rChan, gChan, bChan);

        // Live-light specular & Fresnel bevel rim (zero independent animation)
        float fresnel = pow(max(1.0 - clamp(N.z, 0.0, 1.0), 1e-4), 2.2);
        vec3 lightDir = normalize(vec3(crestX * 0.7, -0.78, 0.58));
        float spec = pow(max(dot(N, lightDir), 1e-4), 22.0);
        vec3 floorBounceDir = normalize(vec3(-crestX * 0.35, 0.82, 0.52));
        float floorSpec = pow(max(dot(N, floorBounceDir), 1e-4), 18.0);

        float topSkyRim = smoothstep(0.15, 0.85, -N.y) * fresnel;
        float bevelSlope = 1.0 - clamp(N.z, 0.0, 1.0);
        float rimBand = smoothstep(0.24, 0.48, t.r) * (1.0 - smoothstep(0.54, 0.82, t.r));
        float crestProximity = exp(-((px - crestX * 0.65) * (px - crestX * 0.65)) * 1.9);

        // Smoked obsidian-crystal body + bright refracted background filaments + crisp silver-white bevel
        vec3 glassBody = refractCol * (1.28 + 0.22 * uPulse) + vec3(0.075, 0.095, 0.135) * (0.62 + 0.38 * crestProximity);
        vec3 bevelLight =
          vec3(0.86, 0.93, 1.0) * fresnel * (0.48 + 0.34 * crestProximity) +
          vec3(0.96, 0.98, 1.0) * topSkyRim * 0.72 +
          vec3(1.0, 0.99, 0.97) * spec * (1.35 + 0.45 * uPulse) +
          vec3(0.68, 0.82, 1.0) * floorSpec * 0.46 +
          vec3(0.88, 0.94, 1.0) * rimBand * (0.34 + 0.30 * bevelSlope);

        vec3 glassCol = glassBody + bevelLight;
        if (uSubpage < 0.5) {
          glassCol += homeSheen(uv, aspect) * (1.0 + 0.65 * fresnel);
        } else {
          // Catch a diagonal reflection on the bevel as the pointer passes over the letters.
          vec2 delta = (uv - uPointer) * vec2(aspect, 1.0);
          float sheen = bell((delta.x + delta.y * 0.28) * 9.0) * bell(delta.y * 2.2);
          float glow = exp(-dot(delta, delta) * 5.0);
          glassCol += vec3(0.21, 0.23, 0.28) * (1.0 - tUV.y);
          glassCol += uArcHover * (vec3(0.32, 0.39, 0.54) * glow + vec3(1.0, 0.94, 0.87) * sheen * (0.51 + fresnel));
        }
        col = mix(col, glassCol, mask);
      }
    }
  }

  // Filmic shoulder roll-off to preserve crisp icy-white highlights without harsh clipping
  col = col / (1.0 + col * 0.26);
  col = pow(max(col, vec3(1e-5)), vec3(0.98));

  fragColor = vec4(col, 1.0);
}
