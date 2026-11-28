// GLSL ES 3.00 shaders for the synthetic point layer. The vertex shader repeats the circular-orbit,
// ECI->ECEF, cylindrical-shadow and orthographic maths of synthetic-shell.ts (projectSynthetic),
// so the GPU never needs per-satellite CPU work after the buffers are uploaded.
import { MU_KM3_S2, RE_KM } from "./synthetic-shell";

export function pointVertexShader(): string {
  return `#version 300 es
precision highp float;
in float aAlt;    // km above RE_KM
in float aInc;    // rad
in float aRaan;   // rad
in float aPhase;  // rad, argument of latitude at t = 0
uniform float uT;        // seconds since the window start
uniform float uGmst;     // rad, GMST at uT
uniform vec3 uSun;       // unit sun vector, ECI
uniform vec3 uCenter;    // view centre, ECEF unit vector
uniform vec3 uEast;      // view basis, ECEF
uniform vec3 uNorth;     // view basis, ECEF
uniform vec2 uScale;     // disk units -> clip space
uniform float uPointPx;  // point diameter, device px
out float vLit;
const float MU = ${MU_KM3_S2};
const float RE = ${RE_KM};
void main() {
  float a = RE + aAlt;
  float n = sqrt(MU / (a * a * a));
  float u = aPhase + n * uT;
  float cu = cos(u);
  float su = sin(u);
  float cO = cos(aRaan);
  float sO = sin(aRaan);
  float ci = cos(aInc);
  float si = sin(aInc);
  vec3 p = a * vec3(cO * cu - sO * su * ci, sO * cu + cO * su * ci, su * si);
  float d = dot(p, uSun);
  float lit = 1.0;
  if (d < 0.0) {
    vec3 o = p - d * uSun;
    lit = dot(o, o) >= RE * RE ? 1.0 : 0.0;
  }
  float cg = cos(uGmst);
  float sg = sin(uGmst);
  vec3 q = normalize(vec3(cg * p.x + sg * p.y, -sg * p.x + cg * p.y, p.z));
  float sx = dot(q, uEast);
  float sy = dot(q, uNorth);
  float visible = dot(q, uCenter) >= 0.0 ? 1.0 : 0.0;
  gl_Position = visible > 0.5 ? vec4(sx * uScale.x, sy * uScale.y, 0.0, 1.0) : vec4(2.0, 2.0, 0.0, 1.0);
  gl_PointSize = uPointPx;
  vLit = lit;
}
`;
}

export function pointFragmentShader(): string {
  return `#version 300 es
precision mediump float;
in float vLit;
out vec4 outColor;
void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  if (dot(c, c) > 0.25) discard;
  vec3 sunlit = vec3(1.0, 0.82, 0.4);
  vec3 eclipse = vec3(0.36, 0.42, 0.52);
  float alpha = 0.85;
  vec3 col = mix(eclipse, sunlit, vLit);
  outColor = vec4(col * alpha, alpha); // premultiplied alpha
}
`;
}
