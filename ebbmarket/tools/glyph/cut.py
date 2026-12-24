"""Draws the two title faces of the game, stroke by stroke. python cut.py out_dir"""
import sys
from shapely.geometry import LineString, MultiPolygon, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
H = 700
def face(W, s, c, spur, side, wide):
    """W: width between stem middles; s: stroke; c: corner cut; spur: how far the little feet stand out."""
    b, t, h = s / 2, H - s / 2, H * .52; k = 120 if not wide else 105
    def G(w=1.0):
        l, r = 0, W * w; return l, r, (l + r) / 2
    g = {}
    def add(ch, lines, w=1.0): g[ch] = (lines, W * w)
    l, r, m = G(); p = spur
    add('A', [[(l, 0), (l, t - c * 2.1), (l + c * 1.25, t), (r - c * 1.25, t), (r, t - c * 2.1), (r, 0)], [(l, H * .30), (r, H * .30)], [(l - p, b), (l + p, b)], [(r - p, b), (r + p, b)]])
    bowl = lambda y0, y1, x=r: [(l - p, y1), (x - c, y1), (x, y1 - c), (x, y0 + c), (x - c, y0), (l - p, y0)]
    add('B', [[(l, b), (l, t)], [(l - p, t), (r - c, t), (r - 8, t - c), (r - 8, h + c * .8), (r - c, h), (l, h)], [(r - c, h), (r, h - c * .8), (r, b + c), (r - c, b), (l - p, b)]])
    C = [(r, t - k), (r, t - c), (r - c, t), (l + c, t), (l, t - c), (l, b + c), (l + c, b), (r - c, b), (r, b + c)]
    add('C', [C + [(r, b + k)], [(r, t), (r, t - k)]])
    add('D', [bowl(b, t), [(l, b), (l, t)]])
    e = .92; R = W * e
    add('E', [[(l, b), (l, t)], [(l - p, t), (R, t), (R, t - k * .8)], [(l, h), (R * .74, h)], [(R * .74, h - k * .38), (R * .74, h + k * .38)], [(l - p, b), (R, b), (R, b + k * .8)]], e)
    add('F', [[(l, 0), (l, t)], [(l - p, t), (R, t), (R, t - k * .8)], [(l, h), (R * .74, h)], [(R * .74, h - k * .38), (R * .74, h + k * .38)], [(l - p, b), (l + p, b)]], e)
    add('G', [C[:-1] + [(r, b + c), (r, h * .86), (m, h * .86)], [(r, t), (r, t - k)]])
    add('H', [[(l, 0), (l, H)], [(r, 0), (r, H)], [(l, h), (r, h)], [(l - p, t), (l, t)], [(l - p, b), (l, b)], [(r, t), (r + p, t)], [(r, b), (r + p, b)]])
    i = .30; I = W * i
    add('I', [[(I / 2, 0), (I / 2, H)], [(I / 2 - s / 2 - p, t), (I / 2 + s / 2 + p, t)], [(I / 2 - s / 2 - p, b), (I / 2 + s / 2 + p, b)]], i)
    add('J', [[(r - p * 2.4, t), (r, t), (r, b + c), (r - c, b), (l + c, b), (l, b + c), (l, b + k)]], 1)
    add('K', [[(l, 0), (l, H)], [(r, H + 9), (r, t - c), (l + s * .9, h), (r, b + c), (r, -9 + 9)], [(l, h), (l + s, h)], [(l - p, t), (l, t)], [(l - p, b), (l, b)]])
    add('L', [[(l, b), (l, H)], [(l - p, t), (l + p, t)], [(l - p, b), (R, b), (R, b + k)]], e)
    M = W * 1.32
    add('M', [[(l, 0), (l, t), (l + s * .3, t), (M / 2, h * .82), (M - s * .3, t), (M, t), (M, 0)], [(l - p, t), (l, t)], [(M, t), (M + p, t)], [(l - p, b), (l + p, b)], [(M - p, b), (M + p, b)]], 1.32)
    add('N', [[(l, 0), (l, t), (l + s * .3, t), (r - s * .1, b), (r, b), (r, H)], [(l - p, t), (l, t)], [(l - p, b), (l + p, b)], [(r - p, t), (r + p, t)]])
    ring = [(l + c, t), (r - c, t), (r, t - c), (r, b + c), (r - c, b), (l + c, b), (l, b + c), (l, t - c), (l + c, t), (r - c, t)]
    add('O', [ring]); add('Q', [ring, [(m, b + k), (r + p, -s * .7)]])
    add('P', [[(l, 0), (l, t)], bowl(H * .42, t), [(l - p, b), (l + p, b)]])
    add('R', [[(l, 0), (l, t)], bowl(H * .44, t), [(m, H * .44), (r, H * .44 - c * 1.5), (r, 0)], [(l - p, b), (l + p, b)], [(r, b), (r + p, b)]])
    S = [(r, t - k), (r, t - c), (r - c, t), (l + c, t), (l, t - c), (l, h + c), (l + c, h), (r - c, h), (r, h - c), (r, b + c), (r - c, b), (l + c, b), (l, b + c), (l, b + k)]
    add('S', [S, [(r, t), (r, t - k)], [(l, b), (l, b + k)]])
    add('T', [[(l - p, t - k * .8), (l - p, t), (r + p, t), (r + p, t - k * .8)], [(m, 0), (m, t)], [(m - s / 2 - p, b), (m + s / 2 + p, b)]])
    add('U', [[(l, H), (l, b + c), (l + c, b), (r - c, b), (r, b + c), (r, H)], [(l - p, t), (l + p, t)], [(r - p, t), (r + p, t)]])
    add('V', [[(l, H), (l, h * .75), (m - s * .25, b), (m + s * .25, b), (r, h * .75), (r, H)], [(l - p, t), (l + p, t)], [(r - p, t), (r + p, t)]])
    add('W', [[(l, H), (l, b + c * .6), (l + c * .6, b), (M / 2 - c * .5, b), (M / 2, b + c * .5), (M / 2 + c * .5, b), (M - c * .6, b), (M, b + c * .6), (M, H)], [(M / 2, b + c * .5), (M / 2, H * .72)], [(l - p, t), (l + p, t)], [(M - p, t), (M + p, t)]], 1.32)
    add('X', [[(l, H), (l, t - c * .9), (r, b + c * .9), (r, 0)], [(r, H), (r, t - c * .9), (l, b + c * .9), (l, 0)]])
    add('Y', [[(l, H), (l, h + c * .9), (m, h - c * .35), (r, h + c * .9), (r, H)], [(m, 0), (m, h)], [(l - p, t), (l + p, t)], [(r - p, t), (r + p, t)], [(m - s / 2 - p, b), (m + s / 2 + p, b)]])
    add('Z', [[(l, t - k * .7), (l, t), (r, t), (r, t - c * .4), (l, b + c * .4), (l, b), (r, b), (r, b + k * .7)]])
    # figures
    add('0', [ring])
    n = .62; N = W * n
    add('1', [[(0, t - c * .9), (c * .55, t), (N / 2, t), (N / 2, 0)], [(-p * .3, b), (N + p * .3, b)]], n)
    add('2', [[(l, t - k), (l, t - c), (l + c, t), (r - c, t), (r, t - c), (r, h + c * .5), (r - c, h - c * .5), (l + c, h - c * .5), (l, h - c * 1.5), (l, b), (r + p * .3, b)]])
    add('3', [[(l, t - k * .8), (l, t), (r - c, t), (r, t - c), (r, h + c * .8), (r - c, h), (l + W * .3, h)], [(r - c, h), (r, h - c * .8), (r, b + c), (r - c, b), (l, b), (l, b + k * .8)]])
    add('4', [[(l + W * .30, H), (l, H * .36), (l, H * .28), (r + p * .6, H * .28)], [(r - s * .6, 0), (r - s * .6, H * .56)]])
    add('5', [[(r, t), (l, t), (l, h), (r - c, h), (r, h - c), (r, b + c), (r - c, b), (l + c, b), (l, b + c), (l, b + k)]])
    add('6', [[(r, t - k), (r, t - c), (r - c, t), (l + c, t), (l, t - c), (l, b + c), (l + c, b), (r - c, b), (r, b + c), (r, h - c), (r - c, h), (l, h)]])
    add('7', [[(l, t - k * .7), (l, t), (r, t), (r, t - c), (l + W * .36, h * .8), (l + W * .36, 0)]])
    add('8', [[(l + c, t), (r - c, t), (r - 6, t - c), (r - 6, h + c * .7), (r - c, h), (l + c, h), (l + 6, h + c * .7), (l + 6, t - c), (l + c, t), (r - c, t)], [(l + c, h), (r - c, h), (r, h - c * .8), (r, b + c), (r - c, b), (l + c, b), (l, b + c), (l, h - c * .8), (l + c, h), (r - c, h)]])
    add('9', [[(l, b + k), (l, b + c), (l + c, b), (r - c, b), (r, b + c), (r, t - c), (r - c, t), (l + c, t), (l, t - c), (l, h - 30 + c), (l + c, h - 30), (r, h - 30)]])
    d = s * .55
    dot = lambda x, y: [(x, y - d), (x, y + d)]
    add('.', [dot(0, d)], 0.02); add(',', [[(8, d * 2), (8, d * .8), (-22, -s)]], 0.02); add(':', [dot(0, H * .18), dot(0, H * .56)], 0.02)
    add("'", [[(0, H), (0, H - 190)]], 0.02); add('’', [[(0, H), (0, H - 190)]], 0.02); add('-', [[(0, h * .92), (W * .5, h * .92)]], .5); add('/', [[(0, -30), (W * .62, H + 30)]], .62)
    add('+', [[(0, h), (W * .72, h)], [(W * .36, h - W * .36), (W * .36, h + W * .36)]], .72); add('×', [[(0, h - W * .3), (W * .6, h + W * .3)], [(0, h + W * .3), (W * .6, h - W * .3)]], .6)
    add('!', [dot(0, d), [(0, H * .25), (0, H)]], .02); add('?', [[(l, t - k), (l, t - c), (l + c, t), (r - c, t), (r, t - c), (r, h + c * .5), (m, h - c * .6), (m, H * .23)], dot(m, d)])
    add('(', [[(W * .28, H + 40), (0, H - 90), (0, 90), (W * .28, -40)]], .28); add(')', [[(0, H + 40), (W * .28, H - 90), (W * .28, 90), (0, -40)]], .28); add('%', [[(0, 0), (r, H)], dot(20, H * .8), dot(r - 20, H * .2)]); add('&', [[(r, h), (r, b + c), (r - c, b), (l + c, b), (l, b + c), (l, h - c * .6), (l + c, h), (r - c * .6, h)], [(l + c, h), (l + 10, h + c * .8), (l + 10, t - c), (l + c, t), (r - c, t), (r - 10, t - c)]])
    return {ch: (unary_union([LineString(q).buffer(s / 2, cap_style=2, join_style=2, mitre_limit=2.2) for q in L]), w + s + side * 2, s / 2 + side) for ch, (L, w) in g.items()}
