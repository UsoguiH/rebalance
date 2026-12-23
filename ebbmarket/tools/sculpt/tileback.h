// The Tileback: a stooped bath scavenger that wears a slab of broken mosaic floor on its back.
// Everything it is made of: flesh, then what it has strapped on. Sculpted in the stance it fights from.
#pragma once
#include "sdf.h"
enum { HIPS, SPINE, CHEST, NECK, HEAD, JAW, CLAVL, ARML, FOREL, HANDL, FINGL, TIPL, THUMBL, CLAVR, ARMR, FORER, HANDR, THIGHL, SHINL, FOOTL, TOEL, THIGHR, SHINR, FOOTR, TOER, SHELL, FLAPF, FLAPB, WEAPON, FINL, FINR, NB };
static const char *BONE[NB] = {"Hips", "Spine", "Chest", "Neck", "Head", "Jaw", "ClavL", "ArmL", "ForeL", "HandL", "FingL", "TipL", "ThumbL", "ClavR", "ArmR", "ForeR", "HandR", "ThighL", "ShinL", "FootL", "ToeL", "ThighR", "ShinR", "FootR", "ToeR", "Shell", "FlapF", "FlapB", "Weapon", "FinL", "FinR"};
enum { M_SKIN, M_HORN, M_GUM, M_EYE, M_LEATHER, M_BRASS, M_IRON, M_ENAMEL, M_CLOTH, M_ROPE, M_TILE, M_MORTAR, M_GLAZE, M_BARN, NM };

static const V hipJ(.165f, .640f, -.070f), knee(.285f, .385f, .150f), ankle(.262f, .105f, -.050f), toe(.300f, .034f, .095f);
static const V shol(.350f, 1.075f, .055f), elb(.545f, .805f, .000f), wri(.545f, .600f, .275f);
static const V shC(0, 1.075f, -.235f), shN = norm(V(0, .56f, -.83f));
static const Frame SH = frame(shC, shN, V(0, 1, .3f));
// Right hand: the pipe runs through the fist, square to the forearm.
static const V mir(V a) { return {-a.x, a.y, a.z}; }
static const V foreD = norm(wri - elb), pipeA = norm(V(.30f, .80f, .50f) - foreD * dot(V(.30f, .80f, .50f), foreD));
static const Frame HR = {wri, cross(pipeA, foreD), pipeA, foreD};                          // x: palm side (inward), y: along the pipe, z: fingers
static const V fistC = HR.out(V(-.040f, .0f, .078f));
static const Frame PIPE = frame(fistC, pipeA, foreD);
// Left hand: open, palm turned in and down.
static const V hL = norm(foreD + V(.05f, .16f, .02f)), nL0 = V(-.60f, -.62f, -.10f), nL = norm(nL0 - hL * dot(nL0, hL));
static const Frame HL = {wri, nL, cross(hL, nL), hL};                                       // x: palm side, y: thumb side, z: fingers
static const V headO(0, 1.150f, .300f);
static const Frame HD = {headO, V(1, 0, 0), norm(V(0, 1, .10f)), norm(V(0, -.10f, 1))};

struct Out { float d = 1e9f; int m = 0; float w[NB]; V q; float a = 0, b = 0; };
struct Acc { // flesh, blended; each piece also says which bone it belongs to
  float d = 1e9f; Out *o; Acc(Out *o) : o(o) {}
  void add(float x, float k, int bone, float share = 1) { d = d > 1e8f ? x : smin(d, x, k); if (o) o->w[bone] += share * std::exp(-std::max(x, -.06f) / .017f); }
};

/** Fingers of the open hand: three joints each, spread and hooked. */
struct Finger { V p[4]; float r[4]; };
static std::vector<Finger> OPEN, FIST; static Finger THUMB, FTHUMB;
static bool setup() {
  auto bend = [](V base, V h, V n, const float *l, const float *a, float r) { Finger f; f.p[0] = base; float t = 0; for (int i = 0; i < 3; i++) { t += a[i]; f.p[i + 1] = f.p[i] + (h * std::cos(t) + n * std::sin(t)) * l[i]; } f.r[0] = r; f.r[1] = r * .92f; f.r[2] = r * .80f; f.r[3] = r * .62f; return f; };
  for (int i = 0; i < 3; i++) { float s = (i - 1) * -1.f; V h = norm(hL + HL.y * (s * .20f)), b = HL.out(V(.002f, s * .040f, .098f - .010f * std::fabs(s))); float l[3] = {.064f - .006f * std::fabs(s), .050f, .040f}, a[3] = {.12f + .10f * i, .55f, .50f}; OPEN.push_back(bend(b, h, nL, l, a, .0225f)); }
  { float l[3] = {.052f, .046f, .036f}, a[3] = {.15f, .35f, .40f}; THUMB = bend(HL.out(V(.012f, .044f, .036f)), norm(hL * .62f + HL.y * .80f), norm(nL - HL.y * .3f), l, a, .024f); }
  for (int i = 0; i < 3; i++) { float s = (1 - i) * 1.f; V b = HR.out(V(-.004f, s * .042f, .098f)); float l[3] = {.052f, .052f, .036f}, a[3] = {.95f, 1.55f, 1.15f}; FIST.push_back(bend(b, HR.z, -HR.x, l, a, .0225f)); }
  { float l[3] = {.050f, .046f, .034f}, a[3] = {.55f, .75f, .60f}; FTHUMB = bend(HR.out(V(-.022f, .046f, .040f)), norm(HR.z * .8f + HR.y * .62f), norm(-HR.x - HR.y * .55f), l, a, .023f); }
  return true;
}
static const bool READY = setup();

static float claw(V p, const Finger &f, float L) { V d = norm(f.p[3] - f.p[2]), n = norm(cross(cross(d, f.p[2] - f.p[1]), d)); V a = f.p[3] - d * .006f, b = a + d * (L * .6f) - n * (L * .10f), c = b + d * (L * .45f) - n * (L * .32f); return smin(cap(p, a, b, f.r[3] * .80f, f.r[3] * .52f), cap(p, b, c, f.r[3] * .52f, .0012f), .006f); }

