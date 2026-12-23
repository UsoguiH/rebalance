// The Hornmaw: a blind eel that grew up inside a great whelk, and hunts by what the horn of it hears.
// Sculpted lying straight along z: mouth of the horn at +z, tail at -z. Metres.
#pragma once
#include "sdf.h"
enum { S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, HEAD, PETU, PETR, PETD, PETL, TONG, KNOB, FINL, FINR, NB };
static const char *BONE[NB] = {"S0", "S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10", "S11", "S12", "S13", "Head", "PetU", "PetR", "PetD", "PetL", "Tong", "Knob", "FinL", "FinR"};
enum { M_SKIN, M_BRONZE, M_FIN, M_PIT, M_THROAT, M_BONE, M_SHELL, M_ROPE, NM };
struct Out { float d = 1e9f; int m = 0; float w[NB]; V q; float a = 0, b = 0; };
struct Skin { V c; float r, m; };
#define PIE 3.14159265f
static const float SEG = .19f, TAIL = -2.66f;
/** Bell profile: distance from the axis, and z. */
static const int NP = 12;
static const float PR[NP] = {.060f, .096f, .122f, .134f, .139f, .143f, .148f, .156f, .170f, .192f, .218f, .232f}, PZ[NP] = {.000f, .008f, .034f, .076f, .125f, .175f, .225f, .272f, .315f, .352f, .378f, .388f};
static float bellAt(float rho, float z, float &u, float &side) {
  float best = 9, L = 0, at = 0, sd = 0; static float len_[NP] = {0}; static const bool ok = [] { for (int i = 1; i < NP; i++) len_[i] = len_[i - 1] + std::hypot(PR[i] - PR[i - 1], PZ[i] - PZ[i - 1]); return true; }(); (void)ok; L = len_[NP - 1];
  for (int i = 0; i < NP - 1; i++) { float ax = PR[i], az = PZ[i], dx = PR[i + 1] - ax, dz = PZ[i + 1] - az, l2 = dx * dx + dz * dz, t = cl(((rho - ax) * dx + (z - az) * dz) / l2), ex = rho - ax - dx * t, ez = z - az - dz * t, e = ex * ex + ez * ez; if (e < best) { best = e; at = len_[i] + t * std::sqrt(l2); sd = ex * dz - ez * dx; } }
  u = at / L; side = sd; return std::sqrt(best);
}
static inline float bodyR(float z) { float t = -z; return t < .5f ? mix(.090f, .134f, ss(0, .45f, t)) : t < 1.2f ? mix(.134f, .142f, ss(.5f, 1.2f, t)) : mix(.142f, .014f, std::pow(cl((t - 1.2f) / 1.44f), 1.15f)); }
static inline float flat(float z) { return mix(.96f, .46f, ss(-.9f, -2.4f, z)); }
static void spine(float z, float *w) { // shares along the back
  float t = cl(-z / SEG, 0, 13.f); int i = std::min(12, (int)t); float f = t - i; f = f * f * (3 - 2 * f); w[S0 + i] += 1 - f; w[S0 + i + 1] += f;
}
struct Barn { V c; float r; }; static std::vector<Barn> BARN;
static bool stud() { for (int i = 0; i < 34; i++) { float a = h1(i, 1, 1) * 6.283f, u = .25f + .7f * h1(i, 2, 1); if (i < 18) a = 1.1f + .8f * h1(i, 5, 1); int k = std::min(NP - 2, (int)(u * (NP - 1))); float r = PR[k] + .006f; BARN.push_back({V(std::cos(a) * r, std::sin(a) * r, PZ[k]), .007f + .010f * h1(i, 3, 1)}); } for (int i = 0; i < 26; i++) { float z = -.1f - 1.7f * h1(i, 4, 2), a = PIE * .5f + (h1(i, 7, 2) - .5f) * 2.2f, r = bodyR(z); BARN.push_back({V(std::cos(a) * r * flat(z), std::sin(a) * r, z), .006f + .009f * h1(i, 3, 2)}); } return true; }
static const bool STUDDED = stud();