def write(path, family, glyphs, space):
    names = {ch: 'u%04X' % ord(ch) for ch in glyphs}; order = ['.notdef', 'space'] + list(names.values()); table, adv = {}, {}
    for n in ('.notdef', 'space'): table[n] = TTGlyphPen(None).glyph(); adv[n] = (space, 0)
    for ch, (shape, a, off) in glyphs.items():
        pen = TTGlyphPen(None)
        for poly in (shape.geoms if isinstance(shape, MultiPolygon) else [shape]):
            poly = orient(poly.simplify(.6), -1.0)
            for ring in [poly.exterior, *poly.interiors]:
                pts = [(round(x + off), round(y)) for x, y in ring.coords[:-1]]; pen.moveTo(pts[0]); [pen.lineTo(q) for q in pts[1:]]; pen.closePath()
        table[names[ch]] = pen.glyph(); adv[names[ch]] = (round(a), 0)
    cmap = {32: 'space', 160: 'space', **{ord(ch): n for ch, n in names.items()}, **{ord(ch.lower()): n for ch, n in names.items() if ch.isalpha()}}
    fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(table)
    fb.setupHorizontalMetrics({n: (adv[n][0], table[n].xMin if hasattr(table[n], 'xMin') and table[n].numberOfContours else 0) for n in order}); fb.setupHorizontalHeader(ascent=820, descent=-180); fb.setupNameTable({'familyName': family, 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=820, sTypoDescender=-180, usWinAscent=900, usWinDescent=200); fb.setupPost(); fb.font.flavor = 'woff2'; fb.save(path)
out = sys.argv[1]
write(f'{out}/ebb-tall.woff2', 'Ebb Tall', face(222, 72, 50, 30, 42, False), 250)
write(f'{out}/ebb-wide.woff2', 'Ebb Wide', face(380, 96, 84, 24, 56, True), 330)
