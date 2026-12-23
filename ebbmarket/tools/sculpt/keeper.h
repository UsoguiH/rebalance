// The Drain Keeper: what is left of the baths' plumbing, stood up. A boiler for a chest, tiled shoulders, arms of pipe,
// a drain grate for a face under a sluice wheel, and a beard of chain. In his right hand he holds the chain of the plug.
// Sculpted from the waist up at 1 : 2.5, facing +z, his own left is +x.
#pragma once
#include "sdf.h"
enum { HIPS, SPINE, CHEST, NECK, HEAD, CROWN, HATCH, WHEEL, CLAVL, ARML, FOREL, HANDL, FINGL, TIPL, THUMBL, CLAVR, ARMR, FORER, HANDR, FINGR, BEARD, BEARD2, HANGL, HANGR, NB };
static const char *BONE[NB] = {"Hips", "Spine", "Chest", "Neck", "Head", "Crown", "Hatch", "Wheel", "ClavL", "ArmL", "ForeL", "HandL", "FingL", "TipL", "ThumbL", "ClavR", "ArmR", "ForeR", "HandR", "FingR", "Beard", "Beard2", "HangL", "HangR"};
enum { M_SKIN, M_IRON, M_BRASS, M_GLOW, M_TILE, M_MORTAR, M_WEED, M_STONE, M_DARK, M_SHELL, NM };
struct Out { float d = 1e9f; int m = 0; float w[NB]; V q; float a = 0, b = 0; };
struct Skin { V c; float r, m; };
#define PIE 3.14159265f
static const V shL(.470f, 1.180f, .000f), elL(.690f, .800f, .090f), wrL(.640f, .420f, .330f);
static inline V mir(V a) { return {-a.x, a.y, a.z}; }
static const V hC(0, 1.500f, .185f);                                     // head
static const Frame HD = frame(hC, V(0, 1, .22f), V(0, -.22f, 1));
static const V hatchC(0, .985f, .300f);
static const V hd = norm(wrL - elL);
static const V palmN0(-.75f, -.35f, -.45f), palmN = norm(palmN0 - hd * dot(palmN0, hd));
static const Frame HL = {wrL, palmN, cross(hd, palmN), hd};             // x: palm side, y: thumb side, z: fingers
static const float HS = 1.55f;                                            // his hands are far too big for him
static inline float rpipe(V p, V a, V b, float r, float fl = 1.45f, int n = 2) { // a pipe with flanged joints
  V d = b - a; float L = len(d), t = dot(p - a, d) / L, c = cl(t, 0, L); V q = p - a - d * (c / L); float rad = len(q), e = std::max(rad - r, std::max(-t, t - L));
  for (int i = 0; i < n; i++) { float at = n == 1 ? L * .5f : L * (.10f + .80f * i / (n - 1)); e = std::min(e, std::max(rad - r * fl, std::fabs(t - at) - r * .20f)); }
  return e;
}
static inline float bolts(V q, float R, int n, float r, float h) { float a = std::atan2(q.z, q.x), st = 2 * PIE / n, k = std::remainder(a, st), rho = std::sqrt(q.x * q.x + q.z * q.z); V b(std::cos(k) * rho - R, q.y, std::sin(k) * rho); return std::max(std::max(std::fabs(b.x) * .866f + std::fabs(b.z) * .5f, std::fabs(b.z)) - r, std::fabs(b.y) - h); }
/** One link of a hanging chain, y down the chain; links turn a quarter each time. */
static float chain(V q, float len_, float R, float *id = nullptr) { // q.y from 0 down to -len_
  float pitch = R * 2.55f, k = std::floor(-q.y / pitch), best = 9; for (int i = -1; i <= 1; i++) { float j = k + i; if (j < 0 || (j + 1) * pitch > len_ + pitch * .5f) continue; float y = q.y + (j + .5f) * pitch; bool odd = ((int)j) & 1; float u = odd ? q.x : q.z, v = odd ? q.z : q.x; float s = std::max(0.f, std::fabs(y) - R * .75f), e = std::sqrt(u * u + s * s) - R * .72f, d = std::sqrt(e * e + v * v) - R * .30f; if (d < best) { best = d; if (id) *id = j; } }
  return best;
}
static inline float hsTile(float a, float b, float s) { return h1((int)std::floor(a), (int)std::floor(b), (int)s); }