/** Head in its own frame: x left, y up, z out of the face. Returns flesh; the mouth is cut from it. */
static V hp;
static float headFlesh(V q, Acc *A, Out *o) {
  V s(std::fabs(q.x), q.y, q.z); float d;
  d = ell(s, V(0, .030f, .020f), V(.118f, .098f, .145f));                                                           // skull
  d = smin(d, ell(s, V(0, .085f, -.045f), V(.060f, .045f, .110f)), .05f);                                           // crown ridge
  d = smin(d, cap(s, V(.012f, .053f, .176f), V(.074f, .078f, .152f), .026f, .027f), .020f); d = smin(d, cap(s, V(.074f, .078f, .152f), V(.122f, .062f, .088f), .027f, .022f), .022f);                         // brow, angled down to the middle
  d = smin(d, ell(s, V(.098f, .004f, .098f), V(.038f, .034f, .052f)), .040f);                                       // cheekbone
  d = smin(d, ell(s, V(0, -.022f, .170f), V(.082f, .046f, .082f)), .045f);                                          // muzzle
  d = smin(d, cap(s, V(0, .030f, .168f), V(0, .004f, .232f), .026f, .030f), .024f);                                 // nose bridge
  d = smin(d, ell(s, V(.026f, -.002f, .232f), V(.020f, .016f, .022f)), .014f);                                      // nostril wings
  d = smin(d, cap(s, V(.085f, -.030f, .060f), V(.128f, .020f, -.030f), .050f, .040f), .05f);                        // jaw muscle
  return d;
}
/** Curve of the lips seen from above: how far forward the mouth sits at a given width. */
static inline float arcZ(float x) { return .236f - x * x * 13.5f; }
static float jawFlesh(V q) {
  V s(std::fabs(q.x), q.y, q.z); float d;
  d = cap(s, V(.108f, -.050f, .040f), V(.076f, -.118f, .140f), .040f, .034f);
  d = smin(d, cap(s, V(.076f, -.118f, .140f), V(.0f, -.124f, .206f), .034f, .034f), .03f);
  d = smin(d, ell(s, V(0, -.142f, .204f), V(.040f, .026f, .030f)), .025f);                                          // chin
  d = smin(d, ell(s, V(0, -.128f, .110f), V(.085f, .030f, .100f)), .04f);                                           // floor of the mouth
  return d;
}
/** Teeth: x along the arc, y up; big ones where it counts. */
static inline float lipUp(float ax) { float t = ax / .090f; return -.050f + .024f * gauss(ax - .050f, .020f) - .034f * t * t * t; }
static inline float lipLo(float ax) { float t = ax / .090f; return -.112f + .036f * t * t * t; }
static float teeth(V q, bool upper) {
  float ax = std::fabs(q.x), best = 1e9f; static const float X[2][7] = {{.010f, .026f, .044f, .060f, .072f, .080f, .085f}, {.009f, .024f, .042f, .058f, .070f, .079f, .084f}}, L[2][7] = {{.022f, .021f, .046f, .024f, .019f, .015f, .012f}, {.018f, .022f, .030f, .064f, .026f, .018f, .013f}};
  for (int i = 0; i < 7; i++) { float x = X[!upper][i], z = arcZ(x) - (upper ? .014f : .022f) - (i > 3 ? .002f * i : 0), l = L[!upper][i], j = (q.x > 0 ? 1.f : -1.f) * h1(i, upper, q.x > 0) * .006f; l *= .85f + .3f * h1(i, 3 + upper, q.x > 0); if (!upper && i == 0 && q.x > 0) l *= .45f; V a(x, upper ? lipUp(x) + .006f : lipLo(x) - .006f, z), b(x + j * .4f, a.y + (upper ? -l : l), z + (upper ? .002f : .010f + (i == 3 ? .016f : 0))); best = std::min(best, cap(V(ax, q.y, q.z), a, b, (i == 3 && !upper) || (i == 2 && upper) ? .0122f : .0082f, .0010f)); }
  return best;
}
static inline float mouthCut(V q) { // open, snarling: higher at the canines, pulled back at the corners
  float ax = std::fabs(q.x), up = lipUp(ax), lo = lipLo(ax), mid = (up + lo) * .5f, half = (up - lo) * .5f;
  float w = (std::fabs(q.y - mid) - half) * .86f, back = .075f - q.z, side = ax - .092f; return smax(smax(w, back, .03f), side, .010f);
}
static const V eyeC(.056f, .037f, .142f); static const float eyeR = .0265f;

/** Bare body, everything smooth blended. `fine` adds folds, veins and pores. */
static float flesh(V p, Out *o, float &mouth) {
  Acc A(o); V s(std::fabs(p.x), p.y, p.z); bool L = p.x > 0; auto B = [&](int l, int r) { return L ? l : r; };
  // Trunk.
  A.add(ell(s, V(0, .690f, -.060f), V(.190f, .130f, .150f)), .06f, HIPS);
  A.add(ell(s, V(0, .800f, .020f), V(.205f, .150f, .170f)), .07f, SPINE);                                            // gut
  A.add(ell(s, V(0, .985f, -.010f), V(.265f, .190f, .195f)), .08f, CHEST);
  A.add(ell(s, V(.115f, .985f, .135f), V(.120f, .080f, .070f)), .035f, CHEST);                                       // chest muscle
  A.add(cap(s, V(.300f, 1.030f, -.060f), V(.150f, .760f, -.100f), .080f, .060f), .05f, CHEST);                       // back muscle
  A.add(cap(s, V(.055f, 1.130f, .130f), V(.300f, 1.120f, .030f), .080f, .066f), .05f, B(CLAVL, CLAVR));              // neck to shoulder
  A.add(cap(s, V(0, 1.080f, .080f), V(0, 1.125f, .300f), .125f, .100f), .06f, NECK);
  A.add(cap(s, V(.052f, 1.010f, .200f), V(.092f, 1.085f, .330f), .026f, .022f), .03f, NECK);                         // cords of the neck
  // Arms: too big for it, as if it pulled itself about by them.
  { V a = shol, b = elb, c = wri, u = norm(b - a), f = norm(c - b);
    A.add(ell(s, a + V(.018f, .004f, .004f), V(.112f, .108f, .108f)), .045f, B(ARML, ARMR));
    A.add(cap(s, a, b, .078f, .058f), .03f, B(ARML, ARMR));
    A.add(ell(s, mix(a, b, .52f) + V(-.018f, -.002f, .046f), V(.050f, .092f, .056f)), .025f, B(ARML, ARMR));          // biceps
    A.add(ell(s, mix(a, b, .46f) + V(.022f, .004f, -.044f), V(.050f, .100f, .054f)), .025f, B(ARML, ARMR));           // triceps
    A.add(sph(s, b - f * .010f + V(.006f, 0, -.016f), .054f), .03f, B(FOREL, FORER), .8f);
    A.add(cap(s, b, c, .064f, .046f), .03f, B(FOREL, FORER));
    A.add(cap(s, b + f * .020f + V(.034f, .020f, .0f), b + f * .210f + V(.012f, .012f, 0), .058f, .026f), .03f, B(FOREL, FORER));
    A.add(cap(s, b + f * .030f + V(-.030f, -.012f, 0), b + f * .190f + V(-.010f, -.010f, 0), .050f, .026f), .03f, B(FOREL, FORER)); (void)u; }
  // Hands.
  if (L) {
    V q = HL.in(p); if (len(q - V(0, 0, .08f)) < .32f) {
      A.add(box(q - V(.004f, 0, .052f), V(.030f, .060f, .054f), .026f), .020f, HANDL); A.add(ell(q, V(.022f, .034f, .036f), V(.026f, .030f, .040f)), .018f, HANDL);
      for (auto &f : OPEN) { A.add(cap(p, f.p[0], f.p[1], f.r[0], f.r[1]), .014f, FINGL); A.add(cap(p, f.p[1], f.p[2], f.r[1], f.r[2]), .009f, TIPL); A.add(cap(p, f.p[2], f.p[3], f.r[2], f.r[3]), .009f, TIPL); A.add(sph(p, f.p[1] - nL * .005f, f.r[1] * 1.04f), .008f, FINGL); A.add(sph(p, f.p[2] - nL * .004f, f.r[2] * 1.06f), .007f, TIPL); }
      for (int i = 0; i < 2; i++) { V m = (OPEN[i].p[1] + OPEN[i + 1].p[1]) * .5f - hL * .024f; A.add(ell(HL.in(p) , HL.in(m), V(.008f, .020f, .028f)), .014f, FINGL); }  // webs
      A.add(cap(p, THUMB.p[0], THUMB.p[1], THUMB.r[0], THUMB.r[1]), .018f, THUMBL); A.add(cap(p, THUMB.p[1], THUMB.p[2], THUMB.r[1], THUMB.r[2]), .009f, THUMBL); A.add(cap(p, THUMB.p[2], THUMB.p[3], THUMB.r[2], THUMB.r[3]), .009f, THUMBL);
    }
  } else {
    V m = mir(p), q = HR.in(m); if (len(q - V(0, 0, .06f)) < .26f) {
      A.add(box(q - V(-.002f, 0, .050f), V(.029f, .062f, .054f), .025f), .020f, HANDR);
      for (auto &f : FIST) { A.add(cap(m, f.p[0], f.p[1], f.r[0], f.r[1]), .012f, HANDR); A.add(cap(m, f.p[1], f.p[2], f.r[1], f.r[2]), .008f, HANDR); A.add(cap(m, f.p[2], f.p[3], f.r[2], f.r[3]), .008f, HANDR); A.add(sph(m, f.p[0] + HR.x * .006f, .0255f), .010f, HANDR); }
      for (int i = 0; i < 3; i++) A.add(cap(m, FTHUMB.p[i], FTHUMB.p[i + 1], FTHUMB.r[i], FTHUMB.r[i + 1]), i ? .009f : .018f, HANDR);
    }
  }
  // Legs.
  if (p.y < .82f) {
    A.add(cap(s, hipJ, knee, .118f, .066f), .05f, B(THIGHL, THIGHR));
    A.add(ell(s, mix(hipJ, knee, .45f) + V(.020f, .045f, .040f), V(.074f, .110f, .100f)), .03f, B(THIGHL, THIGHR));
    A.add(ell(s, mix(hipJ, knee, .55f) + V(.0f, -.045f, -.050f), V(.064f, .090f, .090f)), .03f, B(THIGHL, THIGHR));
    A.add(ell(s, knee + V(0, .008f, .026f), V(.052f, .056f, .046f)), .025f, B(SHINL, SHINR), .8f);
    A.add(cap(s, knee, ankle, .058f, .040f), .03f, B(SHINL, SHINR));
    A.add(ell(s, mix(knee, ankle, .34f) + V(.006f, -.004f, -.046f), V(.056f, .100f, .054f)), .03f, B(SHINL, SHINR));
    A.add(cap(s, mix(knee, ankle, .6f) + V(0, 0, -.03f), V(.262f, .050f, -.112f), .022f, .026f), .025f, B(SHINL, SHINR), .7f);  // heel cord
    A.add(ell(s, V(.264f, .046f, -.088f), V(.044f, .044f, .046f)), .03f, B(FOOTL, FOOTR));
    A.add(cap(s, ankle, V(.284f, .046f, .060f), .046f, .040f), .03f, B(FOOTL, FOOTR));
    A.add(ell(s, V(.288f, .036f, .070f), V(.070f, .032f, .060f)), .025f, B(FOOTL, FOOTR));
    static const V T0[3] = {{.236f, .034f, .090f}, {.290f, .036f, .108f}, {.342f, .032f, .086f}}, T1[3] = {{.206f, .038f, .160f}, {.294f, .042f, .188f}, {.384f, .036f, .150f}}, T2[3] = {{.198f, .020f, .196f}, {.296f, .021f, .232f}, {.404f, .019f, .184f}};
    for (int i = 0; i < 3; i++) { A.add(cap(s, T0[i], T1[i], .031f, .027f), .016f, B(TOEL, TOER)); A.add(cap(s, T1[i], T2[i], .027f, .018f), .012f, B(TOEL, TOER)); }
    for (int i = 0; i < 2; i++) A.add(ell(s, (T0[i] + T1[i] + T0[i + 1] + T1[i + 1]) * .25f + V(0, -.012f, 0), V(.034f, .009f, .034f)), .016f, B(TOEL, TOER));
  }
  // Head and jaw.
  mouth = 1; V q = HD.in(p); if (len(q - V(0, 0, .06f)) < .45f) {
    float h = headFlesh(q, nullptr, nullptr), j = jawFlesh(q);
    A.add(h, .045f, HEAD); { V k(std::fabs(q.x), q.y, q.z); float cheek = cap(k, V(.100f, -.030f, .100f), V(.098f, -.085f, .080f), .030f, .030f); if (o) { o->w[HEAD] += .5f * std::exp(-std::max(cheek, -.06f) / .017f); o->w[JAW] += .5f * std::exp(-std::max(cheek, -.06f) / .017f); } A.d = smin(A.d, cheek, .035f); }
    A.add(j, .030f, JAW);
    float cut = mouthCut(q); mouth = cut;
    if (cut < .05f) { // a roll of lip round the opening, then the opening itself, then the tongue
      float lip = smax(A.d - .0075f, std::fabs(cut - .008f) - .0085f, .007f); lip = smax(lip, .10f - q.z, .02f); A.d = smin(A.d, lip, .009f); A.d = smax(A.d, -cut, .006f);
      A.add(ell(q, V(0, -.108f, .140f), V(.042f, .017f, .072f)), .006f, JAW);
    }
    // Sockets, then lids drawn low over the eyes.
    V e(std::fabs(q.x), q.y, q.z); A.d = smax(A.d, -sph(e, eyeC + V(.004f, .002f, .016f), .0310f), .014f);
    V n = norm(V(-.46f, .84f, -.10f)), l = e - eyeC; float up = smax(sph(e, eyeC, eyeR + .0048f), -(dot(l, n) - .0030f), .003f), n2 = 0; V m = norm(V(.20f, -.90f, -.05f)); float low = smax(sph(e, eyeC, eyeR + .0042f), -(dot(l, m) - .0085f), .003f); (void)n2;
    A.d = smin(A.d, up, .008f); A.d = smin(A.d, low, .008f);
    A.d = smax(A.d, -ell(e, V(.021f, .004f, .254f), V(.0085f, .0055f, .016f)), .005f);                               // nostrils
  }
  return A.d;
}

