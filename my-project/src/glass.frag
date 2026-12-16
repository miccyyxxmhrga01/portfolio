#version 300 es
precision highp float;

uniform sampler2D title;
uniform mat3 rotation;
uniform vec2 center;
in vec2 point;
out vec4 color;

// Scene coordinates use a 360-unit square with y pointing down, just like
// the typesetting canvas. The camera sits on the positive z axis.
const float halfSide = 88.0;
const float bevel = 8.0;
const float camera = 930.0;

float letters(vec2 p) {
  return texture(title, p / 360.0 + 0.5).a;
}
vec3 spectrum(vec2 p, vec2 shift) {
  float mid = letters(p);
  vec2 pair = vec2(letters(p - shift*.47), letters(p + shift*.47));
  return vec3(
    .39 * letters(p - shift) + .48 * pair.x + .13 * mid,
    .24 * (pair.x + pair.y) + .52 * mid,
    .39 * letters(p + shift) + .48 * pair.y + .13 * mid
  );
}

// Wide studio lights, two thin strips and a dark horizon seen in the bevels.
vec3 studio(vec3 d) {
  vec3 s = vec3(0.025, 0.02, 0.032);
  float t = d.y + .27*d.x;
  s += vec3(.90,.87,.83) * smoothstep(.45,.87, abs(t));
  s += vec3(.91,.94,1.) * (1.0-smoothstep(.02,.065,abs(t-.24)));
  s += vec3(.77,.82,1.) * (1.0-smoothstep(.025,.15,abs(d.x-.14*d.y+.44)));
  s += vec3(.91,.88,.81) * smoothstep(.55,.95,abs(d.x+.11*d.z));
  return s;
}

void main() {
  float ink = letters(point);
  color = vec4(vec3(.857,.85,.853), ink);

  // Intersect the bounding slabs first. Only the corners require additional
  // distance samples to find the rounded surface and its changing normal.
  vec2 pixel = point - center;
  mat3 inverseRotation = transpose(rotation);
  vec3 origin = inverseRotation * vec3(0., 0., camera);
  vec3 ray = inverseRotation * normalize(vec3(pixel, -camera));
  vec3 inv = 1.0 / (ray + vec3(.0000001));
  vec3 near = -origin * inv - abs(inv) * halfSide;
  vec3 far = -origin * inv + abs(inv) * halfSide;
  float entry = max(max(near.x,near.y),near.z);
  float exit = min(min(far.x,far.y),far.z);
  if (entry >= exit) return;
  vec3 hit, edge;
  float distance;
  for (int i=0; i<7; i++) {
    hit = origin + entry*ray;
    edge = max(abs(hit) - (halfSide-bevel), 0.);
    distance = length(edge) - bevel;
    if (distance < .025) break;
    entry += distance;
  }
  if (distance > .12 || entry > exit) return;
  vec3 normal = normalize(edge)*sign(hit);
  vec3 worldNormal = rotation * normal;
  vec3 reflected = rotation * reflect(ray,normal);
  float incidence = clamp(dot(-ray,normal), 0., 1.);
  float rim = 1.0 - smoothstep(.87,1.0,max(max(abs(normal.x),abs(normal.y)),abs(normal.z)));

  // Trace the ray inside the crystal. An adjacent face produces a reflected
  // image of the lettering along the sides, instead of a clear exit.
  vec3 inside = refract(ray, normal, 1.0/1.65);
  vec3 span = (sign(inside)*halfSide - hit)/(inside+vec3(.0000001));
  float thickness = min(min(span.x,span.y),span.z);
  float fullPath = 2.0 * halfSide / max(.65, dot(-inside,normal));
  vec3 back = hit + inside*thickness;
  vec3 sides = abs(back);
  float gap = halfSide - max(min(sides.x,sides.y),min(max(sides.x,sides.y),sides.z));
  float limit = fullPath*.46;
  float sharpness = clamp(fwidth(thickness), 1.5, 5.);
  float spread = min(8., (1. - incidence)*17.);
  vec3 edgeDepth = thickness + vec3(-spread,0.,spread);
  vec3 mirror = 1.0 - smoothstep(limit-sharpness,limit+sharpness,edgeDepth);

  // The projected exit point determines the displacement, including the
  // slight magnification near the front. Dispersion grows at grazing angles.
  vec3 exitPoint = rotation * (hit + inside * fullPath);
  vec2 delta = exitPoint.xy * camera/(camera-exitPoint.z) - pixel;
  vec2 offset = worldNormal.xy * (2. + 2.8*(1.-incidence)) - delta * .024;
  vec2 uv = point + delta * (1.09 + .19*smoothstep(.1, .31, 1.-incidence));
  uv.x = point.x + clamp(uv.x-point.x, -91., 91.);
  uv.y -= .54 * delta.y * smoothstep(.2, .75, abs(worldNormal.y));
  uv += worldNormal.xy * dot(uv-vec2(0.,4.),worldNormal.xy) * .53;
  vec3 text = spectrum(uv, offset);
  text = clamp(mix(vec3(dot(text, vec3(.333))), text, 1.5), 0., 1.);
  vec3 reflectedText = spectrum(point + delta*.28, offset*.66);
  vec3 tint = mix(vec3(.64,.63,.66),vec3(.795,.775,.735),smoothstep(-120.,100.,pixel.y));
  vec3 face = vec3(.009,.005,.012) + text * tint;
  vec3 side = mix(vec3(.916,.896,.87), vec3(.64,.63,.66), reflectedText);
  side += .012*studio(reflected);
  if (pixel.y > 0. && abs(pixel.x) < pixel.y) {
    side = mix(side, .04 + .4*tint*reflectedText, smoothstep(10., 60.,pixel.y-abs(pixel.x)));
  }
  face = mix(face,side,mirror);
  vec3 front = abs(hit);
  float border = halfSide-max(min(front.x,front.y),min(max(front.x,front.y),front.z));
  // The bevel reflects a pair of strip lights along the inside of the glass.
  float band = border - 8.5;
  face = mix(face, vec3(.07,.06,.12),.46 * (1.-smoothstep(.0,.82,abs(band-1.25))));
  face += vec3(.28,.27,.25) * (1.-smoothstep(0.,1.,abs(band-2.4)));
  float backRim = (1.0 - smoothstep(.0, 7.,gap))*mirror.g;
  vec3 highlight = studio(reflected);
  vec3 inner = mix(highlight, abs(1.0-reflectedText),.45);
  face = mix(face,inner,backRim*.85);
  face += .38 * (1.0-smoothstep(0.,1.8, gap))*mirror.g;
  face += .52 * (1.-smoothstep(0.,1.,abs(border-8.7)));
  float fresnel = pow(1.-incidence,4.);
  face = mix(face, highlight, .012 + .82*fresnel);
  vec3 polish = mix(vec3(.03,.017,.048), vec3(.84,.83,.88), reflectedText);
  polish = mix(polish,highlight,.52);
  polish += vec3(.22,.20,.16) * smoothstep(.77,.98,cos(42.*incidence));
  face = mix(face, polish, rim);
  face += vec3(.88,.9,1.) * (.32*fresnel);
  face *= 1.-.43*smoothstep(.65,.95,fresnel);
  color = vec4(face,1.);
}