static float chimer(V p, bool fine, Out *o) {
#ifdef LIFT
  p.y -= LIFT;
#endif
  float best = 9; int mat = M_SKIN; float A = 0, Bq = 0; float W[NB] = {0};
  float rho = std::sqrt(p.x * p.x + p.y * p.y), a = std::atan2(p.y, p.x);
  { float far = std::max(rho - .27f, std::max(p.z - .50f, TAIL - p.z - .05f)); if (far > .16f) { if (o) { o->d = far; spine(p.z, W); std::memcpy(o->w, W, sizeof W); } return far; } }
  auto put = [&](float d, int m, float aa = 0, float bb = 0) { if (d < best) { best = d; mat = m; A = aa; Bq = bb; } };
  // Body: round behind the bell, narrower and deeper toward the tail.
  float r = bodyR(p.z), sx = flat(p.z), sy = 1.f; float el = std::sqrt((p.x / sx) * (p.x / sx) + p.y * p.y); float bd = (el - r) * mix(1.f, sx, cl(std::fabs(p.x) / std::max(rho, .001f)));
  if (p.z > 0) bd = std::max(bd, p.z - .02f); if (p.z < TAIL + .03f) bd = std::max(bd, len(p - V(0, 0, TAIL + .03f)) - .012f); (void)sy;
  bd = smin(bd, ell(p, V(0, -.012f, -.10f), V(.104f, .098f, .15f)), .05f); // gill pouches swell behind the bell
  bd = smin(bd, ell(V(std::fabs(p.x), p.y, p.z), V(.070f, -.02f, -.15f), V(.048f, .062f, .11f)), .03f);
  float belly = ss(-.15f, -.75f, p.y / std::max(r, .01f)), back = ss(.35f, .9f, p.y / std::max(r, .01f));
  if (fine && std::fabs(bd) < .03f) {
    float f = 0; float ring = p.z + .010f * vn(p * 9);
    f += .0036f * belly * std::pow(std::fabs(std::sin(ring * 118)), .7f) - .002f * belly;                                    // belly plates
    f += .0022f * (1 - belly) * std::sin(ring * 62 + 2.2f * vn(p * 13)) * ss(.0f, -.5f, p.z) * ss(-2.6f, -1.6f, p.z);      // soft rings of muscle
    f += .0042f * std::sin(ring * 170 + 3 * p.y / r) * gauss(p.z + .02f, .10f);                                                 // folds where it meets the bell
    for (int g = 0; g < 5; g++) { V c(0, -.012f, -.085f - .036f * g); float s = (p.z - c.z) + .35f * (p.y + .01f) * .35f; f -= .010f * gauss(s, .0042f) * ss(.052f, .012f, std::fabs(p.y + .012f)) * ss(.05f, .07f, std::fabs(p.x)); f += .0045f * gauss(s - .012f, .009f) * ss(.06f, .02f, std::fabs(p.y + .012f)) * ss(.05f, .07f, std::fabs(p.x)); } // gill slits
    { float ll = p.y - r * .10f; float k = p.z / .042f, c = (k - std::floor(k) - .5f) * .042f; f -= .0050f * ss(.0055f, .003f, std::sqrt(ll * ll + c * c)); f += .0022f * gauss(ll, .013f); }                                        // the line it feels water with
    f += .0016f * vn(p * 150) * (1 - belly * .6f) + .0030f * fbm(p * 30, 3); { Cell c = vor(p * 58); f += .0024f * ss(.42f, .10f, c.a) * back; }
    f -= .006f * gauss(p.z + .72f + .55f * (p.y - .05f) + .01f * vn(p * 40), .006f) * ss(.02f, .05f, p.x) * ss(-.06f, .0f, p.y);                                                                  // old scars
    f -= .005f * gauss(p.z + .79f + .50f * (p.y - .05f) + .01f * vn(p * 40), .005f) * ss(.02f, .05f, p.x) * ss(-.03f, .02f, p.y);
    bd -= f;
  }
  put(bd, M_SKIN, belly, back);
  // Ribbon of fin down the back, round the tail and along the last of the belly; torn, with fine rays.
  { float t = -p.z, up = p.y > 0 ? 1.f : -1.f, start = up > 0 ? .34f : 1.55f, h = (up > 0 ? .066f : .050f) * ss(start, start + .30f, t) * (1 + .22f * std::sin(t * 13)) * mix(1, 1.25f, ss(1.8f, 2.3f, t)) * (1 - ss(2.52f, 2.70f, t) * .9f);
    float tear = .020f * std::max(0.f, vn(V(t * 11, up * 3, 1))) + .030f * ss(.55f, .8f, vn(V(t * 5.3f, 4 + up, 2))); h -= tear; float edge = std::fabs(p.y) - (r + h), ray = std::pow(std::fabs(std::sin((t + std::fabs(p.y) * .5f) * 95)), 6.f);
    float s = p.x - .012f * std::sin(t * 9) * cl((std::fabs(p.y) - r) / .06f), d = std::max(std::fabs(s) - .0040f - (fine ? .0018f * ray : 0) - .006f * ss(.03f, 0, std::fabs(p.y) - r), std::max(edge, start - t)); if (h > .004f) put(std::max(d, .0f) > 0 && edge > .02f ? std::max(d, edge * .8f) : d * .85f, M_FIN, ray, cl((std::fabs(p.y) - r) / .07f)); }
  // Two ragged fins behind the bell.
  { V s(std::fabs(p.x), p.y, p.z), c(.092f, -.020f, -.245f); V d1 = norm(V(.80f, -.22f, -.62f)), n = norm(cross(d1, V(.2f, .1f, -1))), t2 = cross(n, d1); V q = s - c; float u = dot(q, d1), v = dot(q, t2), w = dot(q, n) - .05f * u * u * 6; float R = std::sqrt(u * u + v * v), an = std::atan2(v, u), ext = .150f + .020f * std::cos(an * 11) - .02f * std::max(0.f, vn(V(an * 6, p.x > 0 ? 2 : 5, 0))), ray = std::pow(std::fabs(std::cos(an * 11)), 5.f);
    float d = std::max(std::max(std::fabs(w) - .0040f - .0022f * ray * (fine ? 1 : .5f) - .008f * ss(.05f, .0f, R), R - ext), std::fabs(an) - 1.0f > 0 ? (std::fabs(an) - 1.0f) * R : -.01f); put(d * .8f, M_FIN, ray, cl(R / .15f)); }

  // The bell.
  float scal = 1 + .030f * std::cos(4 * a - PIE) * ss(.20f, .40f, p.z), zz = p.z / scal, u, side; float bl = bellAt(rho, zz, u, side);
  if (p.z > -.06f) {
    float th = .0068f + .0065f * ss(.86f, .97f, u) + .002f * ss(.2f, .0f, u), d = bl - th;
    bool outer = side > 0; float wind = 3.1f * std::pow(cl(u), .8f) - a / (2 * PIE), kn = wind - std::floor(wind) - .5f; // the whorls run round and forward
    if (outer) d -= (.022f * gauss(kn, .22f) + .002f) * ss(.05f, .18f, u) * ss(.99f, .84f, u);
    if (fine) { float e = 0; if (outer) { float rb = std::cos(a * 26 + 6 * kn); e += .0016f * rb * ss(.10f, .3f, u); e += .0007f * std::sin(u * 150 + 4 * vn(p * 14)); e -= .0040f * ss(.25f, .6f, fbm(p * 40, 3)); } else e += .0028f * std::pow(std::fabs(std::cos(a * 14)), 3.f) * ss(.55f, .9f, u);
      e += .0008f * vn(p * 120); d -= e; }
    put(d, M_BRONZE, u, side > 0 ? 1 : 0);
    // Horns along the shoulder of each whorl, longest near the mouth, some broken.
    for (int i = 0; i < 17; i++) { float W = .75f + i * .145f, uu = .22f + .60f * i / 16.f, A0 = (3.1f * std::pow(uu, .8f) - W) * 2 * PIE + .5f * 0; { float w0 = std::floor(3.1f * std::pow(uu, .8f)) ; (void)w0; A0 = i * 1.38f; float need = std::remainder(3.1f * std::pow(uu, .8f) - A0 / (2 * PIE) - .5f, 1.f); uu = std::pow(std::max(.02f, std::pow(uu, .8f) - need / 3.1f), 1.25f); } if (uu < .12f || uu > .90f) continue; float L0 = 0, tot = 0; for (int k = 1; k < NP; k++) tot += std::hypot(PR[k] - PR[k - 1], PZ[k] - PZ[k - 1]); float t = uu * tot, R0 = 0, Z0 = 0; for (int k = 1; k < NP; k++) { float l = std::hypot(PR[k] - PR[k - 1], PZ[k] - PZ[k - 1]); if (t <= L0 + l) { float f = (t - L0) / l; R0 = mix(PR[k - 1], PR[k], f); Z0 = mix(PZ[k - 1], PZ[k], f); break; } L0 += l; } if (Z0 <= 0) continue; float l = (.022f + .042f * ss(.15f, .8f, uu)) * (h1(i, 4, 9) > .8f ? .4f : 1); V o(std::cos(A0) * R0, std::sin(A0) * R0, Z0), n(std::cos(A0), std::sin(A0), -.32f); put(cap(p, o, o + n * l, .0150f, .0022f) * .8f - (fine ? .0010f * vn(p * 130) : 0), M_BRONZE, .30f + l * 9, 1); }
    // Twelve hearing pits just above the lip, each with a skin stretched over it.
    { float k = std::remainder(a + .26f, 2 * PIE / 12), z0 = .322f, R0 = .1745f; float c = k * R0, h = (p.z - z0) * 1.12f, q = std::sqrt(c * c + h * h); float dome = std::max(std::fabs(q - .0135f) - .0035f, std::fabs(bl) - .0125f); put(dome * .8f, M_BRONZE, .8f, 1); float lens = std::max(q - .0125f, std::fabs(bl - .0105f) - .0040f); if (side > 0) put(lens * .8f, M_PIT, 0, 0); }
    // Living hide that has crept up over the crown in five fingers and will not let go.
    { float reach = .34f + .20f * std::cos(5 * a + .6f) + .07f * vn(V(a * 3, 1, 7)), k = reach - u, th2 = .0125f * ss(-.02f, .14f, k) + .004f; float d2 = side > 0 || u < .02f ? bl - th - th2 * ss(-.03f, .03f, k) : 9; if (fine && d2 < .03f) d2 -= .0022f * std::sin(k * 60 + 2 * vn(p * 30)) * ss(0, .2f, k) + .0012f * vn(p * 140); if (k > -.03f) { float m2 = smin(bd, d2, .03f); if (d2 < .05f && p.z > -.05f && m2 < best) { best = m2; mat = M_SKIN; A = 0; Bq = .3f; } } }
    // Throat: wet folds, three rings of teeth that lean inward.
    { float ir = .112f - .052f * ss(.17f, .02f, p.z), wall = .010f + .010f * ss(.20f, .05f, p.z); float dr = std::fabs(rho - ir) - wall, d3 = std::max(dr, std::max(p.z - .245f - .016f * std::cos(9 * a), -.012f - p.z)); if (fine) d3 -= .0050f * std::pow(std::fabs(std::cos(a * 9 + 1.2f * std::sin(p.z * 40))), 2.f) * ss(.25f, .15f, p.z) + .0018f * vn(p * 90) + .0022f * std::sin(p.z * 190 + 2 * vn(p * 20)); put(d3 * .85f, M_THROAT, p.z, 0); put(ell(p, V(0, 0, .006f), V(.075f, .075f, .024f)), M_THROAT, -.05f, 0); }
    for (int g = 0; g < 3; g++) { int nT = 20 - g * 3; float z0 = .232f - g * .055f, R0 = .101f - g * .016f, st = 2 * PIE / nT, k = std::remainder(a - g * .5f * st, st), jit = h1((int)std::lround((a - g * .5f * st) / st), g, 6); float c = std::cos(k) * rho, s = std::sin(k) * rho; V q(s, R0 - c, p.z - z0); float L = (.040f - .007f * g) * (.75f + .5f * jit); float d = cap(q, V(0, -.004f, 0), V(0, L, -.010f - .010f * jit), .0066f, .0011f); put(d * .9f, M_BONE, cl(q.y / L), 0); }
    // The tongue and its clapper.
    { V t0(0, -.010f, .01f), t1(0, -.016f, .20f), t2(0, -.012f, .335f); float d = smin(cap(p, t0, t1, .030f, .019f), cap(p, t1, t2, .019f, .013f), .02f); if (fine) d -= .0026f * std::sin(p.z * 150) + .001f * vn(p * 100); put(d, M_THROAT, p.z, 1); V k = p - V(0, -.012f, .362f); float kn = smin(sph(k, V(0), .036f), sph(k, V(0, 0, .034f), .017f), .014f); if (fine) kn -= .0014f * vn(p * 70) + .0022f * gauss(k.z + .004f, .004f); put(kn, M_BRONZE, .5f, 2); }
  }
  // What it carries: a length of somebody's rope, a tooth, shells.
  for (int k = 0; k < 2; k++) { float z0 = -.86f - .045f * k, R0 = bodyR(z0) + .004f; V q(p.x / flat(z0), p.z - z0 - .16f * p.y, p.y); float tw = std::atan2(p.y, p.x) * 22 + k * 2, d = torus(q, R0, .0082f) - (fine ? .0020f * std::sin(tw + 260 * q.y) : 0); put(d * .85f, M_ROPE, std::sin(tw + 260 * q.y), 0); }
put(cap(p, V(.136f, .014f, -.90f), V(.146f, -.052f, -.885f), .0125f, .0012f), M_BONE, .8f, 0);
  for (const Barn &b : BARN) { V q = p - b.c; float l = len(q); if (l > b.r * 3) continue; V n = norm(V(b.c.x, b.c.y, b.c.z > 0 ? -.02f : 0)); float h = dot(q, n), rr = std::sqrt(std::max(0.f, l * l - h * h)); float cone = std::max((rr - (b.r - h * .45f)) * .85f, std::fabs(h) - b.r * .8f); cone = std::max(cone, -std::max(rr - b.r * .38f, b.r * .35f - h)); if (fine) cone += .0010f * std::cos(std::atan2(dot(q, cross(n, V(0, 0, 1))), q.z) * 9); put(cone, M_SHELL, cl(h / b.r), 0); }

  if (o) {
    o->d = best; o->m = mat; o->a = A; o->b = Bq; std::memset(W, 0, sizeof W);
    if (p.z < .0f || mat == M_ROPE) spine(p.z, W); else W[HEAD] = 1;
    if (p.z > -.10f && p.z < .0f) { float k = ss(-.10f, .0f, p.z); for (int i = 0; i < 14; i++) W[i] *= 1 - k; W[HEAD] = k; }
    if (mat == M_FIN && std::fabs(p.x) > .085f && p.z > -.48f && p.z < -.2f) { float k = ss(.085f, .13f, std::fabs(p.x)); for (float &x : W) x *= 1 - k; W[p.x > 0 ? FINL : FINR] = k; }
    if (p.z > .10f && mat != M_THROAT && !(mat == M_BRONZE && Bq == 2)) { float k = ss(.10f, .36f, p.z) * .9f; float c = std::cos(a), s = std::sin(a); float q[4] = {std::max(0.f, s), std::max(0.f, -c), std::max(0.f, -s), std::max(0.f, c)}, t = 0; for (float &x : q) { x = x * x; t += x; } W[HEAD] = 1 - k; for (int i = 0; i < 4; i++) W[PETU + i] = k * q[i] / t; }
    if ((mat == M_THROAT && Bq == 1) || (mat == M_BRONZE && Bq == 2)) { std::memset(W, 0, sizeof W); float k = ss(.03f, .16f, p.z), e = ss(.20f, .34f, p.z); W[HEAD] = 1 - k; W[TONG] = k * (1 - e); W[KNOB] = k * e; }
    std::memcpy(o->w, W, sizeof W);
  }
  return best;
}