/** Frilled fins where ears would be: webbing between four spines, torn at the edge. */
static float fin(V p, float &web, float &edge) {
  V q = HD.in(p); q.x = std::fabs(q.x); static const V R(.112f, .030f, -.020f); static const V T[5] = {{.215f, .175f, -.085f}, {.290f, .110f, -.105f}, {.305f, .030f, -.110f}, {.270f, -.045f, -.100f}, {.205f, -.095f, -.075f}};
  web = 1e9f; edge = 0; float d = 1e9f; if (len(q - V(.2f, .03f, -.06f)) > .30f) return len(q - V(.2f, .03f, -.06f)) - .24f;
  for (int i = 0; i < 5; i++) { V m = mix(R, T[i], .5f) + V(0, 0, -.018f); d = std::min(d, smin(cap(q, R + V(0, (2 - i) * .012f, 0), m, .0105f, .0070f), cap(q, m, T[i], .0070f, .0016f), .004f)); }
  for (int i = 0; i < 4; i++) { // sheet between two spines: a triangle with a scalloped far edge
    V a = R, b = T[i], c = T[i + 1], n = norm(cross(b - a, c - a)); float h = dot(q - a, n); V r = q - n * h; float u, v; { V e0 = b - a, e1 = c - a, e2 = r - a; float d00 = dot(e0, e0), d01 = dot(e0, e1), d11 = dot(e1, e1), d20 = dot(e2, e0), d21 = dot(e2, e1), den = d00 * d11 - d01 * d01; u = (d11 * d20 - d01 * d21) / den; v = (d00 * d21 - d01 * d20) / den; }
    float t = u + v, k = t > 1e-4f ? v / t : .5f, lim = .93f - .20f * std::sin(k * 3.14159f) - .05f * (vn(q * 90 + V(i * 3.f)) * .5f + .5f), out = std::max(std::max(-u, -v) * .18f, (t - lim) * .19f), bow = .010f * std::sin(k * 3.14159f) * t; float s = smax(std::fabs(h + bow) - .0022f, out, .003f); web = std::min(web, s); edge = std::max(edge, cl(t));
  }
  return smin(d, web, .006f);
}

