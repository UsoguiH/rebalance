// Small signed-distance toolkit shared by the sculpts. Metres, y up, facing +z, its own left is +x.
#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <vector>
struct V { float x, y, z; V(float a = 0) : x(a), y(a), z(a) {} V(float a, float b, float c) : x(a), y(b), z(c) {} };
static inline V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static inline V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static inline V operator-(V a) { return {-a.x, -a.y, -a.z}; }
static inline V operator*(V a, float k) { return {a.x * k, a.y * k, a.z * k}; }
static inline V operator*(V a, V b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static inline float len(V a) { return std::sqrt(dot(a, a)); }
static inline V norm(V a) { float l = len(a); return l > 1e-9f ? a * (1 / l) : V(0, 1, 0); }
static inline float cl(float x, float a = 0, float b = 1) { return x < a ? a : x > b ? b : x; }
static inline float mix(float a, float b, float t) { return a + (b - a) * t; }
static inline V mix(V a, V b, float t) { return a + (b - a) * t; }
static inline float ss(float a, float b, float x) { float t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }
static inline float smin(float a, float b, float k) { float h = std::max(k - std::fabs(a - b), 0.f) / k; return std::min(a, b) - h * h * k * .25f; }
static inline float smax(float a, float b, float k) { return -smin(-a, -b, k); }
static inline float gauss(float x, float w) { return std::exp(-(x / w) * (x / w)); }
static inline uint32_t hs(int x, int y, int z) { uint32_t h = x * 374761393u + y * 668265263u + z * 2147483647u; h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); }
static inline float h1(int x, int y, int z) { return (hs(x, y, z) & 0xffffff) / 16777215.f; }
/** Smooth value noise, -1 to 1. */
static inline float vn(V p) {
  int i = (int)std::floor(p.x), j = (int)std::floor(p.y), k = (int)std::floor(p.z); float x = p.x - i, y = p.y - j, z = p.z - k; x = x * x * x * (x * (x * 6 - 15) + 10); y = y * y * y * (y * (y * 6 - 15) + 10); z = z * z * z * (z * (z * 6 - 15) + 10);
  float a = mix(mix(h1(i, j, k), h1(i + 1, j, k), x), mix(h1(i, j + 1, k), h1(i + 1, j + 1, k), x), y), b = mix(mix(h1(i, j, k + 1), h1(i + 1, j, k + 1), x), mix(h1(i, j + 1, k + 1), h1(i + 1, j + 1, k + 1), x), y); return mix(a, b, z) * 2 - 1;
}
static inline float fbm(V p, int o) { float s = 0, a = .5f, t = 0; for (int i = 0; i < o; i++) { s += a * vn(p); t += a; a *= .5f; p = V(p.y * 2.03f + 1.7f, p.z * 2.03f - 3.1f, p.x * 2.03f + 9.2f); } return s / t; }
/** Cells: nearest distance, second nearest, id. */
struct Cell { float a, b; uint32_t id; V c; };
static inline Cell vor(V p, float jit = 1) {
  int i = (int)std::floor(p.x), j = (int)std::floor(p.y), k = (int)std::floor(p.z); Cell r{9, 9, 0, V()};
  for (int c = -1; c <= 1; c++) for (int b = -1; b <= 1; b++) for (int a = -1; a <= 1; a++) { int X = i + a, Y = j + b, Z = k + c; V q(X + .5f + (h1(X, Y, Z) - .5f) * jit, Y + .5f + (h1(X + 71, Y, Z) - .5f) * jit, Z + .5f + (h1(X, Y + 37, Z) - .5f) * jit); float d = len(q - p); if (d < r.a) { r.b = r.a; r.a = d; r.id = hs(X, Y, Z); r.c = q; } else if (d < r.b) r.b = d; }
  return r;
}
static inline float sph(V p, V c, float r) { return len(p - c) - r; }
static inline float ell(V p, V c, V r) { V q = p - c; float a = len(V(q.x / r.x, q.y / r.y, q.z / r.z)), b = len(V(q.x / (r.x * r.x), q.y / (r.y * r.y), q.z / (r.z * r.z))); return b < 1e-6f ? -std::min(r.x, std::min(r.y, r.z)) : a * (a - 1) / b; }
/** Capsule whose radius runs from ra to rb. */
static inline float cap(V p, V a, V b, float ra, float rb) { V q = p - a, d = b - a; float t = cl(dot(q, d) / dot(d, d)); return len(q - d * t) - mix(ra, rb, t); }
static inline float along(V p, V a, V b) { V d = b - a; return dot(p - a, d) / dot(d, d); }
static inline float box(V p, V b, float r) { V q(std::fabs(p.x) - b.x + r, std::fabs(p.y) - b.y + r, std::fabs(p.z) - b.z + r); return len(V(std::max(q.x, 0.f), std::max(q.y, 0.f), std::max(q.z, 0.f))) + std::min(std::max(q.x, std::max(q.y, q.z)), 0.f) - r; }
struct Frame { V o, x, y, z; V in(V p) const { V q = p - o; return {dot(q, x), dot(q, y), dot(q, z)}; } V out(V q) const { return o + x * q.x + y * q.y + z * q.z; } };
/** y along `up`, z as near `fwd` as it can be. */
static inline Frame frame(V o, V up, V fwd) { V y = norm(up), x = norm(cross(y, fwd)), z = cross(x, y); return {o, x, y, z}; }
static inline float cyl(V q, float r, float h, float b = .002f) { float a = std::sqrt(q.x * q.x + q.z * q.z) - r + b, c = std::fabs(q.y) - h + b; return std::min(std::max(a, c), 0.f) + std::sqrt(std::max(a, 0.f) * std::max(a, 0.f) + std::max(c, 0.f) * std::max(c, 0.f)) - b; }
static inline float torus(V q, float R, float r) { float a = std::sqrt(q.x * q.x + q.z * q.z) - R; return std::sqrt(a * a + q.y * q.y) - r; }
static inline V rgb(int h, float g = 1) { auto f = [&](int s) { float v = ((h >> s) & 255) / 255.f; return (v < .04045f ? v / 12.92f : std::pow((v + .055f) / 1.055f, 2.4f)) * g; }; return {f(16), f(8), f(0)}; }
