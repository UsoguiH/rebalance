// The Reefback: a stooped scavenger that has lived so long under one valve of a giant shell that a reef has grown on it.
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
// Right hand: the club runs through the fist, square to the forearm.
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

/** Outline of the shell: one valve of a scallop as wide as its owner, chewed round the edge. */
static const V hinge(0, .52f, 0);
static inline float ribAt(float x, float y) { return std::atan2(x, hinge.y - y) * 17.f; }
static inline float rag(float a) { float x = std::cos(a) * .485f, y = std::sin(a) * .485f; return .480f + .020f * std::cos(ribAt(x, y)) * ss(.30f, -.1f, y) + .020f * std::sin(a * 3 + 1.1f) + .014f * vn(V(x * 18, y * 18, 2)); }
/** What grows on it: which kind, whose colour, how high the surface stands there. Kind 0 is bare shell. */
struct Stone { float h; float id; int col; bool gone; float grout; };
static Stone reef(float x, float y) {
  float r = std::sqrt(x * x + y * y), cover = ss(.45f, .32f, r + .13f * fbm(V(x * 5, y * 5, 1.3f), 2)), F = 6.4f; auto pick = [&](float f, float z) { return vor(V(x * f + .3f * vn(V(x * 9, y * 9, 1)), y * f, z), .85f); };
  auto close = [&](const Cell &c, float f) { return std::sqrt((x * f - c.c.x) * (x * f - c.c.x) + (y * f - c.c.y) * (y * f - c.c.y)); }; Cell c = pick(F, 4.5f), c2 = pick(15.f, 9.5f); float R = .26f + .26f * ((c.id >> 4) & 15) / 15.f, a = close(c, F); if (a > R * 1.3f) { c = c2; F = 15.f; R = .28f + .2f * ((c.id >> 4) & 15) / 15.f; a = close(c, F); }
  // Colonies keep to their own ground, so the colour changes by the hand's breadth and not by the head.
  Cell zone = vor(V(c.c.x / F * 4.2f + 3.1f, c.c.y / F * 4.2f, 2.5f), .9f); static const int ZC[6] = {1, 3, 2, 4, 1, 6}; int col = ZC[(zone.id >> 5) % 6]; if (((c.id >> 9) & 15) == 0) col = 5; float id = ((c.id >> 14) & 255) / 255.f;
  float rr = std::sqrt(c.c.x * c.c.x + c.c.y * c.c.y) / F; if (cover < .4f || rr > .40f || ((c.id >> 22) & 15) < 2) R *= rr > .43f ? 0 : .55f; float k = a / std::max(R * 1.35f, .001f); float dome = k < 1 ? std::sqrt(1 - k * k) : 0;
  if (dome > .06f) { float h = R * .84f / F * dome, m = 0; int kind = (zone.id >> 18) & 3; if (F > 10) kind = 3; if (kind < 2) m = .0045f * std::sin(9 * vn(V(x * 26, y * 26, col)) + 5 * vn(V(x * 11, y * 11, col + 3.f))); else { Cell q = vor(V(x * 92, y * 92, col), .8f); m = .0042f * ss(.52f, .25f, q.a) - .0052f * ss(.24f, .10f, q.a); } return {h + m * ss(.05f, .35f, dome), id, col, false, m}; }
  float rb = ribAt(x, y), ring = len(V(x, y, 0) - hinge); return {.0075f * std::cos(rb) + .0016f * std::sin(ring * 190 + 2 * vn(V(x * 12, y * 12, 0))), id, 0, true, std::cos(rb)};
}
/** Stag's-horn and tube sponges that stand up off the valve. Slab frame, y outward. */
struct Stem { V a, b; float ra, rb; int col; bool tube; }; static std::vector<Stem> STEMS;
static bool grow() {
  auto on = [](float x, float y) { return V(x, -.62f * (x * x + y * y) + .006f, y); }; static const float T[6][3] = {{-.17f, .20f, 1}, {.22f, .08f, 5}, {-.24f, -.14f, 3}, {.10f, -.25f, 1}, {.05f, .28f, 4}, {.30f, -.12f, 2}};
  for (int i = 0; i < 6; i++) { V o = on(T[i][0], T[i][1]); int n = i % 2 ? 4 : 6; for (int k = 0; k < n; k++) { float a = k * 6.283f / n + h1(i, k, 3) * 1.2f, lean = .35f + .55f * h1(i, k, 4), l = (i % 2 ? .075f : .062f) * (.8f + .6f * h1(i, k, 5)); V d = norm(V(std::cos(a) * lean + o.x * .8f, 1, std::sin(a) * lean + o.z * .8f)); if (i % 2) { STEMS.push_back({o + V(std::cos(a), 0, std::sin(a)) * .022f, o + V(std::cos(a), 0, std::sin(a)) * .022f + d * l, .0135f, .0175f, (int)T[i][2], true}); continue; } V m = o + d * l; STEMS.push_back({o, m, .0145f, .0110f, (int)T[i][2], false}); for (int j = 0; j < 2; j++) { float b = a + (j ? .9f : -.9f); V e = norm(d + V(std::cos(b), .1f, std::sin(b)) * .65f); STEMS.push_back({m, m + e * (l * (.55f + .4f * h1(i, k, 7 + j))), .0100f, .0060f, (int)T[i][2], false}); } } }
  return true;
}
static const bool GROWN = grow();
static float slab(V p, bool fine, Stone *st) {
  V q = SH.in(p); float x = q.x, y = q.z, r = std::sqrt(x * x + y * y), up = q.y + .62f * r * r; if (r > .64f || up > .27f || up < -.16f) return std::max(r - .56f, std::max(up - .19f, -up - .09f));
  float a = std::atan2(y, x), rim = rag(a) - .10f * std::max(0.f, y > 0 ? std::fabs(x) - .33f : 0.f); Stone s = reef(x, y); if (st) *st = s;
  float t = .020f + .010f * ss(.45f, .2f, r), top = (up - s.h) * (s.gone ? .9f : .62f), bot = -up - t + .006f * std::cos(ribAt(x, y)), side = (r - rim) * .85f; float d = smax(smax(top, bot, .006f), side, .007f);
  if (up < .20f) for (const Stem &k : STEMS) { V m = (k.a + k.b) * .5f; if (len(q - m) > .12f) { d = std::min(d, len(q - m) - .085f); continue; } float e = cap(q, k.a, k.b, k.ra, k.rb); if (k.tube) { V n = norm(k.b - k.a); float h = dot(q - k.b, n); e = smax(e, h, .004f); e = smax(e, -std::max(len(q - k.b - n * h) - k.rb * .62f, -h - .03f), .003f); } if (fine) e -= .0016f * std::sin(len(q - k.a) * 520) * (k.tube ? .5f : 1) + .0012f * vn(q * 240); if (e < d && st) *st = {0, .85f, k.col, false, k.tube ? 2.f : 1.f + cl(along(q, k.a, k.b))}; d = smin(d, e, .010f); }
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
    // A ring through the left fin, and somebody's tooth on it.
    float w, ed; float fi = fin(p, w, ed); if (fine) fi -= .0006f * std::sin(ed * 90 + 3 * vn(p * 70)); { V jn = V(std::fabs(hq.x), hq.y, hq.z) - V(.112f, .030f, -.020f); float in = ss(.075f, .020f, len(jn)); if (fi < best) { if (o) { float hw = in; std::memset(o->w, 0, sizeof o->w); o->w[HEAD] = hw; o->w[L ? FINL : FINR] = 1 - hw; mat = M_SKIN; A = 1; B = 1 + ed; Q = hq; } } best = smin(best, fi, .010f); }
    { V c(.262f, -.070f, -.098f); V q = hq - c; put(torus(V(q.x, q.z, q.y), .0125f, .0022f), M_BRASS, {{FINL, 1}}); V t = hq - V(.262f, -.108f, -.096f); put(cap(t, V(0, .012f, 0), V(.002f, -.040f, .006f), .0105f, .0010f), M_HORN, {{FINL, 1}}, 1); }
  }
  for (auto &f : OPEN) if (L) put(claw(p, f, .052f), M_HORN, {{TIPL, 1}}); if (L) put(claw(p, THUMB, .046f), M_HORN, {{THUMBL, 1}});
  if (p.y < .09f) { static const V T1[3] = {{.206f, .038f, .160f}, {.294f, .042f, .188f}, {.384f, .036f, .150f}}, T2[3] = {{.198f, .020f, .196f}, {.296f, .021f, .232f}, {.404f, .019f, .184f}}; for (int i = 0; i < 3; i++) { V d = norm(V(T2[i].x - T1[i].x, 0, T2[i].z - T1[i].z)), a = T2[i] + V(0, .004f, 0); put(smin(cap(s, a, a + d * .024f + V(0, .003f, 0), .0135f, .010f), cap(s, a + d * .024f + V(0, .003f, 0), a + d * .052f + V(0, -.017f, 0), .010f, .0012f), .006f), M_HORN, {{L ? TOEL : TOER, 1}}); } }

  // The shell and what grows on it.
  { Stone st{0, 0, 0, false, 0}; float d = slab(p, fine, &st); V q = SH.in(p); float up = q.y + .62f * (q.x * q.x + q.z * q.z); bool top = up > -.006f; put(d, top && !st.gone ? M_TILE : M_MORTAR, {{SHELL, 1}}, st.id + (st.grout > .9f ? st.grout : 0), (float)st.col, V(q.x, up, q.z)); }
  float bd = trunk(p); // straps are fitted to the bare body
  auto strap = [&](float across, float wide, float thick, int m, std::initializer_list<std::pair<int, float>> w, float u = 0, float lift = 0) { float t = std::fabs(bd - thick * .5f - lift) - thick * .5f, e = std::fabs(across) - wide; float d = smax(t, e, .005f) - (fine ? .0004f * vn(p * 160) : 0); put(d, m, w, u, across / wide); };
  if (o == nullptr || true) {
    if (p.y > .70f && p.y < 1.25f && s.x < .36f && len(hq - V(0, 0, .03f)) > .165f) {
      float c1 = (s.x - .150f) + (p.y - 1.00f) * .34f; if (p.z > -.12f) strap(c1, .026f, .010f, M_LEATHER, {}, p.y);                                       // over each shoulder
      float c2 = p.y - .925f + .10f * s.x; if (s.x < .30f) strap(c2, .020f, .009f, M_LEATHER, {}, s.x, .004f);                                                // across the chest
      { V q = p - V(0, .925f, .216f); float R = std::sqrt(q.x * q.x + q.y * q.y), a = std::remainder(std::atan2(q.x, q.y), 6.2832f / 5); V c(std::sin(a) * R, std::cos(a) * R, q.z); float star = smin(cap(c, V(0), V(0, .060f, -.006f), .0175f, .0060f), ell(q, V(0), V(.026f, .026f, .013f)), .010f); if (fine) star -= .0016f * std::cos(R * 520) * gauss(a * R, .006f) + .0010f * vn(q * 300); put(star, M_ENAMEL, {{CHEST, .5f}, {SPINE, .5f}}, 9); }
      for (int i = 0; i < 2; i++) { V q = s - V(.150f + (i ? .055f : -.035f), i ? .900f : 1.075f, i ? .175f : .185f); (void)q; }
    }
    if (p.y > .50f && p.y < .90f && s.x < .32f) {
      float bend = p.y - .690f + .10f * (p.z + .06f) + .012f * std::sin(p.x * 7); strap(bend, .034f, .015f, M_LEATHER, {{HIPS, 1}}, std::atan2(p.x, p.z), .006f);
      { V q = p - V(.012f, .690f - .020f, .166f); float an = std::atan2(q.x, q.y + .045f), R = std::sqrt(q.x * q.x + (q.y + .045f) * (q.y + .045f)); float d = smax(ell(q, V(0, 0, 0), V(.052f, .050f, .020f)) , R - .088f - .004f * std::cos(an * 19), .004f) - (fine ? .0028f * std::cos(an * 19) * ss(.02f, .06f, R) : 0); put(d * .8f, M_GLAZE, {{HIPS, 1}}, R * 4, an); }
      // Teeth and small shells on a string at the right hip.
      for (int i = 0; i < 4; i++) { V c(-.150f - .022f * i, .600f - .014f * (i % 2) - .012f * i, .128f - .030f * i), k = p - c; if (i % 2) put(ell(V(k.x * .75f + k.z * .66f, k.y, -k.x * .66f + k.z * .75f), V(0), V(.022f, .024f, .009f)) - (fine ? .0014f * std::cos(std::atan2(k.x + k.z, k.y + .02f) * 16) : 0), M_GLAZE, {{HIPS, .6f}, {THIGHR, .4f}}, .1f); else put(cap(p, c + V(0, .022f, 0), c + V(-.004f, -.042f, .010f), .0125f, .0012f), M_HORN, {{HIPS, .6f}, {THIGHR, .4f}}, 1); put(cap(p, c + V(0, .02f, 0), c + V(.012f, .085f, 0), .0026f, .0026f), M_ROPE, {{HIPS, 1}}); }
      { V q = p - V(.232f, .640f, .000f); q = V(q.z, q.y, q.x) + V(0, 0, 0); float d = box(q, V(.052f, .055f, .030f), .018f); d = smin(d, box(q - V(0, .030f, .012f), V(.055f, .030f, .024f), .010f), .003f); put(d - (fine ? .001f * vn(p * 60) : 0), M_LEATHER, {{HIPS, .8f}, {THIGHL, .2f}}, 4); put(cyl(V(q.x, q.z - .036f, q.y - .008f), .008f, .005f), M_BRASS, {{HIPS, .8f}, {THIGHL, .2f}}); }
    }
    // Weed hung from the belt, front and back, in torn ribbons.
    if (p.y > .26f && p.y < .74f && s.x < .26f) for (int k = 0; k < 2; k++) {
      float v = cl((.700f - p.y) / .40f), w = (k ? .165f : .125f) + .030f * v, u = (p.x + (k ? 0 : .012f)) / w, fold = .020f * v * std::sin(u * 7.5f + (k ? 1 : 0) + v * 1.4f) + .008f * std::sin(u * 15 + 3 * v) * v, zc = k ? -.225f - .060f * v + .05f * u * u : .176f + .055f * v - .055f * u * u, hemY = .315f + .018f * std::sin(u * 9 + k * 2) + .030f * std::fabs(vn(V(u * 6, k * 5.f, 1))), th = .0062f, n5 = (u + 1) * 2.7f + .25f * std::sin(v * 5 + k), id = std::floor(n5), fr = std::fabs(n5 - id - .5f); hemY += .11f * h1((int)id, k, 8) - .02f; float tip = cl((hemY + .10f - p.y) / .10f), d = smax(std::fabs(p.z - zc - fold - .012f * (h1((int)id, k, 9) - .5f) * v) - th - .004f * gauss(fr, .10f), std::max((std::fabs(u) - 1) * w, std::max(hemY - p.y, std::max(p.y - .712f, (fr - .5f + .20f * ss(.05f, .4f, v) * (.7f + .5f * std::fabs(vn(V(p.y * 38, id, 2)))) + .28f * tip) * w * .37f))), .005f) * .70f; if (fine) d -= .0012f * vn(V(p.x * 160, p.y * 50, k)); u = fr; float wv = ss(.02f, .5f, v); put(d, M_CLOTH, {{HIPS, 1 - wv}, {k ? FLAPB : FLAPF, wv}}, u, v); }
    // Arms: on the left a ribbed valve and a length of whelk; on the right cord and an urchin.
    float ta = along(s, shol, elb), tf = along(s, elb, wri);
    if (s.x > .22f && p.y > .5f) {
      if (L) {
        { V a = norm(V(.62f, .74f, .06f)); Frame F = frame(shol + V(-.004f, -.012f, 0), a, V(0, 0, 1)); V q = F.in(p); float R = len(V(q.x, q.y * 1.05f, q.z * .94f)), t = R - .150f, an = std::atan2(q.z, q.x), lim = -(q.y - .022f - .012f * std::cos(an * 15)), rib = std::cos(an * 15) * ss(1.0f, .55f, q.y / .150f); t = std::fabs(t - .0062f * rib) - .0050f; float d = smax(t, lim, .006f) * .85f; if (fine) d -= .0012f * std::sin(q.y * 330 + 2 * vn(q * 20)); put(d, M_GLAZE, {{ARML, .55f}, {CLAVL, .45f}}, q.y * 3, an, q);
          bd = base; float c = std::fabs(ta - .62f) * .33f; strap(c, .015f, .009f, M_LEATHER, {}, ta, .002f); }
        { V q = p - elb; V f = norm(wri - elb); float t = dot(q, f), r = len(q - f * t), R = .079f - .10f * (t - .10f) * .9f + .012f * std::fabs(t - .14f) / .10f * .5f, tt = std::fabs(r - R) - .0065f, lim = std::fabs(t - .150f) - .082f; V side = norm(cross(f, V(0, 1, 0))); float open = dot(q, side); (void)open; V g = norm(q - f * t); float gap = .35f - std::fabs(std::acos(cl(dot(g, norm(V(-.8f, -.5f, -.3f))), -1, 1))); float d = smax(smax(tt, lim + .010f * std::fabs(vn(p * 24)), .005f), gap * .07f, .004f); { float an = std::atan2(dot(g, side), dot(g, norm(cross(side, f)))), w = t * 21.f + an * .159f, kn = w - std::floor(w) - .5f; d -= .0080f * gauss(kn, .22f) + .010f * gauss(kn, .16f) * std::pow(std::max(0.f, std::cos(an * 6)), 6.f); d *= .72f; if (fine) d -= .0010f * std::sin(w * 44); } put(d, M_GLAZE, {{FOREL, 1}}, t); }
      } else {
        { V a = norm(V(-.56f, .80f, .14f)); Frame F = frame(mir(shol) + V(.006f, .050f, .004f), a, V(0, 0, 1)); V q = F.in(p) - V(0, -.012f, 0); if (len(q) < .24f) { float l = len(q); V n = q * (1 / std::max(l, .001f)); float d = ell(q, V(0), V(.108f, .082f, .108f)); float lat = std::acos(cl(n.y, -1, 1)) * 5.2f, row = std::floor(lat), cnt = std::max(1.f, std::floor(std::sin((row + .5f) / 5.2f) * 21.f)), lon = (std::atan2(n.z, n.x) + 3.1416f) / 6.2832f * cnt + row * .37f, ci = std::floor(lon), A0 = (ci + .5f - row * .37f) / cnt * 6.2832f - 3.1416f, B0 = (row + .5f) / 5.2f; if (row < 7) { V e(std::sin(B0) * std::cos(A0), std::cos(B0), std::sin(B0) * std::sin(A0)); float L0 = .048f + .040f * h1((int)row, (int)ci, 5), R0 = 1 / std::sqrt((e.x * e.x + e.z * e.z) / (.108f * .108f) + e.y * e.y / (.082f * .082f)); d = smin(d, cap(q, e * (R0 - .01f), e * (R0 + L0), .0072f, .0012f) * .55f, .006f); } put(d * .8f, M_ENAMEL, {{ARMR, .5f}, {CLAVR, .5f}}, cl((l - .085f) / .09f)); } }        bd = base; if (tf > .22f && tf < 1.0f) { float n = tf * 17.f, k = std::fabs(n - std::floor(n) - .5f), d = std::max(bd - .0125f * std::sqrt(std::max(0.f, 1 - 3.6f * k * k)) - .0015f, std::fabs(tf - .60f) * .344f - .115f) ; if (fine) { V f = norm(mir(wri) - mir(elb)), q = p - mir(elb); q = q - f * dot(q, f); d -= .0014f * std::sin(std::atan2(q.x, dot(q, cross(f, V(1, 0, 0)))) * 26 + n * 9); } put(d, M_ROPE, {}, tf); }
      }
    }
    // Shins: leather wound on, and one iron ring it never got off.
    bd = base; if (p.y < .36f && p.y > .08f) { float t = along(s, knee, ankle); if (t > .28f && t < 1.05f) { float n = t * 7.5f + (L ? 0 : .4f) + .4f * std::atan2(s.x - mix(knee, ankle, t).x, s.z - mix(knee, ankle, t).z), k = n - std::floor(n), d = std::max(bd - .0035f - .0065f * k, std::fabs(t - .66f) * .36f - .118f); put(d - (fine ? .0008f * vn(p * 90) : 0), M_LEATHER, {}, t, k); } if (false) { V c = mir(mix(knee, ankle, .90f)); V a = norm(mir(knee) - mir(ankle)); Frame F = frame(c, norm(a + V(.12f, 0, 0)), V(0, 0, 1)); put(torus(F.in(p), .063f, .0095f), M_IRON, {{SHINR, 1}}); } }
    // Barnacles where it has sat too long.
    if (fine || true) { Cell c = vor(p * 27, .8f); if ((c.id & 15) < 3 && best < .03f && mat != M_EYE) { V k = c.c * (1 / 27.f); float r = .0085f + .004f * ((c.id >> 5) & 7) / 7.f; bool ok = (p.y > 1.08f && s.x > .15f && s.x < .30f && p.z < .16f) || (len(HD.in(k) - V(-.070f, .108f, -.02f)) < .055f) || (len(mir(k) - shol - V(.02f, .05f, -.06f)) < .09f) || (len(k - mir(knee) - V(0, .10f, .0f)) < .09f); float at = ok ? flesh(k, nullptr, mouth) : 1; if (ok && std::fabs(at) < .012f && (mat == M_SKIN || !o)) { float R = len(p - k), hh = bd - at * 0; float cone = smax(R - r * 1.25f, hh - .0085f + .45f * std::max(0.f, R - .3f * r), .003f); cone = smax(cone, -(sph(p, k + norm(k - V(0, 1, 0)) * .0f, r * .42f) - .000f + (hh < .003f ? 1 : 0)), .001f); if (cone < best) { best = cone; if (o) { mat = M_BARN; A = R / r; } } } } }
  }
  // Its club: a long bone, and on the end of it a lump of reef set with teeth that are not its own.
  { V m = mir(p), q = PIPE.in(m); if (len(q - V(0, .22f, 0)) < .75f) { float ang = std::atan2(q.z, q.x), r = std::sqrt(q.x * q.x + q.z * q.z); std::initializer_list<std::pair<int, float>> w = {{WEAPON, 1}};
      float sh = cap(q, V(0, -.215f, 0), V(0, .640f, 0), .0190f + .010f * ss(.30f, .60f, q.y) + .008f * ss(-.12f, -.21f, q.y), .0190f + .010f * ss(.30f, .60f, q.y) + .008f * ss(-.12f, -.21f, q.y)); for (float e : {-1.f, 1.f}) sh = smin(sh, ell(q, V(e * .020f, -.236f, .004f * e), V(.026f, .030f, .026f)), .014f); if (fine) sh -= .0012f * fbm(V(q.x * 60, q.y * 14, q.z * 60), 3); put(sh, M_HORN, w, .2f);
      { float n = q.y * 58, k = std::fabs(n - std::floor(n) - .5f), d = std::max(r - .0195f - .0050f * std::sqrt(std::max(0.f, 1 - 3.6f * k * k)), std::fabs(q.y - .012f) - .105f); float d2 = std::max(r - .0300f - .0060f * std::sqrt(std::max(0.f, 1 - 3.6f * k * k)), std::fabs(q.y - .530f) - .038f); d = std::min(d, d2); if (fine) d -= .0008f * std::sin(ang * 14 + n * 7); put(d, M_ROPE, w, q.y); }
      V k = q - V(0, .655f, 0); float lump = ell(k, V(0), V(.078f, .108f, .072f)); if (lump < .12f) { lump -= .016f * vn(k * 17) + (fine ? .0075f * fbm(k * 44, 3) : 0); Cell c = vor(k * 60, .9f); if (fine) lump += .0040f * ss(.30f, .14f, c.a); put(lump * .8f, M_TILE, w, .45f, 7, V(9)); for (int i = 0; i < 11; i++) { float a = i * 2.39996f, y = -.075f + .150f * (i + .5f) / 11; V d = norm(V(std::cos(a), .35f * (y / .075f), std::sin(a))); V b(d.x * .070f * std::sqrt(1 - y * y * 60), y, d.z * .066f * std::sqrt(1 - y * y * 60)); float tl = .050f + .028f * h1(i, 3, 3); V e = b + d * tl + V(0, .016f, 0); float t = along(k, b, e); V sd = norm(cross(d, V(0, 1, 0))); float wd = std::fabs(dot(k - b, sd)); put(smax(cap(k, b, e, .0190f, .0015f), wd - .009f * (1.1f - cl(t)), .004f), M_HORN, w, 1); } } } }
  if (o) { o->d = best; o->m = mat; o->q = Q; o->a = A; o->b = B; float t = 0; for (float x : o->w) t += x; if (t <= 0) { o->w[CHEST] = 1; t = 1; } for (float &x : o->w) x /= t; }
  return best;
}