/** Outline of the slab: a disc somebody broke out of a floor with a bar. */
static inline float rag(float a) { return .485f + .030f * std::sin(a * 3 + 1.1f) + .022f * std::sin(a * 7 + 2.3f) + .016f * std::sin(a * 11 + .4f) + .012f * vn(V(std::cos(a) * 9, std::sin(a) * 9, 2)); }
/** Mosaic of the slab: rings of small stones. Gives the height of the surface, the id of the stone, whether it is missing. */
struct Stone { float h; float id; int col; bool gone; float grout; };
static Stone mosaic(float x, float y) {
  float r = std::sqrt(x * x + y * y), a = std::atan2(y, x), w = .0255f, k = std::floor(r / w), n = std::max(5.f, std::floor((k + .5f) * 6.2f)), off = h1((int)k, 5, 1) * 6.28f, u = (a + off + 6.2832f) / 6.2832f * n, c = std::floor(u); int I = (int)k, J = ((int)c) % (int)n;
  float fr = r / w - k - .5f, fa = u - c - .5f, da = (.5f - std::fabs(fa)) * (k + .5f) * w * 6.2832f / n, dr = (.5f - std::fabs(fr)) * w, e = std::min(da, dr) - .0008f - .0010f * h1(I, J, 9);
  float id = h1(I, J, 3), patch = fbm(V(x * 5.5f, y * 5.5f, 3.3f), 3); bool gone = patch > .24f || id > .965f || (r > .40f && id > .86f - (r - .4f) * 2);
  int col = r < .060f ? 2 : r < .165f ? ((int)std::floor(a / 6.2832f * 16 + 32 + (r - .06f) * 6) % 2 ? 2 : 1) : r < .195f ? 0 : r < .30f ? (std::sin(a * 9 + r * 60) > .15f ? 3 : 1) : r < .33f ? 0 : r < .43f ? (((int)(k + std::floor(a / 6.2832f * 24 + 48))) % 3 == 0 ? 4 : 1) : 0;
  float top = .0042f * ss(0, .0022f, e) + .0014f * (h1(I, J, 11) - .5f) + .10f * w * ((h1(I, J, 12) - .5f) * fr + (h1(I, J, 13) - .5f) * fa) * .5f;
  if (gone) top = -.0035f + .0025f * vn(V(x * 130, y * 130, 0));
  return {top, id, col, gone, e};
}
static float slab(V p, bool fine, Stone *st) {
  V q = SH.in(p); float x = q.x, y = q.z, r = std::sqrt(x * x + y * y), up = q.y + .62f * r * r; if (r > .62f || std::fabs(up) > .16f) return std::max(r - .56f, std::fabs(up) - .09f);
  float a = std::atan2(y, x), rim = rag(a) - .10f * std::max(0.f, y > 0 ? std::fabs(x) - .33f : 0.f); Stone s = mosaic(x, y); if (st) *st = s;
  float t = .026f + .010f * ss(.45f, .2f, r) , top = up - (fine ? s.h : s.gone ? -.003f : .0035f), bot = -up - t - .008f * vn(V(x * 14, y * 14, 4)), chew = rim - .018f * std::fabs(vn(V(x * 30, up * 40, y * 30))) * (up < -.004f ? 1 : .35f), side = (r - chew) * .85f;
  // One long crack that nearly halves it, and a bite out of the upper edge.
  float c = x * .72f + y * .69f - .11f + .030f * std::sin(y * 19) + .012f * vn(V(x * 40, y * 40, 9)), crack = std::fabs(c) - .0030f * ss(-.45f, .30f, y); float d = smax(smax(top, bot, .006f), side, .007f); if (r > .05f) d = smax(d, -std::max(crack, -.013f - up), .003f);
  return d * .82f;
}

