// Quick look at a sculpt: sphere tracing with a sun, a sky and open-ness. g++ look.cpp; ./look out.ppm w h yaw pitch dist tx ty tz fov [fine]
#ifndef SCULPT
#define SCULPT "tileback.h"
#define FIELD tileback
#endif
#include SCULPT
#include <cstdio>
#include <cstdlib>
static V nrm(V p, float e, bool f) { V a(1, -1, -1), b(-1, -1, 1), c(-1, 1, -1), d(1, 1, 1); return norm(a * FIELD(p + a * e, f, nullptr) + b * FIELD(p + b * e, f, nullptr) + c * FIELD(p + c * e, f, nullptr) + d * FIELD(p + d * e, f, nullptr)); }
int main(int, char **v) {
  int W = atoi(v[2]), H = atoi(v[3]); float ya = atof(v[4]) * .0174533f, pi = atof(v[5]) * .0174533f, D = atof(v[6]); V T(atof(v[7]), atof(v[8]), atof(v[9])); float f = 1 / std::tan(atof(v[10]) * .0087266f); bool fine = !v[11] || atoi(v[11]);
  V dir(std::sin(ya) * std::cos(pi), std::sin(pi), std::cos(ya) * std::cos(pi)), C = T + dir * D, F = -dir, R = norm(cross(F, V(0, 1, 0))), U = cross(R, F), S = norm(V(-.55f, .75f, .65f)); std::vector<uint8_t> im(W * H * 3);
#pragma omp parallel for schedule(dynamic, 4)
  for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) {
    V d = norm(F * f + R * ((i + .5f - W * .5f) / (H * .5f)) + U * (-(j + .5f - H * .5f) / (H * .5f))); float t = std::max(.02f, D - 1.3f); bool hit = false; for (int k = 0; k < 220 && t < D + 1.6f; k++) { V p = C + d * t; float h = FIELD(p, fine && true, nullptr); if (h < .0006f) { hit = true; break; } t += std::max(h * .72f, .0006f); }
    V col(.055f, .070f, .070f); float g = 0; if (d.y < 0 && C.y > .3f) { float tg = -C.y / d.y; if (!hit || tg < t) { V p = C + d * tg; float h = 1; for (int k = 1; k < 5; k++) { float s = .05f * k * k; h = std::min(h, .25f + FIELD(p + V(0, s, 0), false, nullptr) / (s * 1.4f)); } float sh = 1; float q = .03f; for (int k = 0; k < 40 && q < 2.2f; k++) { float x = FIELD(p + S * q, false, nullptr); if (x < .002f) { sh = 0; break; } sh = std::min(sh, 10 * x / q); q += std::max(.02f, x * .8f); } col = V(.20f, .17f, .13f) * (V(2.2f, 1.7f, 1.1f) * sh + V(.25f, .33f, .36f) * cl(h)); hit = false; g = 1; } } (void)g;
    if (hit) { V p = C + d * t; Out o; FIELD(p, fine, &o); V n = nrm(p, .0007f, fine), n0 = nrm(p, .004f, false); float cav = (FIELD(p + n * .004f, fine, nullptr) - .004f) / .004f, cv = -((FIELD(p - n0 * .0f + n0 * .006f, fine, nullptr) + 0) - .006f) / .006f; (void)cav; cv = cl(-cv * 1.0f, -1, 1); float lap = 0; { V a = norm(cross(n0, std::fabs(n0.y) < .9f ? V(0, 1, 0) : V(1, 0, 0))), b = cross(n0, a); float e = .006f; for (V x : {a, -a, b, -b}) lap += FIELD(p + x * e, fine, nullptr); lap /= 4 * e; } float ao = 1; for (int k = 1; k < 6; k++) { float s = .008f * k * k; ao = std::min(ao, .15f + cl(FIELD(p + n * s, false, nullptr) / s)); } ao = cl(ao);
      Skin m = paint(p, n, o, cl(lap * 2.2f, -1, 1), ao); float sh = 1, q = .012f; for (int k = 0; k < 60 && q < 1.8f; k++) { float x = FIELD(p + n * .004f + S * q, false, nullptr); if (x < .0012f) { sh = 0; break; } sh = std::min(sh, 14 * x / q); q += std::max(.008f, x * .8f); }
      auto lit = [&](V l, V lc, float s) { float nl = cl(dot(n, l)); V hv = norm(l - d); float nh = cl(dot(n, hv)), nv = cl(-dot(n, d), .05f, 1), a = m.r * m.r, D2 = a * a / (3.1416f * std::pow(nh * nh * (a * a - 1) + 1, 2)), vis = .25f / (std::max(nl, .05f) * (1 - a * .5f) + a * .5f) / (nv * (1 - a * .5f) + a * .5f); V F0 = mix(V(.04f), m.c, m.m); float fr = std::pow(1 - cl(dot(hv, l)), 5); V sp = (F0 + (V(1) - F0) * fr) * (D2 * vis); float wrap = o.m == M_SKIN ? cl((dot(n, l) + .25f) / 1.25f) : nl; V dif = m.c * (1 - m.m) * .3183f; return (dif * (o.m == M_SKIN ? mix(nl, wrap, .6f) : nl) + sp * nl) * lc * s; };
      col = lit(S, V(9.5f, 7.4f, 5.0f), sh) + lit(norm(V(.8f, .35f, -.7f)), V(1.2f, 2.0f, 2.1f), ao) + lit(norm(V(.2f, .2f, 1)), V(.6f, .55f, .5f), ao); V sky = mix(V(.10f, .085f, .06f), V(.30f, .42f, .46f), n.y * .5f + .5f); col = col + m.c * (1 - m.m) * sky * ao; V r = d - n * (2 * dot(n, d)); V env = mix(V(.12f, .09f, .06f), V(.5f, .6f, .62f), ss(-.3f, .8f, r.y)); V F0 = mix(V(.04f), m.c, m.m); col = col + (F0 + V(.25f * (1 - m.r)) * std::pow(1 - cl(-dot(n, d)), 5)) * env * (ao * (1 - m.r * .6f)); }
    col = col * 1.05f; float a[3] = {col.x, col.y, col.z}; for (int c = 0; c < 3; c++) { float x = a[c]; x = (x * (2.51f * x + .03f)) / (x * (2.43f * x + .59f) + .14f); im[(j * W + i) * 3 + c] = (uint8_t)(255 * std::pow(cl(x), 1 / 2.2f)); }
  }
  FILE *o = fopen(v[1], "wb"); fprintf(o, "P6\n%d %d\n255\n", W, H); fwrite(im.data(), 1, im.size(), o); fclose(o);
}