static Skin paint(V p, V n, const Out &o, float cav, float ao) {
  float g1_ = fbm(p * 7, 4), g2 = fbm(p * 26 + V(3), 3), g3 = vn(p * 90); float a = std::atan2(p.y, p.x); Skin k{V(.2f), .5f, 0};
  switch (o.m) {
    case M_SKIN: { // back like wet slate and bottle glass, belly like tallow, a broken pattern between
      V top = mix(rgb(0x3a5048), rgb(0x16252a), cl(.5f + 1.3f * g1_)), low = mix(rgb(0xb8ab87), rgb(0x9d9a7c), cl(.5f + g2)); float b = o.a; V c = mix(top, low, ss(.15f, .85f, b + .28f * g1_));
      Cell s = vor(V(p.x, p.y, p.z * .62f) * 15); float spot = ss(.44f, .30f, s.a + .10f * g2) * (1 - ss(.35f, .8f, b)); c = mix(c, rgb(0x8a7a3e), spot * .60f); c = mix(c, rgb(0x1a2422), ss(.24f, .12f, s.a) * spot * .7f); c = mix(c, rgb(0x141a18), ss(.3f, .95f, o.b) * .5f);
      c = mix(c, rgb(0x7c4a48), ss(-.05f, -.5f, cav) * .42f); c = c * (1 + .22f * cav + .16f * g3); c = mix(c, rgb(0x8a5a52), gauss(p.z + .12f, .09f) * ss(.05f, .07f, std::fabs(p.x)) * .38f); float line = gauss(p.y - bodyR(p.z) * .10f, .010f); c = mix(c, rgb(0xb7b893), line * .30f * (p.z < -.1f));
      k.c = c * 1.05f; k.r = .30f + .14f * g2 + .10f * std::max(0.f, -cav); break; }
    case M_BRONZE: { if (o.b == 2) { k.c = mix(rgb(0xd8cfc4), rgb(0xb8a4a8), cl(.5f + g1_ + n.y * .3f)); k.r = .14f; break; } float in = o.b < .5f ? 1.f : 0.f, band = .5f + .5f * std::sin((3.1f * std::pow(cl(o.a), .8f) - a / (2 * PIE)) * 25.f + 2 * g1_), weed = ss(.02f, .42f, fbm(p * 5 + V(9), 3) + .3f * g2 - .3f * cav) * (1 - in);
      V c = mix(rgb(0xc8ab80), rgb(0x8d4f38), cl(.15f + .75f * band + .5f * g1_) * .85f); c = mix(c, rgb(0xe6d6ba), ss(.05f, .6f, cav) * .6f); c = mix(c, rgb(0x34463a), weed * .75f); if (in > 0) c = mix(rgb(0xc77b6c), rgb(0x8a3c40), ss(.95f, .45f, o.a) + .3f * g2); k.c = c * (1 + .12f * g3 + .2f * std::min(0.f, cav)); k.r = in > 0 ? .20f : mix(.42f, .75f, weed); break; }
    case M_FIN: { float t = o.b; V c = mix(rgb(0x20332c), mix(rgb(0x7d5a44), rgb(0xb06a4c), cl(.5f + g1_)), ss(.15f, .95f, t)); c = mix(c, rgb(0x141d19), o.a * .55f); k.c = c * (1 + .18f * g2); k.r = .32f; break; }
    case M_PIT: k.c = rgb(0x8fd6cf); k.r = .16f; break;
    case M_THROAT: { V c = mix(rgb(0x8f4a48), rgb(0x5a2428), ss(.20f, .02f, p.z)); if (o.b == 1) c = mix(rgb(0xa0605a), rgb(0x6d3438), cl(.5f + g1_)); c = mix(c, rgb(0xc79084), ss(.1f, .6f, cav) * .5f); k.c = c * (1 + .25f * cav); k.r = .24f; break; }
    case M_BONE: { k.c = mix(rgb(0x6d5736), rgb(0xd9cda6), ss(.05f, .75f, o.a)) * (1 + .15f * g3); k.r = .34f; break; }
    case M_SHELL: { k.c = mix(rgb(0x7f7a68), rgb(0xc9c2a8), ss(.1f, .9f, o.a)) * (1 + .2f * g3); k.r = .86f; break; }
    case M_ROPE: { k.c = mix(rgb(0x3d2f1c), rgb(0x86704a), cl(.5f + .5f * o.a)) * (.85f + .3f * g2); k.r = .93f; break; }
  }
  k.c = V(cl(k.c.x), cl(k.c.y), cl(k.c.z)); k.r = cl(k.r, .08f, 1); (void)n; (void)ao; return k;
}