/** The trunk alone, without arms or head, for things strapped round it. */
static float trunk(V p) {
  V s(std::fabs(p.x), p.y, p.z); float d = ell(s, V(0, .690f, -.060f), V(.190f, .130f, .150f)); d = smin(d, ell(s, V(0, .800f, .020f), V(.205f, .150f, .170f)), .07f); d = smin(d, ell(s, V(0, .985f, -.010f), V(.265f, .190f, .195f)), .08f);
  d = smin(d, ell(s, V(.115f, .985f, .135f), V(.120f, .080f, .070f)), .035f); d = smin(d, cap(s, V(.300f, 1.030f, -.060f), V(.150f, .760f, -.100f), .080f, .060f), .05f); return smin(d, cap(s, V(.055f, 1.130f, .130f), V(.300f, 1.120f, .030f), .080f, .066f), .05f);
}
/** Everything. Fills `o` with material and bone shares when asked. */
static float tileback(V p, bool fine, Out *o) {
  if (o) { o->d = 1e9f; std::memset(o->w, 0, sizeof o->w); }
  V s(std::fabs(p.x), p.y, p.z); bool L = p.x > 0; float mouth, best = 1e9f; int mat = M_SKIN; float A = 0, B = 0; V Q = p;
  float fl = flesh(p, o, mouth), base = fl;
  auto put = [&](float d, int m, std::initializer_list<std::pair<int, float>> w, float a = 0, float b = 0, V q = V(1e9f)) { if (d < best) { best = d; if (o) { mat = m; A = a; B = b; Q = q.x > 1e8f ? p : q; if (w.size()) { std::memset(o->w, 0, sizeof o->w); for (auto &k : w) o->w[k.first] = k.second; } } } };
  V hq = HD.in(p);
  if (fine && fl < .03f && fl > -.03f) { // folds, veins, warts, pores: only near the surface
    float f = 0; float hd = len(hq - V(0, 0, .08f));
    if (hd < .30f) {
      float ax = std::fabs(hq.x);
      f += .0042f * std::sin(hq.y * 330 + 14 * ax + 2 * vn(hq * 40)) * gauss(hq.y - .018f, .022f) * gauss(ax, .040f) * ss(.14f, .19f, hq.z);                       // snarl across the nose
      f += .0032f * std::sin(hq.y * 210 + 900 * ax * ax + 1.5f * vn(hq * 30)) * ss(.070f, .095f, hq.y) * ss(.16f, .11f, hq.y) * ss(.02f, .09f, hq.z);                 // forehead
      f += .0026f * std::sin((ax * .8f + hq.z * .7f - hq.y * .6f) * 260 + 2 * vn(hq * 35)) * gauss(ax - .098f, .030f) * gauss(hq.y + .040f, .040f) * ss(.05f, .11f, hq.z); // creases behind the mouth
      f += .0022f * std::sin(len(V(ax, hq.y, hq.z) - eyeC) * 620) * ss(.058f, .040f, len(V(ax, hq.y, hq.z) - eyeC)) * ss(.026f, .032f, len(V(ax, hq.y, hq.z) - eyeC));   // bags
      // An old scar across the left brow and cheek.
      { float c = hq.x - .078f - .20f * (hq.y - .03f) - .004f * vn(hq * 60), l = ss(-.045f, -.02f, hq.y) * ss(.105f, .085f, hq.y) * (hq.z > .06f); f += (-.0040f * gauss(c, .0032f) + .0016f * gauss(std::fabs(c) - .0065f, .003f)) * l; }
    } else {
      float neck = gauss(s.x, .16f) * ss(.09f, .22f, p.z) * gauss(p.y - 1.05f, .07f); f += .0040f * neck * std::sin((p.y * .8f - p.z) * 190 + 2 * vn(p * 20));
      f += .0045f * std::sin(p.y * 105 + 26 * s.x * s.x + 1.6f * vn(p * 14)) * gauss(p.y - .80f, .085f) * ss(.02f, .11f, p.z) * ss(.22f, .12f, s.x);                    // folds of the gut
      // Fibres and veins along the arms.
      V a = elb, c = wri; float t = along(s, a, c); if (t > -.6f && t < 1 && s.x > .33f) { Cell v = vor(V(s.x * 26, s.y * 13, s.z * 15) + V(vn(p * 18), vn(p * 18 + V(9)), 0) * .5f, 1); f += .0030f * ss(.10f, .02f, v.b - v.a) - .0012f; }
      if (p.y < .55f) { Cell v = vor(V(s.x * 24, s.y * 11, s.z * 22) + V(vn(p * 16), 0, 0) * .6f, 1); f += .0022f * ss(.10f, .02f, v.b - v.a) - .0010f; }
      V j[3] = {elb, knee, ankle}; for (auto &J : j) { float r = len(s - J); f += .0024f * std::sin((s.y - J.y) * 230 + 2 * vn(p * 30)) * ss(.095f, .05f, r); }
    }
    // Warts gather on what faces up; everything has a hide.
    float up = ss(1.0f, 1.2f, p.y) + ss(.10f, .0f, p.z) * .7f; Cell w = vor(p * 46, 1); f += .0066f * ss(.36f, .05f, w.a) * ((w.id & 7) < 3 ? 1 : 0) * cl(up) * (mouth > .012f ? 1 : 0);
    Cell g = vor(p * 175, .9f); f += .00085f * (ss(0, .35f, g.b - g.a) - .6f) * (.35f + .65f * ss(-.2f, .3f, vn(p * 11))); f += .0016f * fbm(p * 48, 3);
    if (mouth < .004f && hd < .3f) f *= .15f;
    fl -= f;
  }
  put(fl, M_SKIN, {}, mouth, 0, hq);
  if (o && mouth < .0035f && hq.z > .05f && len(hq) < .3f) mat = M_GUM;
  if (len(hq - V(0, 0, .1f)) < .35f) {
    put(teeth(hq, true) - (fine ? .0005f * std::sin(hq.y * 900) : 0), M_HORN, {{HEAD, 1}}, 1); put(teeth(hq, false), M_HORN, {{JAW, 1}}, 1);
    V e(std::fabs(hq.x), hq.y, hq.z); float ey = sph(e, eyeC, eyeR); ey = smin(ey, sph(e, eyeC + norm(V(.10f, -.06f, 1)) * .0085f, .0195f), .004f); put(ey, M_EYE, {{HEAD, 1}}, 0, 0, V(e.x, e.y, e.z) - eyeC);
    // Bony scutes from the brow back over the crown.
    for (int i = 0; i < 6; i++) { float t = i / 5.f; V c(0, mix(.100f, .098f, t) + .030f * std::sin(t * 3.0f), mix(.112f, -.115f, t)); float k = 1.f - .35f * std::fabs(t - .45f); Frame F = frame(c, norm(V(0, 1, .35f - t * .9f)), V(0, 0, 1)); V q = F.in(hq); q.z += q.y * .5f; float d = smax(ell(q, V(0, -.004f, 0), V(.026f * k, .030f * k, .024f * k)), std::fabs(q.x) * .55f + q.y - .024f * k, .006f); put(d - (fine ? .0008f * std::sin(q.y * 700 + 3 * vn(q * 60)) : 0), M_HORN, {{HEAD, 1}}, 0); }
    // Bath number through the left fin, on a ring.
    float w, ed; float fi = fin(p, w, ed); if (fine) fi -= .0006f * std::sin(ed * 90 + 3 * vn(p * 70)); { V jn = V(std::fabs(hq.x), hq.y, hq.z) - V(.112f, .030f, -.020f); float in = ss(.075f, .020f, len(jn)); if (fi < best) { if (o) { float hw = in; std::memset(o->w, 0, sizeof o->w); o->w[HEAD] = hw; o->w[L ? FINL : FINR] = 1 - hw; mat = M_SKIN; A = 1; B = 1 + ed; Q = hq; } } best = smin(best, fi, .010f); }
    { V c(.262f, -.070f, -.098f); V q = hq - c; put(torus(V(q.x, q.z, q.y), .0125f, .0022f), M_BRASS, {{FINL, 1}}); V t = hq - V(.262f, -.112f, -.096f); float tag = cyl(V(t.x, t.z, t.y), .0270f, .0016f, .0012f); tag = smax(tag, -(std::sqrt(t.x * t.x + (t.y - .020f) * (t.y - .020f)) - .0036f), .001f); put(tag, M_BRASS, {{FINL, 1}}, 1, 0, t); }
  }
  for (auto &f : OPEN) if (L) put(claw(p, f, .052f), M_HORN, {{TIPL, 1}}); if (L) put(claw(p, THUMB, .046f), M_HORN, {{THUMBL, 1}});
  if (p.y < .09f) { static const V T1[3] = {{.206f, .038f, .160f}, {.294f, .042f, .188f}, {.384f, .036f, .150f}}, T2[3] = {{.198f, .020f, .196f}, {.296f, .021f, .232f}, {.404f, .019f, .184f}}; for (int i = 0; i < 3; i++) { V d = norm(V(T2[i].x - T1[i].x, 0, T2[i].z - T1[i].z)), a = T2[i] + V(0, .004f, 0); put(smin(cap(s, a, a + d * .024f + V(0, .003f, 0), .0135f, .010f), cap(s, a + d * .024f + V(0, .003f, 0), a + d * .052f + V(0, -.017f, 0), .010f, .0012f), .006f), M_HORN, {{L ? TOEL : TOER, 1}}); } }

  // The slab, and the ropes and straps that hold it.
  { Stone st{0, 0, 0, false, 0}; float d = slab(p, fine, &st); if (d < .2f) { V q = SH.in(p); float up = q.y + .62f * (q.x * q.x + q.z * q.z); bool top = up > -.010f; put(d, top && !st.gone && st.grout > .0006f ? M_TILE : M_MORTAR, {{SHELL, 1}}, st.id, (float)st.col, V(q.x, up, q.z)); }
    V q = SH.in(p); // two ropes laid over the mosaic and under its edge
    for (int i = 0; i < 2; i++) { float a = i ? 2.42f : .74f, u = q.x * std::cos(a) + q.z * std::sin(a), v = -q.x * std::sin(a) + q.z * std::cos(a) - (i ? .055f : -.040f), r2 = q.x * q.x + q.z * q.z, over = -.62f * r2 + .0105f, end = .485f; float h = std::fabs(u) < end ? q.y - over : 1; (void)h; float side = std::fabs(u) - end; V c(0, 0, 0); float dd; if (side < 0) { float y = q.y - over; dd = std::sqrt(y * y + v * v) - .0098f; } else { float y0 = -.62f * (end * end + v * v) + .0105f, fall = cl(y0 - q.y, 0, .075f); dd = std::sqrt((std::fabs(u) - end) * (std::fabs(u) - end) + (q.y - (y0 - fall)) * (q.y - (y0 - fall)) + v * v) - .0098f; } if (fine) dd -= .0020f * std::sin(u * 420 + std::atan2(q.y - over, v) * 2); put(dd, M_ROPE, {{SHELL, 1}}, u, 0); } }
  float bd = trunk(p); // straps are fitted to the bare body
  auto strap = [&](float across, float wide, float thick, int m, std::initializer_list<std::pair<int, float>> w, float u = 0, float lift = 0) { float t = std::fabs(bd - thick * .5f - lift) - thick * .5f, e = std::fabs(across) - wide; float d = smax(t, e, .005f) - (fine ? .0004f * vn(p * 160) : 0); put(d, m, w, u, across / wide); };
  if (o == nullptr || true) {
    if (p.y > .70f && p.y < 1.25f && s.x < .36f && len(hq - V(0, 0, .03f)) > .165f) {
      float c1 = (s.x - .150f) + (p.y - 1.00f) * .34f; if (p.z > -.12f) strap(c1, .026f, .010f, M_LEATHER, {}, p.y);                                       // over each shoulder
      float c2 = p.y - .925f + .10f * s.x; if (s.x < .30f) strap(c2, .020f, .009f, M_LEATHER, {}, s.x, .004f);                                                // across the chest
      { V q = p - V(0, .925f, .213f); float R = std::sqrt(q.x * q.x + q.y * q.y); float a = std::atan2(q.y, q.x); float wheel = std::min(torus(V(q.x, q.z, q.y), .040f + .003f * std::cos(a * 5), .0075f), std::max(std::fabs(q.z) - .004f, std::max(R - .040f, std::fabs(std::sin(a * 2.5f)) * R - .0055f))); wheel = smin(wheel, cyl(V(q.x, q.z, q.y), .013f, .010f), .004f); put(wheel, M_BRASS, {{CHEST, .5f}, {SPINE, .5f}}, 2); }
      for (int i = 0; i < 2; i++) { V q = s - V(.150f + (i ? .055f : -.035f), i ? .900f : 1.075f, i ? .175f : .185f); (void)q; }
    }
    if (p.y > .50f && p.y < .90f && s.x < .32f) {
      float bend = p.y - .690f + .10f * (p.z + .06f) + .012f * std::sin(p.x * 7); strap(bend, .034f, .015f, M_LEATHER, {{HIPS, 1}}, std::atan2(p.x, p.z), .006f);
      V q = p - V(.012f, .690f - .024f, .158f); float bk = smax(box(q, V(.043f, .038f, .008f), .004f), -box(q, V(.026f, .022f, .02f), .004f), .003f); bk = std::min(bk, box(q - V(0, 0, .004f), V(.005f, .034f, .005f), .003f)); put(bk, M_BRASS, {{HIPS, 1}}, 3);
      // Bath tags, a key and a stopper on a string at the right hip.
      for (int i = 0; i < 4; i++) { V c(-.150f - .022f * i, .600f - .014f * (i % 2) - .012f * i, .128f - .030f * i); V k = p - c; k = V(k.x * .75f + k.z * .66f, k.y, -k.x * .66f + k.z * .75f); float t = i == 2 ? std::min(torus(V(k.x, k.z, k.y - .012f), .014f, .003f), box(k + V(0, .026f, 0), V(.0032f, .026f, .0032f), .002f)) : cyl(V(k.x, k.z, k.y), .024f, .0018f, .001f); put(t, i == 1 ? M_IRON : M_BRASS, {{HIPS, .6f}, {THIGHR, .4f}}, 1, 0, k); put(cap(p, c + V(0, .02f, 0), c + V(.012f, .085f, 0), .0022f, .0022f), M_ROPE, {{HIPS, 1}}); }
      { V q = p - V(.232f, .640f, .000f); q = V(q.z, q.y, q.x) + V(0, 0, 0); float d = box(q, V(.052f, .055f, .030f), .018f); d = smin(d, box(q - V(0, .030f, .012f), V(.055f, .030f, .024f), .010f), .003f); put(d - (fine ? .001f * vn(p * 60) : 0), M_LEATHER, {{HIPS, .8f}, {THIGHL, .2f}}, 4); put(cyl(V(q.x, q.z - .036f, q.y - .008f), .008f, .005f), M_BRASS, {{HIPS, .8f}, {THIGHL, .2f}}); }
    }
    // Two lengths of bath towel hung from the belt.
    if (p.y > .26f && p.y < .74f && s.x < .26f) for (int k = 0; k < 2; k++) {
      float v = cl((.700f - p.y) / .40f), w = (k ? .165f : .125f) + .030f * v, u = (p.x + (k ? 0 : .012f)) / w, fold = .020f * v * std::sin(u * 7.5f + (k ? 1 : 0) + v * 1.4f) + .008f * std::sin(u * 15 + 3 * v) * v, zc = k ? -.225f - .060f * v + .05f * u * u : .176f + .055f * v - .055f * u * u, hemY = .315f + .018f * std::sin(u * 9 + k * 2) + .030f * std::fabs(vn(V(u * 6, k * 5.f, 1))), th = .0050f; float d = smax(std::fabs(p.z - zc - fold) - th, std::max((std::fabs(u) - 1) * w, std::max(hemY - p.y, p.y - .712f)), .005f) * .78f; if (fine) d -= .0010f * std::sin(p.x * 1100) * std::sin(p.y * 1100); float wv = ss(.02f, .5f, v); put(d, M_CLOTH, {{HIPS, 1 - wv}, {k ? FLAPB : FLAPF, wv}}, u, v); }
    // Arms: on the left a glazed drain bend and enamelled plate; on the right cord and a shower rose.
    float ta = along(s, shol, elb), tf = along(s, elb, wri);
    if (s.x > .22f && p.y > .5f) {
      if (L) {
        { V a = norm(V(.62f, .74f, .06f)); Frame F = frame(shol + V(-.004f, -.012f, 0), a, V(0, 0, 1)); V q = F.in(p); float R = len(V(q.x, q.y * 1.05f, q.z * .94f)), t = std::fabs(R - .150f) - .0045f, lim = -(q.y - .030f - .030f * std::sin(std::atan2(q.z, q.x) * 3 + 1)); float d = smax(t, lim, .004f); put(d, M_ENAMEL, {{ARML, .55f}, {CLAVL, .45f}}, q.x, q.z, q); float rim = smax(std::fabs(R - .150f) - .0085f, std::fabs(lim + .008f) - .009f, .005f); put(rim, M_BRASS, {{ARML, .55f}, {CLAVL, .45f}});
          for (int i = 0; i < 9; i++) { float A0 = i * .698f; float yy = .030f + .030f * std::sin(A0 * 3 + 1) + .008f, rr = std::sqrt(std::max(0.f, .150f * .150f - yy * yy)); put(sph(q, V(std::cos(A0) * rr * 1.04f, yy, std::sin(A0) * rr * 1.08f), .0072f), M_BRASS, {{ARML, .55f}, {CLAVL, .45f}}); }
          bd = base; float c = std::fabs(ta - .62f) * .33f; strap(c, .015f, .009f, M_LEATHER, {}, ta, .002f); }
        { V q = p - elb; V f = norm(wri - elb); float t = dot(q, f), r = len(q - f * t), R = .079f - .10f * (t - .10f) * .9f + .012f * std::fabs(t - .14f) / .10f * .5f, tt = std::fabs(r - R) - .0065f, lim = std::fabs(t - .150f) - .082f; V side = norm(cross(f, V(0, 1, 0))); float open = dot(q, side); (void)open; V g = norm(q - f * t); float gap = .35f - std::fabs(std::acos(cl(dot(g, norm(V(-.8f, -.5f, -.3f))), -1, 1))); float d = smax(smax(tt, lim + .010f * std::fabs(vn(p * 24)), .005f), gap * .07f, .004f); put(d, M_GLAZE, {{FOREL, 1}}, t); for (int i = 0; i < 2; i++) { float c = t - (i ? .205f : .100f), e = std::sqrt(c * c * .35f + (r - R - .006f) * (r - R - .006f)) - .0060f; put(e, M_LEATHER, {{FOREL, 1}}, t); } }
      } else {
        { V a = norm(V(-.56f, .80f, .14f)); Frame F = frame(mir(shol) + V(.006f, .050f, .004f), a, V(0, 0, 1)); V q = F.in(p); float r = std::sqrt(q.x * q.x + q.z * q.z), dome = q.y - .058f + 3.4f * r * r; float d = smax(std::fabs(dome) * .72f - .0042f, r - .122f, .004f); if (r < .100f) for (int k = 0; k < 4; k++) { int n = k ? k * 7 : 1; float R = k * .027f; for (int i = 0; i < n; i++) { float an = i * 6.2832f / n + k * .3f; float h = std::sqrt((q.x - std::cos(an) * R) * (q.x - std::cos(an) * R) + (q.z - std::sin(an) * R) * (q.z - std::sin(an) * R)) - .0046f; d = smax(d, -h, .0015f); } } put(d, M_BRASS, {{ARMR, .5f}, {CLAVR, .5f}}, 5, 0, q); put(torus(q - V(0, .058f - 3.4f * .1215f * .1215f, 0), .1225f, .0078f), M_BRASS, {{ARMR, .5f}, {CLAVR, .5f}}, 5); put(smin(cyl(q - V(0, .072f, 0), .020f, .018f, .004f), cyl(q - V(0, .088f, 0), .026f, .006f, .003f), .004f), M_BRASS, {{ARMR, .5f}, {CLAVR, .5f}}, 5); bd = base; float c = std::fabs(ta - .50f) * .33f; strap(c, .017f, .010f, M_LEATHER, {}, ta, .002f); }
        bd = base; if (tf > .22f && tf < 1.0f) { float n = tf * 17.f, k = std::fabs(n - std::floor(n) - .5f), d = std::max(bd - .0125f * std::sqrt(std::max(0.f, 1 - 3.6f * k * k)) - .0015f, std::fabs(tf - .60f) * .344f - .115f) ; if (fine) { V f = norm(mir(wri) - mir(elb)), q = p - mir(elb); q = q - f * dot(q, f); d -= .0014f * std::sin(std::atan2(q.x, dot(q, cross(f, V(1, 0, 0)))) * 26 + n * 9); } put(d, M_ROPE, {}, tf); }
      }
    }
    // Shins: leather wound on, and one iron ring it never got off.
    bd = base; if (p.y < .36f && p.y > .08f) { float t = along(s, knee, ankle); if (t > .28f && t < 1.05f) { float n = t * 7.5f + (L ? 0 : .4f) + .4f * std::atan2(s.x - mix(knee, ankle, t).x, s.z - mix(knee, ankle, t).z), k = n - std::floor(n), d = std::max(bd - .0035f - .0065f * k, std::fabs(t - .66f) * .36f - .118f); put(d - (fine ? .0008f * vn(p * 90) : 0), M_LEATHER, {}, t, k); } if (!L) { V c = mir(mix(knee, ankle, .90f)); V a = norm(mir(knee) - mir(ankle)); Frame F = frame(c, norm(a + V(.12f, 0, 0)), V(0, 0, 1)); put(torus(F.in(p), .063f, .0095f), M_IRON, {{SHINR, 1}}); } }
    // Barnacles where it has sat too long.
    if (fine || true) { Cell c = vor(p * 27, .8f); if ((c.id & 15) < 3 && best < .03f && mat != M_EYE) { V k = c.c * (1 / 27.f); float r = .0085f + .004f * ((c.id >> 5) & 7) / 7.f; bool ok = (p.y > 1.08f && s.x > .15f && s.x < .30f && p.z < .16f) || (len(HD.in(k) - V(-.070f, .108f, -.02f)) < .055f) || (len(mir(k) - shol - V(.02f, .05f, -.06f)) < .09f) || (len(k - mir(knee) - V(0, .10f, .0f)) < .09f); float at = ok ? flesh(k, nullptr, mouth) : 1; if (ok && std::fabs(at) < .012f && (mat == M_SKIN || !o)) { float R = len(p - k), hh = bd - at * 0; float cone = smax(R - r * 1.25f, hh - .0085f + .45f * std::max(0.f, R - .3f * r), .003f); cone = smax(cone, -(sph(p, k + norm(k - V(0, 1, 0)) * .0f, r * .42f) - .000f + (hh < .003f ? 1 : 0)), .001f); if (cone < best) { best = cone; if (o) { mat = M_BARN; A = R / r; } } } } }
  }
  // Its club: a length of supply pipe with the stopcock still on.
  { V m = mir(p), q = PIPE.in(m); if (len(q - V(0, .22f, 0)) < .75f) { float ang = std::atan2(q.z, q.x), r = std::sqrt(q.x * q.x + q.z * q.z); int W = WEAPON; std::initializer_list<std::pair<int, float>> w = {{WEAPON, 1}}; (void)W;
      put(cyl(q - V(0, .205f, 0), .0185f, .435f) - (fine ? .0008f * vn(q * 60) : 0), M_IRON, w, q.y); 
      { float n = q.y * 58, k = std::fabs(n - std::floor(n) - .5f), d = std::max(r - .0195f - .0045f * std::sqrt(std::max(0.f, 1 - 3.6f * k * k)), std::fabs(q.y - .012f) - .105f); if (fine) d -= .0008f * std::sin(ang * 14 + n * 7); put(d, M_ROPE, w, q.y); }
      V h(0, .640f, 0), k = q - h; float body = smin(ell(k, V(0), V(.066f, .072f, .066f)), cyl(k, .040f, .100f, .006f), .02f); body = smin(body, cyl(V(k.y, k.x, k.z), .036f, .098f, .006f), .014f);                            // cross casting
      auto flange = [&](V c, V a) { Frame F = frame(c, a, std::fabs(a.y) > .5f ? V(0, 0, 1) : V(0, 1, 0)); V e = F.in(k); float hex = std::max(std::fabs(e.x) * .866f + std::fabs(e.z) * .5f, std::fabs(e.z)); float d = smax(hex - .058f, std::fabs(e.y) - .011f, .004f); for (int i = 0; i < 6; i++) { float t = i * 1.0472f + .5236f; d = std::min(d, cyl(e - V(std::cos(t) * .046f, .0f, std::sin(t) * .046f), .0085f, .0185f, .002f)); } return d; };
      put(body - (fine ? .0012f * fbm(q * 40, 3) : 0), M_IRON, w, 9); put(flange(V(0, -.098f, 0), V(0, 1, 0)), M_IRON, w, 9); put(flange(V(.098f, 0, 0), V(1, 0, 0)), M_IRON, w, 9); put(flange(V(-.098f, 0, 0), V(1, 0, 0)), M_IRON, w, 9);
      put(cyl(k - V(0, .125f, 0), .013f, .050f), M_BRASS, w); { V e = k - V(0, .168f, 0); float R = std::sqrt(e.x * e.x + e.z * e.z), a = std::atan2(e.z, e.x), d = torus(e, .062f + .0022f * std::cos(a * 10), .0092f); d = smin(d, std::max(std::max(std::fabs(e.y) - .0055f, R - .062f), std::fabs(std::sin(a * 2)) * R - .0075f), .006f); d = smin(d, cyl(e, .017f, .012f, .003f), .005f); float br = e.x * .8f + e.z * .6f; d = smax(d, br - .048f, .004f); put(d - (fine ? .0006f * vn(q * 90) : 0), M_BRASS, w, 6); }  // wheel, one side broken off
      put(cyl(q + V(0, .238f, 0), .025f, .016f, .004f), M_BRASS, w); } }
  if (o) { o->d = best; o->m = mat; o->q = Q; o->a = A; o->b = B; float t = 0; for (float x : o->w) t += x; if (t <= 0) { o->w[CHEST] = 1; t = 1; } for (float &x : o->w) x /= t; }
  return best;
}

