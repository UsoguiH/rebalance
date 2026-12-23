// Shared library behind make-creature.py: samples the sculpt on a grid, on vertices and on texels.
#include SCULPT
#define PI 3.14159265f
static float at(V p, bool f, Out *o) { return FIELD(p, f, o); }
static V grad(V p, float e, bool f) { V a(1, -1, -1), b(-1, -1, 1), c(-1, 1, -1), d(1, 1, 1); return norm(a * at(p + a * e, f, nullptr) + b * at(p + b * e, f, nullptr) + c * at(p + c * e, f, nullptr) + d * at(p + d * e, f, nullptr)); }
extern "C" {
int bones() { return NB; }
const char *bone(int i) { return BONE[i]; }
/** Distances on a grid; blocks far from the surface are filled with one coarse value. */
void grid(const float *o, float cell, const int *n, float *out) {
  const int B = 8;
#pragma omp parallel for schedule(dynamic, 1) collapse(2)
  for (int z = 0; z < n[2]; z += B) for (int y = 0; y < n[1]; y += B) for (int x = 0; x < n[0]; x += B) {
    V c(o[0] + (x + B * .5f) * cell, o[1] + (y + B * .5f) * cell, o[2] + (z + B * .5f) * cell); float d = at(c, false, nullptr); bool far = std::fabs(d) > B * cell * 1.9f;
    for (int k = z; k < std::min(z + B, n[2]); k++) for (int j = y; j < std::min(y + B, n[1]); j++) for (int i = x; i < std::min(x + B, n[0]); i++) out[(size_t)k * n[1] * n[0] + (size_t)j * n[0] + i] = far ? d : at(V(o[0] + i * cell, o[1] + j * cell, o[2] + k * cell), false, nullptr);
  }
}
/** Bone shares, material and open-ness of points on the surface. */
void points(const float *p, const float *nn, int n, float *w, int *m, float *ao) {
#pragma omp parallel for schedule(dynamic, 64)
  for (int i = 0; i < n; i++) {
    V q(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), N(nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]); Out o; at(q, false, &o); for (int b = 0; b < NB; b++) w[i * NB + b] = o.w[b]; m[i] = o.m;
    V a = norm(cross(N, std::fabs(N.y) < .9f ? V(0, 1, 0) : V(1, 0, 0))), b = cross(N, a); float open = 0; const int R = 48; for (int r = 0; r < R; r++) { float u = (r + .5f) / R, t = r * 2.399963f, s = std::sqrt(u), c = std::sqrt(1 - u); V d = a * (s * std::cos(t)) + b * (s * std::sin(t)) + N * c; float x = .008f, v = 1; for (int k = 0; k < 14 && x < .5f; k++) { float h = at(q + N * .005f + d * x, false, nullptr); if (h < .0015f) { v = cl(x / .5f); v *= v; break; } x += std::max(h, .008f); } open += v; } ao[i] = open / R;
  }
}
/** Colour, relief and gloss for every texel the triangles cover. out: rgb(3) normal(2) rough metal cavity cover */
void bake(const float *P, const float *N, const float *uv, const uint32_t *I, int nt, int S, float *out) {
#pragma omp parallel for schedule(dynamic, 16)
  for (int t = 0; t < nt; t++) {
    V p[3], n[3]; float u[3], v[3]; for (int k = 0; k < 3; k++) { uint32_t i = I[t * 3 + k]; p[k] = V(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); n[k] = V(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); u[k] = uv[i * 2] * S; v[k] = uv[i * 2 + 1] * S; }
    float den = (v[1] - v[2]) * (u[0] - u[2]) + (u[2] - u[1]) * (v[0] - v[2]); if (std::fabs(den) < 1e-9f) continue;
    V e1 = p[1] - p[0], e2 = p[2] - p[0]; float du1 = u[1] - u[0], du2 = u[2] - u[0], dv1 = v[1] - v[0], dv2 = v[2] - v[0];
    int x0 = std::max(0, (int)std::floor(std::min(u[0], std::min(u[1], u[2])) - 2)), x1 = std::min(S - 1, (int)std::ceil(std::max(u[0], std::max(u[1], u[2])) + 2)), y0 = std::max(0, (int)std::floor(std::min(v[0], std::min(v[1], v[2])) - 2)), y1 = std::min(S - 1, (int)std::ceil(std::max(v[0], std::max(v[1], v[2])) + 2));
    float area = std::fabs(den), l0 = std::sqrt((u[1] - u[2]) * (u[1] - u[2]) + (v[1] - v[2]) * (v[1] - v[2])), l1 = std::sqrt((u[0] - u[2]) * (u[0] - u[2]) + (v[0] - v[2]) * (v[0] - v[2])), l2 = std::sqrt((u[1] - u[0]) * (u[1] - u[0]) + (v[1] - v[0]) * (v[1] - v[0]));
    for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
      float px = x + .5f, py = y + .5f, a = ((v[1] - v[2]) * (px - u[2]) + (u[2] - u[1]) * (py - v[2])) / den, b = ((v[2] - v[0]) * (px - u[2]) + (u[0] - u[2]) * (py - v[2])) / den, c = 1 - a - b;
      float out3 = std::max(std::max(-a * area / l0, -b * area / l1), -c * area / l2); if (out3 > 1.8f) continue; // a little past the edge, so seams do not show
      float cover = out3 <= 0 ? 2.f : 1.f - out3 * .3f, *o = out + ((size_t)y * S + x) * 9; if (o[8] >= cover) continue;
      V q = p[0] * a + p[1] * b + p[2] * c, nn = norm(n[0] * a + n[1] * b + n[2] * c), s = q; for (int k = 0; k < 4; k++) { float d = at(s, true, nullptr); if (std::fabs(d) < .0002f) break; V g = grad(s, .0012f, false); V m = s - g * cl(d, -.004f, .004f); if (len(m - q) > .012f) break; s = m; }
      V nf = grad(s, .00065f, true); if (dot(nf, nn) < .12f) nf = norm(nf + nn * (.35f - dot(nf, nn)));
      float lap = 0; { V A = norm(cross(nn, std::fabs(nn.y) < .9f ? V(0, 1, 0) : V(1, 0, 0))), B = cross(nn, A); for (V d : {A, -A, B, -B}) lap += at(s + d * .005f, true, nullptr); lap /= .02f; float wide = 0; for (V d : {A, -A, B, -B}) wide += at(s + d * .016f, false, nullptr); lap = lap * 1.6f + wide / .064f * .9f; } float cav = cl(lap, -1, 1);
      Out r; at(s, true, &r); Skin k = paint(s, nf, r, cav, 1);
      V g1 = cross(e2, nn), g2 = cross(nn, e1), T = g1 * du1 + g2 * du2, Bt = g1 * dv1 + g2 * dv2; float mx = std::max(dot(T, T), dot(Bt, Bt)), kk = mx > 0 ? 1 / std::sqrt(mx) : 0; T = T * kk; Bt = Bt * kk;
      V cx = cross(Bt, nn), cy = cross(nn, T); float dt = dot(T, cx); V tn(dot(nf, cx) / dt, dot(nf, cy) / dt, dot(nf, nn)); { V res = nf - T * tn.x - Bt * tn.y; tn.z = dot(res, nn); } tn = norm(tn);
#pragma omp critical(put)
      if (o[8] < cover) { o[0] = k.c.x; o[1] = k.c.y; o[2] = k.c.z; o[3] = tn.x; o[4] = tn.y; o[5] = k.r; o[6] = k.m; o[7] = cl(.5f + .5f * cav); o[8] = cover; }
    }
  }
}
}