/** Colour, roughness and metal of a point on the surface. `n` is the detailed normal, `cav` -1 (crease) to 1 (edge), `ao` how open it is. */
struct Skin { V c; float r, m; };
static Skin paint(V p, V n, const Out &o, float cav, float ao) {
  Skin k{V(.2f), .7f, 0}; float n1 = fbm(p * 9, 4), n2 = fbm(p * 32 + V(4), 3), n3 = vn(p * 140), dirt = ss(.15f, -.5f, cav) , edge = ss(.10f, .60f, cav);
  switch (o.m) {
    case M_SKIN: {
      V dark = rgb(0x14252a), mid = rgb(0x41594f), pale = rgb(0xa39168), red = rgb(0x9c4030), moss = rgb(0x24463c); float belly = cl(-n.y * .45f + .15f + .9f * gauss(p.x, .14f) * ss(.05f, .20f, p.z) * ss(1.12f, .95f, p.y) * ss(.5f, .7f, p.y)); float back = cl(n.y * .75f + .15f + .5f * ss(.05f, -.2f, p.z));
      V c = mix(mid, pale, cl(belly + .25f * n1)); c = mix(c, dark, cl(back * (.55f + .9f * n1)) * .85f); Cell s = vor(p * 21 + V(n1, n2, 0) * .7f, 1); c = mix(c, dark, ss(.40f, .22f, s.a) * back * .75f * ((s.id & 3) != 0)); c = mix(c, moss, ss(.1f, .5f, n2) * back * .45f);
      V h = o.q; bool head = len(h) < .34f && p.z > .2f; if (head) { float ax = std::fabs(h.x); float mu = o.a; c = mix(c, red, .75f * ss(.022f, .004f, mu) * (mu < .5f)); c = mix(c, red, .40f * gauss(h.z - .235f, .03f) * gauss(ax, .04f)); float er = len(V(ax, h.y, h.z) - eyeC); c = mix(c, red * .55f, .75f * ss(.044f, .029f, er)); c = mix(c, pale, .35f * ss(.0f, .5f, cav) * ss(.05f, .09f, h.y)); { float s2 = h.x - .078f - .20f * (h.y - .03f); if (h.y > -.045f && h.y < .105f && h.z > .06f) c = mix(c, rgb(0xb98a78), .8f * gauss(s2, .006f)); } }
      if (o.b > 0) { float e = cl(o.b - 1); c = mix(c, rgb(0x6e3d30), ss(.25f, .75f, e)); c = mix(c, rgb(0xa8492f), ss(.70f, .92f, e) * .7f); c = mix(c, dark, .55f * ss(.1f, .5f, n2)); }
      float knuck = 0; for (auto &f : OPEN) knuck += gauss(len(p - f.p[1]), .022f); c = mix(c, red * .8f, cl(knuck) * .4f);
      c = mix(c, rgb(0x5a3b2c), .45f * ss(.0f, .5f, fbm(p * 14 + V(7), 3))); c = c * (1 + .40f * n2 + .12f * n3); c = c * mix(1.f, .34f, dirt); c = mix(c, c * 1.45f + V(.012f, .010f, .006f), edge * .6f); c = mix(c, rgb(0x2b2118), .55f * ss(.24f, .02f, p.y)); k = {c, mix(.56f, .34f, ss(-.2f, .5f, n1)) + .18f * dirt, 0}; break; }
    case M_HORN: { V c = mix(rgb(0xc9b78c), rgb(0x4d3a26), o.a > .5f ? cl(.18f + .5f * n1 + .7f * dirt) : cl(.55f + .7f * n1)); if (o.a > .5f) { float root = 0; c = mix(c, rgb(0x7a4a2c), .5f * dirt + root); } k = {c * (1 + .2f * n3), .38f, 0}; break; }
    case M_GUM: k = {mix(rgb(0x6e2a26), rgb(0x1a0a0a), ss(.17f, .10f, o.q.z)) * (1 + .3f * n2), .22f, 0}; break;
    case M_EYE: { V d = norm(o.q), f = norm(V(.10f, -.06f, 1)); float a = std::acos(cl(dot(d, f), -1, 1)); V u = d - f * dot(d, f); float pup = std::sqrt((u.x * .42f) * (u.x * .42f) + u.y * u.y); float ir = ss(.86f, .74f, a); V c = mix(rgb(0x7d6a4c) * (.7f + .5f * n2), rgb(0xc4761a) * (.75f + .5f * std::fabs(vn(V(std::atan2(u.y, u.x) * 9, a * 6, 0)))), ir); c = mix(c, rgb(0xf2c65a), ir * gauss(a - .30f, .13f) * .5f); c = mix(c, V(.012f, .008f, .006f), ss(.150f, .115f, pup)); c = mix(c, rgb(0x2a130c), gauss(a - .82f, .07f) * .85f); c = mix(c, rgb(0x8a2f22), .5f * ss(.95f, 1.3f, a)); k = {c, .06f, 0}; break; }
    case M_LEATHER: { V c = mix(rgb(0x4d4a22), rgb(0x23260f), cl(.4f + n1)); c = mix(c, rgb(0x7a6a30), ss(.05f, .4f, n2) * .5f); c = mix(c, rgb(0x8e8a4a), edge * .6f); c = c * mix(1.f, .35f, dirt) * (1 + .25f * n3); k = {c, .40f + .2f * dirt - .1f * edge, 0}; break; }
    case M_BRASS: { float ver = cl(ss(-.15f, .35f, n1 + .5f * n2) * .75f + dirt * .8f - edge); V c = mix(rgb(0xb98336), rgb(0x3f7c6c), ver); if (o.a == 1) { float r = std::sqrt(o.q.x * o.q.x + o.q.y * o.q.y); c = mix(c, rgb(0x2a1c0c), .7f * gauss(r - .0215f, .0012f)); float u = o.q.x, v = o.q.y; bool four = (std::fabs(u + .008f) < .0016f && std::fabs(v) < .010f) || (std::fabs(v + .001f) < .0014f && u > -.016f && u < -.003f) || (std::fabs(u + .015f - (v > 0 ? v * .0f : 0)) < .0014f && v > -.001f && v < .010f), one = std::fabs(u - .007f) < .0016f && std::fabs(v) < .010f; if (four || one) c = c * .18f; } c = mix(c, c * .25f, dirt * .7f); c = mix(c, rgb(0xf0c477), edge * .8f); k = {c, mix(.32f, .78f, ver) + .06f * n2, 1 - ver * .92f}; break; }
    case M_IRON: { float rust = cl(.45f + 1.3f * n1 + .5f * n2 + .3f * dirt - .6f * edge); V c = mix(rgb(0x5b5a58), mix(rgb(0x6b3319), rgb(0x9a5427), cl(.5f + n2)), rust); c = c * mix(1.f, .45f, dirt); c = mix(c, rgb(0x9d9a94), edge * .75f); k = {c, mix(.38f, .88f, rust), 1 - rust * .9f}; break; }
    case M_ENAMEL: { V c = o.a > 5 ? mix(rgb(0xc4602c), rgb(0xe0a050), edge * .7f + .3f * n2) : mix(rgb(0x3a1a2c), mix(rgb(0x6d2f4c), rgb(0xb98a96), ss(.55f, 1.f, o.a)), ss(.15f, .45f, o.a)); c = c * mix(1.f, .4f, dirt) * (1 + .2f * n3); k = {c, .48f, 0}; break; }
    case M_CLOTH: { V c = mix(rgb(0x5e6424), rgb(0x2b3614), cl(.45f + n1 + .5f * n2)); c = mix(c, rgb(0x8a6a2c), ss(.15f, .55f, n2 + .5f * n1) * .7f); c = mix(c, rgb(0x9a9448), gauss(o.a, .07f) * .5f); c = c * mix(1.f, .4f, dirt) * (1 + .2f * n3); c = mix(c, c * 1.5f, edge * .5f); k = {c, .34f, 0}; break; }
    case M_ROPE: { V c = mix(rgb(0x8f7748), rgb(0x3d3120), cl(.35f + .9f * n1 + .7f * dirt)); k = {c * (1 + .3f * n3) * mix(1.f, .45f, dirt), .93f, 0}; break; }
    case M_TILE: { static const int C[8] = {0x8f8468, 0xb0503a, 0xbe8c48, 0xa2606a, 0x4d8078, 0x6c5f80, 0x8a8c50, 0x7d7560}; int i = (int)cl(o.b, 0, 7); V c = rgb(C[i]) * (.55f + .5f * cl(o.a - std::floor(o.a))); float tip = o.a > 1 ? cl(o.a - 1.85f) : 0; c = mix(c, rgb(0xe6d2b4), ss(.3f, 1.f, tip) * .75f + .45f * edge); c = mix(c, rgb(0x2b3a24), ss(.05f, .45f, n1 + .3f * n2) * .45f); c = c * mix(1.f, .38f, dirt) * (1 + .14f * n3); k = {c, .62f - .1f * edge, 0}; break; }
    case M_MORTAR: { float rb = o.q.x > 8 ? 0 : ribAt(o.q.x, o.q.z), ring = len(V(o.q.x, o.q.z, 0) - hinge); V c = mix(rgb(0xcdb48c), rgb(0x8c5a42), cl(.42f + .55f * std::sin(ring * 46 + 2 * n1) + .5f * n1)); c = mix(c, rgb(0x5a3a30), ss(.2f, -.9f, std::cos(rb)) * .55f); c = mix(c, rgb(0x33402a), ss(.0f, .45f, n1 + .4f * n2) * .65f); if (o.q.y < -.012f) c = mix(c, rgb(0xb89a92), .6f); c = c * mix(1.f, .45f, dirt); k = {c * (1 + .2f * n3), .58f, 0}; break; }
    case M_GLAZE: { V c = mix(rgb(0xd2b48c), rgb(0xa2543c), cl(.40f + .8f * std::sin(o.a * 62 + 3 * n1) * .5f + .5f * n1)); c = mix(c, rgb(0xe2cdb0), edge * .7f); c = mix(c, rgb(0x3a4430), ss(.10f, .5f, n1 + .3f * n2) * .5f); c = c * mix(1.f, .42f, dirt) * (1 + .1f * n3); k = {c, .38f + .25f * dirt, 0}; break; }
    case M_BARN: k = {mix(rgb(0xcfc8b4), rgb(0x2a241c), ss(.55f, .35f, o.a)) * (1 + .3f * n3), .88f, 0}; break;
  }
  k.c = V(cl(k.c.x, .004f, .95f), cl(k.c.y, .004f, .95f), cl(k.c.z, .004f, .95f)); k.r = cl(k.r, .05f, 1); k.m = cl(k.m); (void)ao; return k;
}