static float keeper(V p, bool fine, Out *o) {
#ifdef LIFT
  p.y -= LIFT;
#endif
  float best = 9; int mat = M_IRON, bone = CHEST, bone2 = -1; float A = 0, B = 0, bw = 0; V Q;
  auto put = [&](float d, int m, int bn, float a = 0, float b = 0, int b2 = -1, float w2 = 0) { if (d < best) { best = d; mat = m; bone = bn; A = a; B = b; bone2 = b2; bw = w2; } };
  float L = p.x >= 0 ? 1.f : -1.f; V s(std::fabs(p.x), p.y, p.z); auto LR = [&](int l, int r) { return p.x >= 0 ? l : r; };
  float rough = fine ? .0016f * fbm(p * 34, 3) : 0, pits = fine ? .0030f * ss(.25f, .6f, fbm(p * 22 + V(5), 3)) : 0;
  // --- Belly: a stack of pipes bound together, going down into the well.
  if (p.y < .80f) { float a = std::atan2(p.z, p.x); for (int i = 0; i < 9; i++) { float t = i / 9.f * 2 * PIE + .2f, R = i % 2 ? .165f : .205f, r = i % 3 ? .058f : .076f; V c(std::cos(t) * R, 0, std::sin(t) * R * .86f); float y = p.y; V a0(c.x * .95f, -.30f, c.z * .95f), a1(c.x, .30f + .06f * std::sin(i * 2.f), c.z), a2(c.x * 1.12f, .80f, c.z * 1.1f + .02f); float k = ss(.10f, .55f, y); put(rpipe(p, a0, a1, r, 1.28f, 2) + pits - rough, i % 4 == 1 ? M_BRASS : M_IRON, HIPS, i, 0, SPINE, k); put(rpipe(p, a1, a2, r, 1.3f, 1) + pits - rough, i % 4 == 1 ? M_BRASS : M_IRON, SPINE, i, 0, CHEST, ss(.45f, .75f, y) * .6f); put(sph(p, a1, r * 1.18f) - rough, i % 4 == 1 ? M_BRASS : M_IRON, SPINE, i, 0, HIPS, .5f); } (void)a; }
  // Two iron bands round them.
  for (float y : {.16f, .56f}) { V q(p.x, p.y - y, p.z * 1.1f); float e = std::max(std::fabs(std::sqrt(q.x * q.x + q.z * q.z) - .278f) - .014f, std::fabs(q.y) - .036f); put(e * .9f - rough, M_IRON, y < .3f ? HIPS : SPINE, 0, 1); put(bolts(V(q.x, q.z == 0 ? 0 : 0, q.z), .294f, 14, .016f, .5f) > 0 ? 9 : 9, M_IRON, SPINE); }
  // --- Chest: a boiler lying on its back, riveted, dented.
  { V q = p - V(0, .990f, .0f); float dent = .018f * gauss(len(q - V(-.22f, .06f, .26f)), .11f) + .014f * gauss(len(q - V(.27f, -.14f, .16f)), .09f); V e(q.x / 1.16f, q.y, q.z); float h = std::sqrt(e.x * e.x + e.z * e.z), top = std::fabs(q.y + .01f * 0) - .235f; float d = smax(h - .292f, top, .15f) + dent; if (fine) { d -= rough - pits; } put(d, M_IRON, CHEST, 0, 2);
    for (float y : {-.165f, .0f, .165f}) { float hh = std::max(std::fabs(h - .296f + .02f * ss(.1f, .24f, std::fabs(y))) - .010f, std::fabs(q.y - y) - .024f); put(hh - rough, M_IRON, CHEST, 0, 3); float a = std::atan2(e.z, e.x), k = std::remainder(a, 2 * PIE / 34) * .30f; put(len(V(k, (q.y - y), h - .306f + .02f * ss(.1f, .24f, std::fabs(y)))) - .0115f, M_IRON, CHEST, 1, 3); } }
  // The hatch over his heart: a round door with a hand wheel; behind it, something still warm.
  { V q = p - hatchC; V u(q.x, q.z, q.y); float R = std::sqrt(q.x * q.x + q.y * q.y); put(std::max(std::fabs(R - .150f) - .022f, std::fabs(q.z + .02f) - .050f) - rough, M_BRASS, CHEST, 0, 4); put(bolts(V(q.x, q.z - .034f, q.y), .150f, 12, .012f, .012f), M_IRON, CHEST, 1); 
    put(std::max(R - .128f, std::fabs(q.z + .035f) - .012f), M_GLOW, CHEST, R, 0);                                            // glass and fire inside
    float door = std::max(R - .126f, std::fabs(q.z - .012f - .020f * (1 - R * R * 60)) - .012f); for (int i = 0; i < 6; i++) { float a = i / 6.f * 2 * PIE + .26f; V c(std::cos(a) * .080f, std::sin(a) * .080f, 0); door = std::max(door, -(cap(V(q.x, q.y, 0), c * .72f, c * 1.22f, .0135f, .0135f))); } if (fine) door -= rough + .003f * gauss(R - .112f, .006f); put(door, M_BRASS, HATCH, R, 5); (void)u;
    V w(q.x, q.z - .072f, q.y); put(torus(w, .082f, .0125f), M_IRON, WHEEL, 0, 1); { float a = std::atan2(q.y, q.x), k = std::remainder(a, 2 * PIE / 5); V c(std::cos(k) * R, w.y, std::sin(k) * R); put(cap(c, V(0, 0, 0), V(.080f, 0, 0), .010f, .008f), M_IRON, WHEEL); } put(cyl(w, .022f, .020f, .006f), M_BRASS, WHEEL); put(cyl(V(q.x, q.z - .045f, q.y), .012f, .034f), M_IRON, HATCH); }
  // Pipes over the chest: they leave the boiler, go round the ribs and come back under the arms.
  for (int i = 0; i < 3; i++) { float y = 1.115f - i * .105f, r = .026f; V a(.170f, y, .285f - .012f * i), b(.300f, y - .02f, .215f), c(.375f, y - .05f, .06f), d(.33f, y - .04f, -.14f); float e = std::min(rpipe(s, a, b, r, 1.35f, 1), std::min(rpipe(s, b, c, r, 1.35f, 1), rpipe(s, c, d, r, 1.35f, 1))); e = std::min(e, std::min(sph(s, b, r * 1.22f), sph(s, c, r * 1.22f))); put(e - rough + pits * .5f, i == 1 ? M_BRASS : M_IRON, CHEST, i, 6); }
  // --- Shoulders and back: a yoke of wall that came away with him, still tiled.
  { V q = p - V(0, 1.225f, -.045f); q.y += .30f * q.x * q.x; float bx = box(q, V(.485f, .115f, .235f), .05f); bx = smax(bx, -(ell(p, V(0, 1.43f, .20f), V(.20f, .19f, .22f))), .04f); float brk = .030f * vn(p * 6.5f) + .020f * vn(p * 14); float outer = std::max(std::fabs(q.x) - .43f, -(q.z + .16f)) + .0f; (void)outer; bx += std::max(0.f, brk) * ss(.36f, .48f, s.x + .3f * std::fabs(vn(p * 3)));
    // tiles on whatever faces front and up
    float T = .054f; bool top = std::fabs(q.y - .115f) < std::fabs(q.z - .235f); float u = p.x / T, v = (top ? p.z : p.y) / T; float gone = h1((int)std::floor(u), (int)std::floor(v), top ? 7 : 3), fu = std::fabs(u - std::floor(u) - .5f), fv = std::fabs(v - std::floor(v) - .5f), edge = std::max(fu, fv); float lost = vn(p * 4.2f + V(3)) * .5f + gone * .6f; bool tile = lost < .44f && (q.z > -.20f);
    if (fine) { bx -= tile ? .0075f * ss(.475f, .435f, edge) + .0014f * (h1((int)std::floor(u), (int)std::floor(v), 11) - .5f) * 2 : .006f * fbm(p * 26, 3) - .003f; } put(bx, tile && edge < .455f ? M_TILE : M_MORTAR, CHEST, h1((int)std::floor(u), (int)std::floor(v), 5), h1((int)std::floor(u * .5f), (int)std::floor(v), 9)); }
  // Broken standpipes out of the back, some still dripping.
  { static const V S0[5] = {V(.16f, 1.28f, -.18f), V(-.12f, 1.28f, -.20f), V(.32f, 1.22f, -.14f), V(-.30f, 1.22f, -.12f), V(.03f, 1.28f, -.22f)}, S1[5] = {V(.22f, 1.80f, -.30f), V(-.17f, 1.66f, -.33f), V(.42f, 1.55f, -.24f), V(-.43f, 1.70f, -.22f), V(.05f, 1.93f, -.36f)}; for (int i = 0; i < 5; i++) { float r = .040f - .004f * i; float e = rpipe(p, S0[i], S1[i], r, 1.32f, 2); V d = norm(S1[i] - S0[i]); float t = dot(p - S1[i], d); e = std::max(e, t + .012f * std::sin(std::atan2(p.x - S1[i].x, p.z - S1[i].z) * 3 + i)); e = std::max(e, -(std::max(cap(p, S0[i], S1[i] + d * .1f, r * .74f, r * .74f), -t - .12f))); put(e - rough + pits, i == 1 || i == 4 ? M_BRASS : M_IRON, CHEST, i, 7); } }
  // --- Neck and head.
  { V a(0, 1.26f, .02f), b(0, 1.47f, .12f); float t = cl(along(p, a, b)); float e = cap(p, a, b, .085f, .075f); if (fine) e -= .010f * std::pow(std::fabs(std::sin(t * PIE * 5)), .6f) - .005f; put(e, M_DARK, NECK, t, 0, t > .5f ? HEAD : CHEST, std::fabs(t - .5f)); for (float x : {-.09f, .09f}) put(rpipe(p, V(x, 1.24f, .10f), V(x * .8f, 1.42f, .16f), .017f, 1.4f, 1), M_BRASS, NECK, 0, 0, HEAD, .3f); }
  { V q = HD.in(p); float R = std::sqrt(q.x * q.x + q.y * q.y * .92f); // a cowl of cast iron, deep, and at its end the grate
    float cowl = smax(ell(q, V(0, .015f, -.035f), V(.182f, .205f, .205f)), q.z - .118f, .02f); cowl = smax(cowl, -std::max(R - .136f, -q.z + .015f), .012f); if (fine) cowl -= rough - pits; put(cowl, M_IRON, HEAD, 0, 8); put(std::max(std::fabs(R - .152f) - .024f, std::fabs(q.z - .112f) - .018f) - rough, M_BRASS, HEAD, 0, 9); { float a = std::atan2(q.y, q.x), k = std::remainder(a + .2f, 2 * PIE / 10) * .152f; put(len(V(k, R - .152f, q.z - .130f)) - .0115f, M_IRON, HEAD, 1); }
    // The grate: bars that meet in the middle like a drain's, two of them bent apart where he looks out.
    float gr = 9; for (int i = 0; i < 7; i++) { float x = (i - 3) * .040f, bend = (i == 2 ? -1.f : i == 4 ? 1.f : 0) * .012f * gauss(q.y - .035f, .035f); gr = std::min(gr, std::max(std::max(std::fabs(q.x - x - bend) - .0085f, std::fabs(q.z - .098f - .02f * (1 - R * R * 50)) - .010f), R - .140f)); } gr = std::min(gr, std::max(std::max(std::fabs(q.y + .048f) - .010f, std::fabs(q.z - .096f - .02f * (1 - R * R * 50)) - .011f), R - .140f)); put(gr - rough * .6f, M_IRON, HEAD, 0, 10);
    put(std::max(R - .139f, std::fabs(q.z - .020f) - .010f), M_DARK, HEAD); for (float x : {-.058f, .058f}) put(sph(q, V(x, .036f, .062f), .0290f), M_GLOW, HEAD, 0, 1);
    // Jaw: a scuttle that hangs under the grate, and the beard of chain from it.
    float jaw = smax(ell(q, V(0, -.165f, .045f), V(.120f, .070f, .095f)), -ell(q, V(0, -.125f, .070f), V(.100f, .060f, .085f)), .01f); put(jaw - rough + pits, M_IRON, HEAD, 0, 11); }
  // Crown: a sluice wheel, set flat on his head like a halo that slipped.
  { static const Frame CR = frame(HD.out(V(0, .150f, -.075f)), norm(V(.10f, .93f, -.42f)), V(0, 0, 1)); V q = CR.in(p); float d = torus(V(q.x, q.y, q.z), .235f, .0205f); if (fine) d -= rough + .0025f * std::cos(std::atan2(q.z, q.x) * 26); put(d, M_BRASS, CROWN, 0, 1); float a = std::atan2(q.z, q.x), rho = std::sqrt(q.x * q.x + q.z * q.z), k = std::remainder(a, 2 * PIE / 6); V c(std::cos(k) * rho, q.y, std::sin(k) * rho); put(cap(c, V(.03f, 0, 0), V(.232f, 0, 0), .017f, .0125f) - rough, M_BRASS, CROWN); put(cyl(q, .046f, .034f, .012f) - rough, M_IRON, CROWN); put(cyl(q - V(0, -.06f, 0), .022f, .07f), M_IRON, HEAD); put(cyl(q - V(0, .045f, 0), .024f, .016f, .004f), M_BRASS, CROWN); }
  // Beard: nine lengths of chain, longest in the middle.
  for (int i = 0; i < 9; i++) { float t = (i - 4) / 4.f, x = t * .115f, z = .305f - .055f * t * t + (i % 2 ? .014f : 0), top = 1.345f + .018f * t * t, l = .37f - .17f * std::fabs(t) + .05f * std::sin(i * 2.3f); V q(p.x - x - .03f * t * cl((top - p.y) / l), p.y - top, p.z - z - .025f * cl((top - p.y) / l)); if (q.y > .05f || q.y < -l - .08f || std::fabs(q.x) > .06f || std::fabs(q.z) > .06f) { if (std::fabs(q.x) < .1f && std::fabs(q.z) < .1f) put(std::max(.018f, std::max(q.y - .05f, -l - .08f - q.y)), M_IRON, BEARD); continue; } float id = 0, d = chain(q, l, .0185f); (void)id; float k = cl(-q.y / l); put(d * .95f, i == 4 || i == 1 ? M_BRASS : M_IRON, k > .5f ? BEARD2 : BEARD, 0, 12, k > .5f ? BEARD : k < .12f ? HEAD : BEARD2, k > .5f ? ss(.8f, .5f, k) * .5f : ss(.2f, .5f, k) * .5f); }

  // --- Arms.
  { V sh = shL, el = elL, wr = wrL; int CB = LR(CLAVL, CLAVR), UB = LR(ARML, ARMR), FB = LR(FOREL, FORER), HB = LR(HANDL, HANDR);
    // Ball valves for joints.
    { V ax = norm(V(.85f, .30f, .25f)); Frame f = frame(sh, ax, V(0, 1, 0)); V q = f.in(s); put(sph(q, V(0), .108f) - rough + pits, M_IRON, UB, 0, 13); put(cyl(q, .118f, .026f, .006f) - rough, M_BRASS, UB, 0, 1); put(bolts(q - V(0, .030f, 0), .098f, 10, .012f, .012f), M_IRON, UB, 1); put(cyl(q - V(0, .105f, 0), .050f, .024f, .006f), M_BRASS, UB); put(bolts(q - V(0, .132f, 0), .0f, 1, .024f, .014f), M_IRON, UB); }
    V d = norm(el - sh); Frame U = frame(sh, d, V(0, 0, 1)); float Lu = len(el - sh); // upper arm: three pipes round a thicker one
    for (int i = 0; i < 4; i++) { float a = i * 2.094f + .5f; V c = i == 3 ? V(0) : V(std::cos(a) * .058f, 0, std::sin(a) * .058f); float r = i == 3 ? .046f : i == 1 ? .040f : .034f; put(rpipe(U.in(s), c + V(0, .07f, 0), c * .85f + V(0, Lu - .06f, 0), r, 1.32f, i == 3 ? 1 : 2) - rough + pits, i == 1 ? M_BRASS : M_IRON, UB, i, 6); }
    { V q = U.in(s) - V(0, Lu * .5f, 0); put(std::max(std::fabs(std::sqrt(q.x * q.x + q.z * q.z) - .102f) - .010f, std::fabs(q.y) - .026f) - rough, M_IRON, UB, 0, 3); }
    { V ax = norm(cross(el - sh, wr - el)); Frame f = frame(el, ax, d); V q = f.in(s); put(cyl(q, .083f, .080f, .018f) - rough + pits, M_IRON, FB, 0, 13); put(cyl(q, .058f, .100f, .008f) - rough, M_BRASS, UB); put(bolts(V(q.x, std::fabs(q.y) - .100f, q.z), .038f, 6, .009f, .010f), M_IRON, UB, 1); put(sph(q, V(0), .092f), M_IRON, FB, 0, 13); }
    Frame F = frame(el, hd, V(0, 1, 0)); float Lf = len(wr - el); V f = F.in(s); // forearm: a drum of masonry and tile round a pipe
    put(rpipe(f, V(0, .06f, 0), V(0, Lf - .01f, 0), .048f, 1.4f, 2) - rough, M_IRON, FB, 0, 6);
    { float rr = std::sqrt(f.x * f.x + f.z * f.z), a = std::atan2(f.z, f.x), R = mix(.112f, .132f, ss(.10f, .34f, f.y)) + .010f * std::sin(a * 3 + 1), dr = std::max(rr - R, std::fabs(f.y - .245f) - .150f - .022f * std::sin(a * 4 + L) - .016f * vn(V(a * 3, L * 4, 2))); dr = smax(dr, std::max(rr - R, std::fabs(f.y - .245f) - .16f), .03f); float T = .050f, u = a * .124f / T, v = f.y / T; float gone = h1((int)std::floor(u), (int)std::floor(v), L > 0 ? 21 : 22), fu = std::fabs(u - std::floor(u) - .5f), fv = std::fabs(v - std::floor(v) - .5f), edge = std::max(fu, fv); bool tile = gone * .6f + .5f * vn(p * 5) < .42f && rr > R - .03f; if (fine) dr -= tile ? .0070f * ss(.475f, .430f, edge) : .006f * fbm(p * 26, 3) - .004f; put(dr * .9f, tile && edge < .455f ? M_TILE : M_MORTAR, FB, h1((int)std::floor(u), (int)std::floor(v), 5), h1((int)std::floor(u), (int)std::floor(v * .5f), 9));
      for (float y : {.115f, .375f}) { put(std::max(std::fabs(rr - R - .006f) - .009f, std::fabs(f.y - y) - .017f) - rough, M_IRON, FB, 0, 3); float k = std::remainder(a, 2 * PIE / 12) * R; put(len(V(k, f.y - y, rr - R - .015f)) - .0095f, M_IRON, FB, 1, 3); } }
    put(cyl(f - V(0, Lf - .005f, 0), .062f, .026f, .008f) - rough, M_BRASS, HB, 0, 1); (void)CB;
    auto puth = [&](float d, int m, int bn, float a = 0, float b = 0, int b2 = -1, float w2 = 0) { put(d * HS, m, bn, a, b, b2, w2); };
    // Hands. Left open, right closed round the chain.
    V q = HL.in(s) * (1 / HS); bool open = p.x >= 0;
    { V b = q - V(-.004f, 0, .085f); float pm = box(b, V(.036f, .088f, .072f), .022f); if (fine) pm -= rough - pits; puth(pm, M_IRON, HB, 0, 14); puth(cyl(V(b.y, b.x + .040f, b.z), .040f, .010f, .004f), M_BRASS, HB); }
    if (q.z > -.05f && len(q) < .5f) for (int i = 0; i < 4; i++) { float y = (i - 1.5f) * .046f, k = open ? 1.f : 0.f, r = .0215f - (i == 3 ? .002f : 0), l1 = .092f, l2 = .078f, l3 = .062f; float c1 = open ? .32f : 1.45f, c2 = open ? .55f : 1.55f, c3 = open ? .55f : .9f; float t = c1; V a(-.004f, y, .158f), b = a + V(std::sin(t) * l1, (open ? (i - 1.5f) * .010f : 0), std::cos(t) * l1); t += c2; V c = b + V(std::sin(t) * l2, (open ? (i - 1.5f) * .006f : 0), std::cos(t) * l2); t += c3; V e = c + V(std::sin(t) * l3, 0, std::cos(t) * l3); (void)k;
      int f1 = open ? FINGL : FINGR, f2 = open ? TIPL : FINGR; puth(rpipe(q, a, b, r, 1.28f, 2) - rough, i % 2 ? M_BRASS : M_IRON, f1, i, 6); puth(sph(q, a, r * 1.32f), M_IRON, HB); puth(sph(q, b, r * 1.30f), M_IRON, f1); puth(rpipe(q, b, c, r * .94f, 1.25f, 1) - rough, i % 2 ? M_IRON : M_BRASS, f1, i, 6, f2, .5f); puth(sph(q, c, r * 1.22f), M_IRON, f2); puth(cap(q, c, e, r * .95f, r * .45f) - rough, M_IRON, f2, 0, 15); }
    { V a(.010f, .085f, .060f), b = open ? V(.055f, .150f, .110f) : V(.070f, .105f, .110f), c = open ? V(.115f, .165f, .165f) : V(.110f, .050f, .140f); int tb = open ? THUMBL : HANDR; puth(rpipe(q, a, b, .025f, 1.25f, 1) - rough, M_BRASS, tb); puth(sph(q, b, .032f), M_IRON, tb); puth(cap(q, b, c, .025f, .012f) - rough, M_IRON, tb, 0, 15); puth(sph(q, a, .034f), M_IRON, HB); }
    // Chain hung from the elbow and the shoulder.
    int HG = LR(HANGL, HANGR); for (int i = 0; i < 3; i++) { V t0 = i == 0 ? V(.43f, 1.115f, .13f) : i == 1 ? V(.36f, 1.105f, .185f) : V(.47f, 1.11f, -.10f); float l = i == 0 ? .30f : i == 1 ? .19f : .36f; if (L < 0) l = .55f - l; V h = s - t0; if (std::fabs(h.x) < .07f && std::fabs(h.z) < .07f && h.y < .05f && h.y > -l - .1f) put(chain(h, l, .0170f), i ? M_IRON : M_BRASS, HG, 0, 12, CHEST, ss(-.10f, .0f, h.y) * .9f); else if (std::fabs(h.x) < .1f && std::fabs(h.z) < .1f) put(std::max(.02f, std::max(h.y - .05f, -l - .1f - h.y)), M_IRON, HG); }
  }
  // Weed over the shoulders and shells wherever the water stands.
  { float hang = 9; for (int i = 0; i < 16; i++) { float x = -.44f + i * .0585f + .02f * h1(i, 1, 40), z = .185f + .02f * h1(i, 2, 40), top = 1.245f - .30f * x * x, l = .07f + .17f * h1(i, 3, 40); if (std::fabs(x) < .17f) l *= .35f; V q(p.x - x - .012f * std::sin(p.y * 30 + i), p.y - top, p.z - z - .010f); float t = cl(-q.y / l); hang = std::min(hang, std::max(std::max(std::fabs(q.x) - .016f * (1 - t * .8f), std::fabs(q.z) - .0045f), std::max(q.y - .02f, -l - q.y))); } put(hang * .9f, M_WEED, CHEST, 0, 0); }
  { Cell c = vor(p * 24.f); float r = (.12f + .20f * ((c.id >> 5) & 7) / 7.f); if (((c.id >> 9) & 7) == 0 && best < .03f && (p.y < .75f || vn(p * 3) > .25f) && mat != M_GLOW && mat != M_TILE) { float d = best - .012f * ss(r + .12f, r * .5f, c.a) + .010f * ss(r * .55f, r * .25f, c.a); if (fine && c.a < r + .1f) { best = d; mat = M_SHELL; A = c.a / r; } } }

  if (o) { o->d = best; o->m = mat; o->a = A; o->b = B; std::memset(o->w, 0, sizeof o->w); o->w[bone] = 1; if (bone2 >= 0 && bone2 != bone) { o->w[bone] = 1 - bw; o->w[bone2] += bw; } }
  return best;
}

