"""The music of the opening film and of the main menu, written from nothing: python3 tools/intro/score.py outdir   Needs numpy, scipy, ffmpeg.
86 beats a minute. The film is 16 beats of waiting, 4 beats of hammering, a held breath and a blow; the loop is what follows."""
import subprocess, sys, pathlib, numpy as np, scipy.signal as sg, scipy.io.wavfile as wav
R = 44100; BPM = 86.0; B = 60 / BPM; out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); rng = np.random.default_rng(86)
t_ = lambda s: np.arange(int(s * R)) / R
def filt(x, lo=None, hi=None, o=2): return sg.sosfilt(sg.butter(o, [lo, hi] if lo and hi else (lo or hi), 'band' if lo and hi else ('high' if lo else 'low'), fs=R, output='sos'), x)
sat = lambda x, k: np.tanh(x * k) / np.tanh(k); noise = lambda s: rng.standard_normal(int(s * R))
env = lambda t, a, d: np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / d)
def kick(g=1.0, long=.32):
    t = t_(.75); f = 41 + 150 * np.exp(-t * 34) + 60 * np.exp(-t * 9); x = np.sin(2 * np.pi * np.cumsum(f) / R) * env(t, .001, long); x = sat(x * 1.6, 2.6); c = filt(noise(.75), 1800, 7000) * np.exp(-t * 260) * .8
    return g * (x + c + .25 * sat(filt(x, 90, 400) * 4, 2) * np.exp(-t * 9))
def plate(freqs, dec, s, bright=1.0):
    t = t_(s); x = np.zeros_like(t)
    for i, f in enumerate(freqs): x += np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / (dec / (1 + i * .18))) * bright ** i
    return x / len(freqs) ** .5
def slam(g=1.0):  # a hatch dropped shut
    s = .9; t = t_(s); x = .8 * plate([173, 259, 417, 588, 811, 1130, 1543, 2087, 2890], .17, s, .93) + 1.2 * filt(noise(s), 250, 6500) * np.exp(-t * 17) + .6 * filt(noise(s), 2500, None) * np.exp(-t * 60); x += .9 * np.sin(2 * np.pi * np.cumsum(95 + 110 * np.exp(-t * 40)) / R) * np.exp(-t * 13)
    return g * sat(x * 1.1, 2.4) * .85
def scrape(s=.12, f=5200): t = t_(s); return filt(noise(s), f * .75, min(f * 1.5, 19000)) * np.exp(-t * (6 / s)) * 1.1
def drip(f=900, g=.5): t = t_(.35); return g * np.sin(2 * np.pi * np.cumsum(f * (1 + 1.1 * np.clip(t / .05, 0, 1) ** 2)) / R) * np.exp(-t * 34)
def growl(f, s, cut0, cut1, drive=3.0):  # the low engine: beating saws through a throat
    t = t_(s); x = sum(sg.sawtooth(2 * np.pi * f * m * t + p) for m, p in ((1, 0), (1.0065, 1), (.4985, 2), (1.498, .5))) / 3; x = sat(x, drive); n = len(t); y = np.zeros(n); blk = 1024; zi = None
    for i in range(0, n, blk):
        c = cut0 + (cut1 - cut0) * i / n; so = sg.butter(2, max(40, c), 'low', fs=R, output='sos'); zi = np.zeros((so.shape[0], 2)) if zi is None else zi; y[i:i + blk], zi = sg.sosfilt(so, x[i:i + blk], zi=zi)
    return y
def choir(notes, s, a=.02, d=2.0, cut=2600):  # bowed bronze: every note slightly wrong
    t = t_(s); x = np.zeros_like(t)
    for f in notes:
        for k in range(5): dt = 1 + rng.normal(0, .0032); v = 1 + .004 * np.sin(2 * np.pi * rng.uniform(3.5, 6) * t + k); x += sg.sawtooth(2 * np.pi * np.cumsum(f * dt * v) / R) / 5
    return filt(sat(x / len(notes) * 1.8, 2) * env(t, a, d), 70, cut)
def shriek(s=.62):  # the harsh start: a radio finding a voice
    t = t_(s); c = np.zeros_like(t)
    for f in (620, 933, 1244, 1871, 2490, 3730, 4980): c += sg.sawtooth(2 * np.pi * f * t * (1 + .012 * np.sin(2 * np.pi * 31 * t))) * rng.uniform(.4, 1)
    gate = (np.sin(2 * np.pi * 27 * t) > -.55) * .8 + .2; x = filt(c, 500, 7500) * .28 + filt(noise(s), 900, 9000) * .5; return sat(x * gate, 1.8) * np.minimum(1, (s - t) / .004)