/** Colour, roughness and metal of a point on the surface. `n` is the detailed normal, `cav` -1 (crease) to 1 (edge), `ao` how open it is. */
struct Skin { V c; float r, m; };
static Skin paint(V p, V n, const Out &o, float cav, float ao) {
  Skin k{V(.2f), .7f, 0}; float n1 = fbm(p * 9, 4), n2 = fbm(p * 32 + V(4), 3), n3 = vn(p * 140), dirt = ss(.15f, -.5f, cav) , edge = ss(.10f, .60f, cav);
  switch (o.m) {
    case M_SKIN: {
      V dark = rgb(0x1b2322), mid = rgb(0x4a5038), pale = rgb(0x8f7a52), red = rgb(0x8a3a2a), moss = rgb(0x2e3a20); float belly = cl(-n.y * .45f + .15f + .9f * gauss(p.x, .14f) * ss(.05f, .20f, p.z) * ss(1.12f, .95f, p.y) * ss(.5f, .7f, p.y)); float back = cl(n.y * .75f + .15f + .5f * ss(.05f, -.2f, p.z));
      V c = mix(mid, pale, cl(belly + .25f * n1)); c = mix(c, dark, cl(back * (.55f + .9f * n1)) * .85f); Cell s = vor(p * 21 + V(n1, n2, 0) * .7f, 1); c = mix(c, dark, ss(.40f, .22f, s.a) * back * .75f * ((s.id & 3) != 0)); c = mix(c, moss, ss(.1f, .5f, n2) * back * .45f);
      V h = o.q; bool head = len(h) < .34f && p.z > .2f; if (head) { float ax = std::fabs(h.x); float mu = o.a; c = mix(c, red, .75f * ss(.022f, .004f, mu) * (mu < .5f)); c = mix(c, red, .40f * gauss(h.z - .235f, .03f) * gauss(ax, .04f)); float er = len(V(ax, h.y, h.z) - eyeC); c = mix(c, red * .55f, .75f * ss(.044f, .029f, er)); c = mix(c, pale, .35f * ss(.0f, .5f, cav) * ss(.05f, .09f, h.y)); { float s2 = h.x - .078f - .20f * (h.y - .03f); if (h.y > -.045f && h.y < .105f && h.z > .06f) c = mix(c, rgb(0xb98a78), .8f * gauss(s2, .006f)); } }
      if (o.b > 0) { float e = cl(o.b - 1); c = mix(c, rgb(0x6e3d30), ss(.25f, .75f, e)); c = mix(c, rgb(0xa8492f), ss(.70f, .92f, e) * .7f); c = mix(c, dark, .55f * ss(.1f, .5f, n2)); }
      float knuck = 0; for (auto &f : OPEN) knuck += gauss(len(p - f.p[1]), .022f); c = mix(c, red * .8f, cl(knuck) * .4f);
      c = mix(c, rgb(0x5a3b2c), .45f * ss(.0f, .5f, fbm(p * 14 + V(7), 3))); c = c * (1 + .40f * n2 + .12f * n3); c = c * mix(1.f, .34f, dirt); c = mix(c, c * 1.45f + V(.012f, .010f, .006f), edge * .6f); c = mix(c, rgb(0x2b2118), .55f * ss(.24f, .02f, p.y)); k = {c, mix(.56f, .34f, ss(-.2f, .5f, n1)) + .18f * dirt, 0}; break; }
    case M_HORN: { V c = mix(rgb(0xc9b78c), rgb(0x4d3a26), o.a > .5f ? cl(.18f + .5f * n1 + .7f * dirt) : cl(.55f + .7f * n1)); if (o.a > .5f) { float root = 0; c = mix(c, rgb(0x7a4a2c), .5f * dirt + root); } k = {c * (1 + .2f * n3), .38f, 0}; break; }
    case M_GUM: k = {mix(rgb(0x6e2a26), rgb(0x1a0a0a), ss(.17f, .10f, o.q.z)) * (1 + .3f * n2), .22f, 0}; break;
    case M_EYE: { V d = norm(o.q), f = norm(V(.10f, -.06f, 1)); float a = std::acos(cl(dot(d, f), -1, 1)); V u = d - f * dot(d, f); float pup = std::sqrt((u.x * .42f) * (u.x * .42f) + u.y * u.y); float ir = ss(.86f, .74f, a); V c = mix(rgb(0x7d6a4c) * (.7f + .5f * n2), rgb(0xc4761a) * (.75f + .5f * std::fabs(vn(V(std::atan2(u.y, u.x) * 9, a * 6, 0)))), ir); c = mix(c, rgb(0xf2c65a), ir * gauss(a - .30f, .13f) * .5f); c = mix(c, V(.012f, .008f, .006f), ss(.150f, .115f, pup)); c = mix(c, rgb(0x2a130c), gauss(a - .82f, .07f) * .85f); c = mix(c, rgb(0x8a2f22), .5f * ss(.95f, 1.3f, a)); k = {c, .06f, 0}; break; }
    case M_LEATHER: { V c = mix(rgb(0x5a3a22), rgb(0x2c1c12), cl(.4f + n1)); float stitch = std::fabs(std::fabs(o.b) - .80f) < .05f && std::sin((p.x + p.y * 1.3f + p.z) * 560) > .1f && std::fabs(o.b) <= 1 ? 1 : 0; c = mix(c, rgb(0x9b7a4c), stitch * .7f); c = mix(c, rgb(0x9a6f45), edge * .8f); c = c * mix(1.f, .35f, dirt) * (1 + .25f * n3); k = {c, .55f + .2f * dirt - .1f * edge, 0}; break; }
    case M_BRASS: { float ver = cl(ss(-.15f, .35f, n1 + .5f * n2) * .75f + dirt * .8f - edge); V c = mix(rgb(0xb98336), rgb(0x3f7c6c), ver); if (o.a == 1) { float r = std::sqrt(o.q.x * o.q.x + o.q.y * o.q.y); c = mix(c, rgb(0x2a1c0c), .7f * gauss(r - .0215f, .0012f)); float u = o.q.x, v = o.q.y; bool four = (std::fabs(u + .008f) < .0016f && std::fabs(v) < .010f) || (std::fabs(v + .001f) < .0014f && u > -.016f && u < -.003f) || (std::fabs(u + .015f - (v > 0 ? v * .0f : 0)) < .0014f && v > -.001f && v < .010f), one = std::fabs(u - .007f) < .0016f && std::fabs(v) < .010f; if (four || one) c = c * .18f; } c = mix(c, c * .25f, dirt * .7f); c = mix(c, rgb(0xf0c477), edge * .8f); k = {c, mix(.32f, .78f, ver) + .06f * n2, 1 - ver * .92f}; break; }
    case M_IRON: { float rust = cl(.45f + 1.3f * n1 + .5f * n2 + .3f * dirt - .6f * edge); V c = mix(rgb(0x5b5a58), mix(rgb(0x6b3319), rgb(0x9a5427), cl(.5f + n2)), rust); c = c * mix(1.f, .45f, dirt); c = mix(c, rgb(0x9d9a94), edge * .75f); k = {c, mix(.38f, .88f, rust), 1 - rust * .9f}; break; }
    case M_ENAMEL: { float chip = ss(.06f, .11f, n1 * .55f + n2 * .45f + .5f * edge); V q = o.q; float band = 0; V c = rgb(0x2f5f5c); (void)band; c = mix(c, rgb(0xb9ad8c), ss(.0045f, .0030f, std::fabs(q.y - .078f)) + ss(.0022f, .0012f, std::fabs(q.y - .088f))); c = mix(c * (1 + .15f * n3), rgb(0x5a2c17) * (1 + .5f * n2), chip); c = c * mix(1.f, .5f, dirt); k = {c, mix(.24f, .85f, chip), 0}; break; }
    case M_CLOTH: { V c = rgb(0xa79878); float v = o.b; bool st = (v > .60f && v < .66f) || (v > .69f && v < .78f) || (v > .81f && v < .87f); c = mix(c, rgb(0x9c3f2c), st ? .85f : 0); c = c * (1 + .3f * n1 + .15f * n3); c = mix(c, rgb(0x33291c), cl(.25f + .8f * n1 + .55f * v)); c = c * mix(1.f, .4f, dirt); c = mix(c, c * 1.4f, edge * .5f); k = {c, .92f, 0}; break; }
    case M_ROPE: { V c = mix(rgb(0x8f7748), rgb(0x3d3120), cl(.35f + .9f * n1 + .7f * dirt)); k = {c * (1 + .3f * n3) * mix(1.f, .45f, dirt), .93f, 0}; break; }
    case M_TILE: { static const int C[5] = {0x2b5650, 0xc6b792, 0xb4503a, 0x4f8d86, 0xc4923f}; V c = rgb(C[cl(o.b, 0, 4) < 0 ? 0 : (int)o.b]) * (.42f + .42f * o.a); float alg = ss(-.12f, .34f, n1 + .30f * n2); c = mix(c, rgb(0x232c17), alg * .72f); c = mix(c, rgb(0xd8d2c0), .4f * edge); c = c * mix(1.f, .5f, dirt) * (1 + .12f * n3); k = {c, mix(.20f, .75f, alg), 0}; break; }
    case M_MORTAR: { V c = mix(rgb(0x7a6c58), rgb(0x3a332a), cl(.4f + .9f * n1)); c = mix(c, rgb(0xd9d2c2), .5f * ss(.2f, .5f, n2)); c = c * mix(1.f, .45f, dirt); k = {c * (1 + .3f * n3), .95f, 0}; break; }
    case M_GLAZE: { Cell c1 = vor(p * 95, 1); float cr = ss(.09f, .02f, c1.b - c1.a), chip = ss(.22f, .28f, n1 * .6f + n2 * .5f + .4f * edge); V c = mix(rgb(0xb5a784), rgb(0x2f5a72), gauss(o.a - .150f, .010f) + gauss(o.a - .172f, .003f) + gauss(o.a - .128f, .003f)); c = mix(c, rgb(0x6a5738), cr * .6f); c = mix(c, rgb(0xa5673f), chip); c = c * mix(1.f, .45f, dirt); k = {c, mix(.16f, .85f, chip), 0}; break; }
    case M_BARN: k = {mix(rgb(0xcfc8b4), rgb(0x2a241c), ss(.55f, .35f, o.a)) * (1 + .3f * n3), .88f, 0}; break;
  }
  k.c = V(cl(k.c.x, .004f, .95f), cl(k.c.y, .004f, .95f), cl(k.c.z, .004f, .95f)); k.r = cl(k.r, .05f, 1); k.m = cl(k.m); (void)ao; return k;
}