static Skin paint(V p, V n, const Out &o, float cav, float ao) {
  float g1_ = fbm(p * 5, 4), g2 = fbm(p * 19 + V(3), 3), g3 = vn(p * 70), dirt = ss(.12f, -.5f, cav), edge = ss(.10f, .6f, cav), run = ss(-.1f, .5f, fbm(V(p.x * 16, p.y * 2.2f, p.z * 16), 3)); Skin k{V(.2f), .5f, 0};
  float wet = ss(.55f, .1f, p.y + .1f * g1_);
  switch (o.m) {
    case M_IRON: { float rust = cl(.22f + 1.3f * g1_ + .55f * g2 + .35f * run + .3f * dirt - .7f * edge); V c = mix(rgb(0x3d4243), mix(rgb(0x3a2418), rgb(0x744326), cl(.5f + g2)), rust); c = mix(c, rgb(0x8f8a7e), edge * .65f); c = c * mix(1.f, .40f, dirt); c = mix(c, rgb(0xb9b39c), ss(.30f, .62f, fbm(p * 11 + V(8), 3)) * .45f * (1 - wet)); k = {c * (1 + .12f * g3), mix(.36f, .86f, rust), (1 - rust * .92f)}; break; }
    case M_BRASS: { float v = cl(ss(-.12f, .40f, g1_ + .45f * run + .25f * g2 - .5f * edge) * .9f + dirt * .5f); V c = mix(rgb(0xa87a34) * (1 + .35f * edge), mix(rgb(0x3b6f60), rgb(0x86aa92), cl(.5f + g2)), v); c = c * mix(1.f, .5f, dirt); k = {c, mix(.28f, .76f, v), 1 - v * .92f}; break; }
    case M_GLOW: { if (o.b == 1) { k = {rgb(0xffb765), .2f, 0}; } else { float h = ss(.13f, .0f, o.a) + .4f * g2; k = {mix(rgb(0x8a2f16), rgb(0xffc070), cl(h)), .3f, 0}; } break; }
    case M_TILE: { static const int C[6] = {0x2b5650, 0x2b5650, 0x4f8d86, 0xc6b792, 0xb4503a, 0x1d4247}; V c = rgb(C[(int)(o.b * 5.99f)]) * (.62f + .55f * o.a); float alg = ss(.0f, .42f, g1_ + .3f * run + .25f * g2); c = mix(c, rgb(0x232c17), alg * .7f); c = mix(c, rgb(0xd8d2c0), .5f * edge); c = c * mix(1.f, .55f, dirt); k = {c, mix(.16f, .72f, alg), 0}; break; }
    case M_MORTAR: { V c = mix(rgb(0x8c7c64), rgb(0x3d362b), cl(.4f + .9f * g1_)); Cell b = vor(V(p.x * 9, p.y * 15, p.z * 9)); if (g1_ > .02f) c = mix(c, rgb(0x7a4430), ss(.05f, .15f, b.b - b.a) * .6f); c = mix(c, rgb(0x2a331b), ss(.05f, .4f, g2 + .3f * run) * .5f); c = c * mix(1.f, .45f, dirt); k = {c * (1 + .2f * g3), .94f, 0}; break; }
    case M_WEED: k = {mix(rgb(0x222d14), rgb(0x56602a), cl(.5f + g2)) * (1 + .3f * g3), .38f, 0}; break;
    case M_DARK: k = {rgb(0x14120f) * (1 + .4f * g2), .55f, .2f}; if (p.y < 1.50f && o.a > 0) k = {mix(rgb(0x30241b), rgb(0x1a1511), dirt), .7f, 0}; break;
    case M_SHELL: k = {mix(rgb(0x1f1a14), mix(rgb(0xbab49c), rgb(0x8b8670), cl(.5f + g2)), ss(.35f, .65f, o.a)), .86f, 0}; break;
    default: break;
  }
  k.c = k.c * mix(1.f, .72f, wet); k.r = mix(k.r, k.r * .6f, wet); k.c = V(cl(k.c.x, .004f, .95f), cl(k.c.y, .004f, .95f), cl(k.c.z, .004f, .95f)); k.r = cl(k.r, .08f, 1); (void)n; (void)ao; return k;
}