def breath(s, up=True): t = t_(s) / s; e = t ** 2.2 if up else (1 - t) ** 1.5; return (filt(noise(s), 500, 1500) + .5 * filt(noise(s), 2200, 4200)) * e
D1, D2 = 36.71, 73.42
class Tape:
    def __init__(s, secs): s.x = np.zeros((int(secs * R), 2))
    def put(s, at, x, g=1.0, pan=0.0, wrap=False):
        i = int(round(at * R)); l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414; y = np.stack([x * l, x * r], 1) * g; n = len(s.x)
        while len(y): m = min(len(y), n - i); s.x[i:i + m] += y[:m]; y = y[m:]; i = 0; 
        if not wrap: return
    def add(s, at, x, g=1.0, pan=0.0):
        i = int(round(at * R)); x = x[:max(0, len(s.x) - i)]; l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414; s.x[i:i + len(x), 0] += x * l * g; s.x[i:i + len(x), 1] += x * r * g
def hall(x, secs=1.9, dark=3200, seed=4):
    q = np.random.default_rng(seed); n = int(secs * R); t = np.arange(n) / R; ir = np.stack([filt(q.standard_normal(n), 140, dark) * np.exp(-t * 6.9 / secs) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); return np.stack([sg.fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)
def master(x, drive=1.0, top=.90):  # only the hardest hits touch the ceiling; the rest keeps its distance
    x = sg.sosfilt(sg.butter(2, 27, 'high', fs=R, output='sos'), x, axis=0); return top * np.tanh(x * drive / np.quantile(abs(x), .9985))
# ---- the film. HIT holds every moment the picture must jump; film.py reads the same list.
END = 11.6; dry, wet = Tape(END), Tape(END); add = lambda at, x, g=1, pan=0, w=.25: (dry.add(at, x, g, pan), wet.add(at, x, g * w, pan))
G0 = 6.40; g = lambda k: G0 + k * B / 4   # sixteenths of the hammering
add(0, shriek(.60), .72); add(0, kick(1, .5), 1.0); add(.84, slam(1), .95, 0, .7); add(.84, kick(1, .5), 1.0); add(.84, shriek(.07), .5)
add(.84, growl(D1 * 2, G0 - .84 + .1, 110, 330) * np.interp(t_(G0 - .84 + .1), [0, .2, G0 - 1.1, G0 - .84], [.40, .20, .36, .62]), .42, 0, .15)
for k in range(8): add(.84 + B * (1 + k), kick(.55, .16), .62 + .04 * k)     # a heart, not a drum
for i, at in enumerate(np.arange(1.5, 6.2, .349)):
    if i % 5 != 2: add(at, drip([1180, 880, 1480, 700][i * 7 % 4], .34), 1, [-.6, .5, .1, -.2][i % 4], .9)
add(2.35, breath(.85), .30, -.3, .6); add(3.22, slam(1), .80, .1, .8); add(3.22, kick(1, .4), .95); add(3.22, choir([D2 * 2, D2 * 2 * 1.0595, D2 * 3.03], 2.6, .006, .7, 1900), .26, 0, .9)
for at, s in ((4.24, .07), (4.93, .05), (5.60, .09)): add(at, shriek(s), .34, rng.uniform(-.5, .5)); add(at, kick(.8, .12), .6)
add(5.55, breath(.86), .55, 0, .5); add(5.70, sg.sawtooth(2 * np.pi * np.cumsum(np.geomspace(60, 420, int(.7 * R))) / R) * np.linspace(0, 1, int(.7 * R)) ** 2 * .3, .5, 0, .4)
K = [0, 3, 6, 7, 10, 12, 13]; Z = [4, 11.99]; 
for k in K: add(g(k), kick(1, .22), 1.05)
for k in (4, 12): add(g(k), slam(1), .92, .06, .45)
for k in range(16):
    if k not in (4, 12): add(g(k), scrape(.05 + .07 * (k % 4 == 2), 5000 + 900 * (k % 3)), .30 if k % 2 else .42, .4 * (-1) ** k, .1)
add(G0, growl(D2, 4 * B, 260, 1500, 5) * (sg.square(2 * np.pi * (2 / B) * t_(4 * B), .62) * .5 + .5), .60); add(G0, choir([D2 * 4.24], 4 * B, .5, 9, 3200) * np.linspace(.1, 1, len(t_(4 * B))), .22, 0, .5)
S1 = g(16); add(S1, slam(1.1), .9, 0, .9); add(S1, kick(1.1, .6), 1.1)          # silence, breath, and then
add(S1 + .16, breath(.52), .50, 0, .2); S2 = S1 + .72
for f in (1, 1.0595, 1.4983, 2.245): add(S2, choir([D2 * f], END - S2 - .01, .004, 1.5, 4200), .34, rng.uniform(-.5, .5), .8)
add(S2, shriek(.55), .55); add(S2, kick(1.2, .7), 1.25); add(S2, slam(1.2), 1.0, 0, 1.0); add(S2, growl(D1, END - S2 - .01, 900, 90, 5) * np.exp(-t_(END - S2 - .01) * .9), .8)
x = dry.x + hall(wet.x)[:len(dry.x)] * .5; quiet = np.ones(len(x)); i, j = int((S1 + .34) * R), int((S2 - .003) * R); quiet[i:j] = .35; quiet[int((S2 - .05) * R):j] = 0; x = master(x * quiet[:, None]); x[-int(.35 * R):] *= np.linspace(1, 0, int(.35 * R))[:, None] ** .7; wav.write(out / 'film.wav', R, (x * 32767).astype('i2'))
# ---- the loop: eight bars, the same machine idling, then waking twice.
L = 32 * B; dry, wet = Tape(L), Tape(L); put = lambda at, x, g=1, pan=0, w=.25: (dry.put(at % L, x, g, pan), wet.put(at % L, x, g * w, pan)); bar = 4 * B
for b in range(8):
    f = [1, 1, 1.0595, 1, 1, 1, 1.1892, .9439][b]; put(b * bar, growl(D2 * f, bar, 190 + 60 * (b % 4), 420 + 150 * (b % 4), 3.4) * np.interp(t_(bar), [0, .02, bar - .03, bar], [0, 1, 1, 0]), .36)
    P = [[0, 7, 10], [0, 3, 10], [0, 7, 10], [0, 3, 6, 13]][b % 4]
    for k in P: put(b * bar + k * B / 4, kick(.95, .22), .74)
    put(b * bar + 2 * B, slam(.8), .44, .08, .7)
    if b % 4 == 3: put(b * bar + 3.5 * B, slam(.5), .30, -.4, .7)
    for k in range(16):
        if (k * 5 + b * 3) % 7 < 4: put(b * bar + k * B / 4, scrape(.04 + .05 * (k % 4 == 2), 6200 + 700 * (k % 3)), .13 if k % 2 else .19, .5 * (-1) ** k, .2)
    for k in (1.5, 3.25, 2.75)[: 1 + b % 3]: put(b * bar + k * B, drip([880, 1180, 1396, 700][(b + int(k)) % 4], .24), 1, .6 * (-1) ** b, 1.0)
for b, n in ((0, (4, 4.238)), (2, (4.757, 6)), (4, (4, 5.993)), (6, (4.757, 3.775))): put(b * bar, choir([D2 * m for m in n], 2 * bar, 1.1, 2.6, 1700), .20, .2 * (-1) ** (b // 2), 1.0)
put(8 * bar - .9, breath(.9), .22, 0, .5)
w = hall(wet.x, 2.4, 2600); y = dry.x.copy(); w = np.pad(w, ((0, (-len(w)) % len(y)), (0, 0))).reshape(-1, len(y), 2).sum(0); y = master(y + w * .55, .85, .80)
P = int(.25 * R); wav.write(out / 'loop.wav', R, (np.concatenate([y[-P:], y, y[:P]]) * 32767).astype('i2'))  # a quarter second of itself at both ends, so that no coder can spoil the seam
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out / 'loop.wav', '-c:a', 'libmp3lame', '-b:a', '112k', out / 'loop.mp3'], check=True)
import json; (out / 'hits.json').write_text(json.dumps({'beat': B, 'loop': L, 'end': END, 'open': .84, 'name': 3.22, 'ticks': [4.24, 4.93, 5.60], 'grid': [round(g(k), 4) for k in range(17)], 'kick': K, 'slam': [4, 12], 'still': S1, 'blow': S2}))
print('film', END, 'loop', round(L, 4), 'blow', round(S2, 3), *(f'{n} rms {20 * np.log10(np.sqrt((v ** 2).mean())):.1f} peak {abs(v).max():.2f}' for n, v in (('film', x), ('loop', y))))
