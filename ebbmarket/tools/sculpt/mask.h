// The fountain face of the bathhouse: the turning tide as a sleeping bronze giant, breath held, weed and waves for hair.
#pragma once
#include "sdf.h"
enum { ROOT, NB };
static const char *BONE[NB] = {"Root"};
enum { M_BRONZE, M_SHELL, M_DARK, NM };
static const int M_SKIN = -1;
struct Out { float d = 1e9f; int m = 0; float w[NB]; V q; float a = 0, b = 0; };
struct Skin { V c; float r, m; };
static const int NS = 22;
struct Lock { V p[NS]; float r[NS]; V lo, hi; };
static std::vector<Lock> LOCKS;
static bool grow() {
  // Two rings of locks: short waves at the back, long curls in front that turn over at the tip.
  for (int ring = 0; ring < 2; ring++) { int n = ring ? 22 : 24; for (int i = 0; i < n; i++) {
    float a = (i + (ring ? .5f : 0)) / n * 6.28318f, up = std::sin(a), h = h1(i, ring, 3), L = (ring ? .34f : .50f) * (1.f + .30f * h) * (up < -.35f ? 1.35f : 1), dir = std::cos(a) >= 0 ? 1.f : -1.f; if (h1(i, ring, 9) < .28f) dir = -dir;
    V p(std::cos(a) * (ring ? .37f : .40f), up * (ring ? (up < 0 ? .37f : .47f) : (up < 0 ? .41f : .50f)) - .02f, ring ? .10f : .00f); float t = a - dir * .55f; Lock k; k.lo = V(9); k.hi = V(-9);
    for (int s = 0; s < NS; s++) { float u = s / (NS - 1.f); k.p[s] = p; k.r[s] = mix(ring ? .060f : .070f, .013f, std::pow(u, 1.2f)); t += dir * (.045f + (u > .45f ? .62f * (u - .45f) * (1 + h * .5f) * (u > .7f ? 1.5f : 1) : .06f * std::sin(u * 9 + h * 6))); p = p + V(std::cos(t), std::sin(t), 0) * (L * 1.45f / (NS - 1) * (1 - .45f * u)); p.z = (ring ? .10f : .0f) + .075f * std::sin(u * 3.0f) * (ring ? 1 : .6f) - .02f * u; k.lo = V(std::min(k.lo.x, k.p[s].x - .09f), std::min(k.lo.y, k.p[s].y - .09f), 0); k.hi = V(std::max(k.hi.x, k.p[s].x + .09f), std::max(k.hi.y, k.p[s].y + .09f), 0); }
    LOCKS.push_back(k); } }
  return true;
}
static const bool GROWN = grow();
static float hair(V p, bool fine) {
  float d = 9; for (const Lock &k : LOCKS) {
    float bx = std::max(std::max(k.lo.x - p.x, p.x - k.hi.x), std::max(k.lo.y - p.y, p.y - k.hi.y)); if (bx > d || bx > .12f) { d = std::min(d, std::max(bx, .05f)); continue; }
    float e = 9, at = 0, sd = 0; for (int s = 0; s < NS - 1; s++) { V q = p - k.p[s], v = k.p[s + 1] - k.p[s]; float t = cl(dot(q, v) / dot(v, v)); V w = q - v * t; float x = len(w) - mix(k.r[s], k.r[s + 1], t); if (x < e) { e = x; at = (s + t) / (NS - 1); V sdv = norm(V(-v.y, v.x, 0)); sd = dot(w, sdv) / mix(k.r[s], k.r[s + 1], t); } }
    if (fine || e < .03f) e += .0075f * (1 - at * .8f) * std::cos(sd * 9.5f) * ss(.03f, .0f, std::fabs(e)); // strands chased into the metal
    d = smin(d, e, .012f);
  } return d;
}
static float face(V p) {
  V s(std::fabs(p.x), p.y, p.z); float d;
  d = ell(s, V(0, .05f, .02f), V(.355f, .47f, .215f));
  d = smin(d, ell(s, V(0, .235f, .075f), V(.255f, .16f, .150f)), .10f);                                              // forehead
  d = smin(d, cap(s, V(.045f, .150f, .232f), V(.225f, .165f, .150f), .038f, .024f), .055f);                           // brow
  d = smin(d, ell(s, V(.205f, -.120f, .150f), V(.125f, .120f, .105f)), .055f);                                        // cheeks, full of breath
  d = smin(d, ell(s, V(0, -.325f, .150f), V(.095f, .070f, .080f)), .075f);                                            // chin
  d = smax(d, -ell(s, V(.135f, .075f, .262f), V(.085f, .052f, .062f)), .055f);                                        // sockets
  d = smin(d, ell(s, V(.135f, .068f, .165f), V(.072f, .046f, .052f)), .014f);                                         // lids, closed
  { float lx = (s.x - .135f) / .075f, ly = .052f - .020f * (1 - lx * lx); d = smax(d, -(std::sqrt((s.y - ly) * (s.y - ly) + (s.z - .213f) * (s.z - .213f) * .15f) - .0045f - .02f * ss(.8f, 1.2f, std::fabs(lx))), .008f); }
  d = smin(d, cap(s, V(0, .130f, .215f), V(0, -.030f, .292f), .030f, .044f), .038f);                                  // nose
  d = smin(d, ell(s, V(.044f, -.048f, .262f), V(.032f, .027f, .036f)), .022f); d = smax(d, -ell(s, V(.026f, -.070f, .280f), V(.013f, .010f, .018f)), .010f);
  d = smin(d, torus(V(p.x, p.z - .238f, (p.y + .185f) * .92f), .062f, .029f), .034f);                                 // pursed lips
  d = smax(d, -cap(p, V(0, -.185f, .10f), V(0, -.185f, .40f), .043f, .046f), .012f);
  d = smin(d, std::fabs(s.x - .012f) < .03f && p.y > -.13f && p.y < -.09f ? 9.f : 9.f, .01f);
  { V k(s.x - .30f, s.y - .02f, s.z - .02f); d = smin(d, ell(k, V(0), V(.05f, .10f, .05f)), .02f); }                    // ears, half hidden
  return d;
}
static float mask(V p, bool fine, Out *o) {
  float best = 9; int mat = M_BRONZE; float A = 0;
  auto put = [&](float d, int m, float a) { if (d < best) { best = d; mat = m; A = a; } };
  if (p.x * p.x + p.y * p.y * .8f > 1.3f || p.z > .55f) { best = std::max(.05f, std::max(std::sqrt(p.x * p.x + p.y * p.y * .8f) - 1.05f, p.z - .45f)); if (o) { o->d = best; o->w[0] = 1; } return best; }
  float f = face(p); if (fine) f += .0008f * fbm(p * 60, 3) - .0025f * gauss(std::sin(p.y * 26 + 3 * std::fabs(p.x)), .25f) * ss(.18f, .30f, p.y) * ss(.32f, .24f, std::fabs(p.x)) * 0;
  float h = hair(p, fine); put(smin(f, h, .014f), M_BRONZE, h < f);
  // A diadem of rope and shells across the brow.
  { float a = std::atan2(p.x, .62f - (.30f - p.y) * .0f), y = .335f - .20f * p.x * p.x * 1.6f, z = .185f * std::sqrt(std::max(0.f, 1 - p.x * p.x * 6.2f)) + .005f; if (std::fabs(p.x) < .34f) { V q(0, p.y - y, p.z - z); float tw = std::atan2(q.y, q.z), r = std::sqrt(q.y * q.y + q.z * q.z); put(r - .020f - .004f * std::cos(tw * 3 + p.x * 120), M_BRONZE, 0); } (void)a;
    for (int i = -2; i <= 2; i++) { float x = i * .118f, yy = .335f - .32f * x * x + .035f, zz = .185f * std::sqrt(std::max(0.f, 1 - x * x * 6.2f)) + .015f, R = i ? .058f : .078f; V q = p - V(x, yy, zz); float t = -x * 1.1f; q = V(q.x * std::cos(t) - q.y * std::sin(t), q.x * std::sin(t) + q.y * std::cos(t), q.z); float an = std::atan2(q.x, q.y + R * .75f), rr = std::sqrt(q.x * q.x + (q.y + R * .75f) * (q.y + R * .75f)) / (R * 1.75f), dome = .030f * std::sqrt(std::max(0.f, 1 - rr * rr)) + .004f * std::cos(an * 21) * ss(.1f, .8f, rr); float sh = smax(std::fabs(q.z) - dome - .006f, std::max(rr - 1.f, std::fabs(an) - .92f) * R * 1.2f, .008f); put(sh, M_SHELL, rr); } }
  best = smax(best, -.045f - p.z, .006f);
  if (o) { o->d = best; o->m = mat; o->q = p; o->a = A; o->w[0] = 1; }
  return best;
}
static Skin paint(V p, V n, const Out &o, float cav, float) {
  float n1 = fbm(p * 5, 4), n2 = fbm(p * 22 + V(4), 3), n3 = vn(p * 120), dirt = ss(.12f, -.5f, cav), edge = ss(.10f, .6f, cav);
  float run = ss(.05f, .45f, fbm(V(p.x * 26, p.y * 2.2f, p.z * 4), 3)) * ss(.4f, -.1f, n.y), touched = gauss(len(V(p.x, p.y + .02f, 0)) , .10f) * .9f + edge * .7f;
  float ver = cl(ss(-.35f, .25f, n1 + .4f * n2) * .85f + dirt * .6f + run * .5f - touched * .9f);
  V c = mix(rgb(o.m == M_SHELL ? 0xc09a52 : 0x8d6231), mix(rgb(0x3b7a68), rgb(0x7fb5a0), cl(.4f + n2 + run)), ver); c = mix(c, rgb(0x14211d), .75f * dirt); c = c * (1 + .12f * n3);
  Skin k{c, cl(mix(.30f, .82f, ver)), cl(1 - ver * .95f - dirt * .3f)}; k.c = V(cl(k.c.x, .004f, .95f), cl(k.c.y, .004f, .95f), cl(k.c.z, .004f, .95f)); return k;
}
