#!/usr/bin/env python3
"""The music of the Instagram reel, made from nothing but numbers, so nobody else owns any of it.
   python3 build/film/music.py out.wav
128 beats a minute; the beats here are the beats film.js cuts on (ON) and hook.js, devices.js, work.js and ending.js use."""
import sys, wave
import numpy as np
SR, B, BEATS = 48000, 60 / 128, 108
N = int(BEATS * B * SR) + 480
rng = np.random.default_rng(7)
bus = {k: np.zeros((N + SR * 4, 2)) for k in ('drums', 'bass', 'music', 'fx', 'send')}
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
OFF = 0  # sections further down count their own beats; this moves them to where they belong
def put(b, beat, x, g=1.0, pan=0.0, send=0.0, late=0.0):
    i = int(((beat + OFF) * B + late) * SR)
    if i < 0: x, i = x[-i:], 0
    x = x if x.ndim == 2 else x[:, None] * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414
    x = x[:len(bus[b]) - i] * g; bus[b][i:i + len(x)] += x
    if send: bus['send'][i:i + len(x)] += x * send
def filt(x, lo=None, hi=None, order=2):
    n = len(x) + 2048; f = np.fft.rfftfreq(n, 1 / SR); h = np.ones_like(f)
    if hi: h /= np.sqrt(1 + (f / hi) ** (2 * order))
    if lo: h *= np.sqrt((f / lo) ** (2 * order) / (1 + (f / lo) ** (2 * order)))
    return np.fft.irfft(np.fft.rfft(x, n, axis=0) * (h if x.ndim == 1 else h[:, None]), n, axis=0)[:len(x)]
noise = lambda d: rng.standard_normal(int(d * SR))
def fade(x, a=0.002, r=0.01):
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, int(r * SR)); x.T[..., :n] *= np.linspace(0, 1, n); x.T[..., -m:] *= np.linspace(1, 0, m); return x
def sweep(d, f0, f1, peak=0.8, width=0.9):
    """a breath of air whose colour moves from f0 to f1; loudest at `peak` of its length"""
    n, w, h = int(d * SR), 1024, 256; out = np.zeros((n + w, 2)); win = np.hanning(w); f = np.fft.rfftfreq(w, 1 / SR) + 1
    for i in range(0, n, h):
        u = i / n; c = f0 * (f1 / f0) ** u; env = (u / peak) ** 2.4 if u < peak else ((1 - u) / (1 - peak)) ** 1.6
        sh = np.exp(-(np.log2(f / c) / width) ** 2) * env
        for ch in (0, 1): out[i:i + w, ch] += np.fft.irfft(np.fft.rfft(rng.standard_normal(w) * win) * sh) * win
    return out[:n] / (np.abs(out).max() + 1e-9)
# ---------------------------------------------------------------- instruments
def kick():
    t = tt(0.34); f = 47 + 125 * np.exp(-t * 42) + 30 * np.exp(-t * 9); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9.5)
    return fade(np.tanh(1.9 * x) + 0.75 * filt(noise(0.34), 1600, 9000) * np.exp(-t * 170) + 0.5 * np.sin(2 * np.pi * 210 * t) * np.exp(-t * 38), 0.0008, 0.05)
def clap():
    t = tt(0.3); e = sum(np.exp(-np.maximum(t - d, 0) * 95) * (t >= d) for d in (0, 0.011, 0.022)) * 0.5 + np.exp(-np.maximum(t - 0.03, 0) * 19) * (t >= 0.03); return fade(filt(noise(0.3), 900, 7500) * e, 0.0005, 0.05) * 0.95
def hat(d): t = tt(d * 3); return fade(filt(noise(d * 3), 8200, None, 4) * np.exp(-t / d * 2.2), 0.0005, 0.01) * 1.25
def na(f=293.7, g=1):       # tabla, the ringing edge stroke
    t = tt(0.42); x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d) for k, a, d in ((1, .35, 12), (2.0, 1, 13), (3.01, .62, 17), (4.02, .3, 24), (5.03, .16, 34)))
    return fade(x * 0.5 + filt(noise(0.42), 2200, 9000) * np.exp(-t * 210) * 0.6, 0.0006, 0.05) * g * 1.7
def ge(bend=1.0):           # and the bass drum under the other hand
    t = tt(0.5); f = 82 + 34 * bend * (1 - np.exp(-t * 11)); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5) + 0.25 * filt(noise(0.5), 300, 1500) * np.exp(-t * 90), 0.001, 0.06)
def ke(): t = tt(0.09); return fade(filt(noise(0.09), 700, 4200) * np.exp(-t * 75), 0.0005, 0.02) * 0.7
def santoor(m, d=1.6, v=1.0):  # hammered strings, three to a note
    t = tt(d); f = hz(m); x = np.zeros_like(t)
    for det in (-0.0011, 0.0, 0.0013):
        for k in range(1, 13):
            fk = f * (1 + det) * k * np.sqrt(1 + 0.00035 * k * k)
            if fk < 17000: x += np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * (1 / k ** 0.85) * (0.55 + 0.45 * abs(np.sin(k * 1.35))) * np.exp(-t * (2.0 + 0.95 * k + f / 900))
    return fade(x * 0.28 + filt(noise(d), 1800, 8000) * np.exp(-t * 330) * 0.35, 0.0006, 0.08) * v
def bell(m, d=3.0):
    t = tt(d); return fade(sum(a * np.sin(2 * np.pi * hz(m) * r * t) * np.exp(-t * k) for r, a, k in ((1, 1, 1.5), (2.01, .5, 2.4), (2.99, .32, 3.6), (4.2, .2, 5), (5.43, .12, 7))) * 0.3, 0.001, 0.2)
def pad(ms, d, hi=1500, a=0.3, r=0.5):
    t = tt(d); out = np.zeros((len(t), 2))
    for m in ms:
        for j, det in enumerate((-0.0042, -0.0013, 0.0017, 0.0045)): p = (hz(m) * (1 + det) * t + rng.uniform()) % 1; out[:, j % 2] += (2 * p - 1) * 0.5; out[:, 1 - j % 2] += (2 * p - 1) * 0.18
    x = filt(out, 170, hi) / len(ms) ** 0.6; n, q = min(int(a * SR), len(t) // 2), min(int(r * SR), len(t) // 2); x[:n] *= (np.linspace(0, 1, n) ** 1.5)[:, None]; x[-q:] *= (np.linspace(1, 0, q) ** 1.5)[:, None]; return x
def tanpura(d, m=38):       # the drone: every string sweeps through its own overtones
    t = tt(d); out = np.zeros(len(t))
    for i, n in enumerate((m + 7, m + 12, m + 12, m)):
        for s in np.arange(i * 0.6, d, 2.4):
            a = int(s * SR); u = t[:len(t) - a][:int(3.2 * SR)]; x = sum(np.sin(2 * np.pi * hz(n) * k * u) / k ** 0.7 * np.exp(-((u * 9 - k) / 5.5) ** 2 * 0.5 - u * 1.0) for k in range(1, 22)); out[a:a + len(u)] += x * np.minimum(1, u * 60)
    return fade(out * 0.16, 0.05, 0.5)
def bass(m, d):
    t = tt(d); p = hz(m) * t; x = np.sin(2 * np.pi * p) + 0.95 * filt(2 * (p % 1) - 1, 90, 900) + 0.4 * np.sin(4 * np.pi * p); return fade(np.tanh(1.3 * x) * .55, 0.005, min(0.06, d / 3))
def boom(d=2.2): t = tt(d); f = 34 + 62 * np.exp(-t * 6.5); return fade(np.tanh(1.8 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.1)), 0.001, 0.3)
def crash(d=2.0): t = tt(d); return fade(np.stack([filt(noise(d), 3200, 14000), filt(noise(d), 3200, 14000)], 1) * np.exp(-t * 2.6)[:, None] * 0.3, 0.001, 0.3)
def whoosh(beat, g=1.0, d=0.62, f0=350, f1=5200): put('fx', beat, sweep(d, f0, f1, 0.62), g * 0.8, late=-d * 0.62, send=0.25)
def riser(b0, b1, g=1.0):
    d = (b1 - b0) * B; put('fx', b0, sweep(d, 300, 9000, 0.985, 0.8), 0.42 * g, send=0.2); t = tt(d); p = np.cumsum(146.8 * 2 ** (t / d * 2)) / SR; put('fx', b0, fade(filt(2 * (p % 1) - 1, 300, 3200) * (t / d) ** 2.2, 0.01, 0.01), 0.13 * g, send=0.4)
K, CL, NA, NA2, KE, HC, HO = kick(), clap(), na(), na(330, .8), ke(), hat(0.035), hat(0.13)
kicks = []
def k_(b, g=1.0): put('drums', b, K, 0.6 * g); kicks.append((b + OFF, g))
def hit(b, g=1.0): put('fx', b, boom(), 0.42 * g); put('fx', b, crash(), 1.5 * g, send=0.3)
# ------------------------------------------------------------------ the notes: D minor, resting on D major at the end
D2, Bb1, F2, C2 = 38, 34, 41, 36
CH = {'Dm': (D2, (62, 65, 69, 72, 76)), 'Bb': (Bb1, (58, 65, 70, 74, 77)), 'F': (F2, (60, 65, 69, 72, 79)), 'C': (C2, (60, 64, 67, 74, 76)), 'D': (D2, (62, 66, 69, 76, 81))}
RIFF = {'Dm': [(0, 74, 1), (.75, 77, .75), (1.5, 81, .95), (2, 79, .7), (2.5, 77, .8), (3, 76, .6), (3.5, 74, .8)], 'Bb': [(0, 74, 1), (.75, 77, .75), (1.5, 82, .95), (2, 81, .7), (2.75, 77, .8), (3.5, 74, .7)], 'F': [(0, 72, 1), (.75, 77, .75), (1.5, 81, .95), (2, 84, .8), (2.5, 81, .7), (3, 79, .6), (3.5, 77, .8)], 'C': [(0, 72, 1), (.75, 76, .75), (1.5, 79, .95), (2.25, 76, .7), (2.75, 74, .8), (3.5, 72, .8)]}
def chord(b, c, beats, hi=1500, g=0.2, a=0.05): put('music', b, pad(CH[c][1], beats * B + 0.25, hi, a, 0.3), g, send=0.3)
def riff(b, c, g=0.5, up=0, upto=4):
    for o, m, v in RIFF[c]:
        if o >= upto: continue
        put('music', b + o, santoor(m + up, 1.3, v), g, pan=0.35 * np.sin(m * 1.7 + o), send=0.35)
        if v > 0.9: put('music', b + o, santoor(m + up - (1 if m in (77, 82) else 2), 0.3, 0.4), g * 0.6, late=-0.045, send=0.2)   # a grace note, the way a santoor leans into a phrase
def low(b, c, pat=((.5, .4), (1.5, .4), (2.5, .4), (3.25, .22), (3.5, .4)), g=0.5):
    for o, d in pat: put('bass', b + o, bass(CH[c][0], d * B), g)
def tabla(b, g=0.3, dense=1):   # a turn of keherwa: dha ge na ti | na ka dhi na
    for o, s, v in ((0, 'dha', 1), (.5, 'ge', .7), (.75, 'ke', .5), (1, 'na', .9), (1.5, 'ti', .6), (1.75, 'ke', .5), (2, 'na', .8), (2.25, 'ke', .5), (2.5, 'dhi', 1), (3, 'na', .9), (3.25, 'ti', .5), (3.5, 'na', .7), (3.75, 'ke', .6)):
        if not dense and o % 0.5: continue
        if s in ('dha', 'na', 'dhi'): put('drums', b + o, NA, g * v, 0.3, 0.15)
        if s == 'ti': put('drums', b + o, NA2, g * v * .7, 0.35, 0.1)
        if s in ('dha', 'ge', 'dhi'): put('drums', b + o, ge(1.3 if s == 'dhi' else .7), g * v * 1.2, -0.2)
        if s == 'ke': put('drums', b + o, KE, g * v, -0.1)
def groove(b, n=4, full=1):
    for i in np.arange(0, n, 1.0):
        k_(b + i); put('drums', b + i + .5, HO, 0.26 * full, 0.2)
        if i % 2 == 1: put('drums', b + i, CL, 0.62, 0, 0.18)
    for i in np.arange(0, n, .25): put('drums', b + i, HC, (0.2 if i % .5 else 0.12) * full, -0.25)
# ------------------------------------------------------------------ 0 · the hook
hit(0, 0.95)
for b, g in ((0, 1), (1, 1), (2, 1), (3, .9)): k_(b, g); put('drums', b, CL, .7 * g, send=.25); put('bass', b, bass(D2, .42), .55); put('drums', b, NA, .4, .2, .2)
for b in (2.5, 3.25, 3.5, 3.75): put('drums', b, CL, .42, 0, .15); put('drums', b, ge(1.2), .55); put('drums', b, NA2, .4, .3, .2)
for i in np.arange(0, 4, .25): put('drums', i, HC, .2, -.3)
for b, m in ((0, 74), (1, 77), (2, 81), (2.5, 79), (3, 77), (3.5, 76)): put('music', b, santoor(m, 1.2), .5, send=.4); put('music', b, santoor(m - 12, 1.2), .35, send=.3)
put('fx', 3.95, tanpura(2.4), .5, send=.2)          # the lights go out: only the drone and one drum
for b, m in ((4, 62), (4.5, 65), (5, 67), (5.5, 69)): put('drums', b, NA, .3, .1, .22); put('music', b, santoor(m, 1.0, .8), .2, send=.3)
hit(6, 1.15); put('bass', 6, bass(D2 - 12 + 12, 1.3 * B), .6); k_(6); chord(6, 'Dm', 1.6, 900, .22)
put('music', 6.35, bell(93, 1.6), .3, .3, .5); whoosh(7.65, 1.25, .8, 250, 8000)
# ------------------------------------------------------------------ 8 · the logo
chord(7.7, 'Bb', 2.8, 1900, .26, .25); chord(10.5, 'C', 2.5, 2400, .26, .1)
for i, m in enumerate((62, 65, 69, 72, 74, 77, 81, 84, 86)): put('music', 8.1 + i * .167, santoor(m, 2.2, .55 + i * .05), .42, (i - 4) / 7, .5)
put('music', 9.75, bell(86), .4, 0, .6); put('music', 11, santoor(84, 1.6), .4, .2, .5); put('music', 11.75, santoor(81, 1.6), .36, -.2, .5); put('music', 12.5, santoor(79, 1.6), .36, .2, .5)
put('bass', 8, bass(Bb1, 2.4 * B), .4); put('bass', 10.5, bass(C2, 2.3 * B), .4); whoosh(13.2, .9)
riser(12.5, 15.8); chord(13, 'C', 2.7, 2600, .2)
for i in np.arange(13, 14.5, .5): put('drums', i, CL, .2 + (i - 13) * .1, 0, .2)
for i in np.arange(14.5, 15.75, .25): put('drums', i, CL, .28 + (i - 14.5) * .16, 0, .2); put('drums', i, NA, .3, .3, .2)
# ------------------------------------------------------------------ 16 · seven websites, one bar each
hit(16, .95)
for n, c in enumerate(('Dm', 'Dm', 'Bb', 'F', 'C', 'Dm', 'Bb')):
    b = 16 + 4 * n; groove(b, 4, min(1, .6 + n * .12)); low(b, c); chord(b, c, 4, 1300 + n * 160, .17); riff(b, c, .5, 0)
    if n > 1: tabla(b, .24)
    if n > 3: riff(b, c, .2, 12)
    if n: whoosh(b, .85); put('fx', b, crash(1.2), .32, send=.2); put('music', b, bell(CH[c][1][3] + 12, 1.4), .16, .3, .4)
# ------------------------------------------------------------------ 44 · more of them, twice as fast, and many more
for b, c in ((44, 'F'), (48, 'Dm')): groove(b); low(b, c); chord(b, c, 4, 2500, .19); tabla(b, .3); riff(b, c, .5); riff(b, c, .26, 12)
for b in (44, 46, 48, 50): whoosh(b, .95, .5); put('fx', b, crash(1.2), .4, send=.2); put('drums', b, CL, .5, 0, .3); put('music', b, bell(CH['F' if b < 48 else 'Dm'][1][3] + 12, 1.4), .2, .3, .4)
hit(50, .6)
for i, b in enumerate(np.arange(50, 52, .25)): put('drums', b, NA if i % 2 else NA2, .3 + i * .03, .3, .2); put('drums', b, KE, .3)
OFF = 8
# ------------------------------------------------------------------ 44 · the phone turns, then there are forty-five of them
whoosh(44, 1.0); chord(44, 'C', 2, 1000, .2); chord(46, 'C', 2, 2200, .2); put('bass', 44, bass(C2, 3.4 * B), .42); tabla(44, .34, 0); riff(44, 'C', .5, 0, 3.6); riser(44.8, 47.9, .9)
hit(48, .95)
for n, c in enumerate(('Dm', 'Bb', 'F', 'C')):
    b = 48 + 4 * n; groove(b); low(b, c); chord(b, c, 4, 2100, .19); tabla(b, .28); riff(b, c, .5); riff(b, c, .24, 12)
for b, g in ((54, .9), (57.4, .8), (60.3, .8)): whoosh(b, g); put('fx', b, crash(1.2), .3, send=.2)
for b in (63, 63.25, 63.5, 63.75): put('drums', b, NA, .45, .3, .2); put('drums', b, ge(1.4), .45)
OFF = 0
# ------------------------------------------------------------------ 72 · the designs: one on every beat, then the wall
for b, c in ((72, 'F'), (76, 'C')): groove(b); low(b, c); chord(b, c, 4, 2600, .2); tabla(b, .3); riff(b, c, .5); riff(b, c, .28, 12)
hit(72, .5)
for b, m in ((72, 77), (73, 81), (74, 84), (75, 89)): put('drums', b, CL, .6, 0, .3); put('drums', b, ge(1.4), .5); put('music', b, santoor(m, 1.4), .55, 0, .4); put('fx', b, crash(.8), .4, send=.15); whoosh(b, .55, .32)
whoosh(76, 1.1, .5); hit(76, .85)
for b in (79, 79.25, 79.5, 79.75): put('drums', b, NA, .45, .3, .2); put('drums', b, ge(1.4), .45)
OFF = 16
# ------------------------------------------------------------------ 64 · the book: the band steps back, the tabla talks
whoosh(64, .8); hit(64, .5)
for b, c, n in ((64, 'Dm', 4), (68, 'Bb', 4), (72, 'C', 2)):
    chord(b, c, n, 1500, .22, .1); riff(b, c, .5, 0, n); put('bass', b, bass(CH[c][0], n * .85 * B), .44); [put('drums', b + o, HC, .16, -.3) for o in np.arange(0, n, .5)]
    if n == 4: tabla(b, .46); k_(b); k_(b + 2.5, .8); put('drums', b + 2, CL, .5, 0, .3)
for b in (66, 67.5, 69, 70, 71, 72): put('fx', b, sweep(.3, 900, 7000, .5, .8), .42, .3, late=-.15); put('drums', b, KE, .4)   # the pages
riser(71.5, 73.9, .8)
for i in np.arange(72.5, 74, .25): put('drums', i, CL, .2 + (i - 72.5) * .2, 0, .2)
# ------------------------------------------------------------------ 74 · the brands
hit(74, .8)
for b, c, n in ((74, 'Bb', 2), (76, 'C', 4)): groove(b, n); low(b, c, ((.5, .4), (1.5, .4)) if n == 2 else ((.5, .4), (1.5, .4), (2.5, .4), (3.25, .22)), .5); chord(b, c, n, 2600, .2); tabla(b, .28, 1) if n == 4 else None; riff(b, c, .5, 0, n); riff(b, c, .24, 12, n)
whoosh(79.9, 1.1, .8, 300, 7000)
# ------------------------------------------------------------------ 80 · back to one line of light, the logo, and the answer
hit(80, 1.1); put('fx', 80, tanpura(4.6), .42, send=.2); chord(80, 'C', 4, 900, .2, .4); put('bass', 80, bass(D2, 3.6 * B), .5)
for i, m in enumerate((62, 69, 74, 76, 81, 86)): put('music', 82.4 + i * .27, santoor(m, 2.4, .6 + i * .06), .4, (i - 2.5) / 5, .5)
hit(84, .7); chord(84, 'D', 7, 2300, .27, .06); put('bass', 84, bass(D2, 5.6 * B), .5); put('music', 84, bell(86), .42, 0, .6)
for b, m in ((86, 78), (86.5, 81), (87, 86)): k_(b, .85); put('drums', b, CL, .45, 0, .4); put('drums', b, NA, .45, .2, .3); put('music', b, santoor(m, 2.6), .6, 0, .5); put('music', b, santoor(m - 12, 2.6), .4, 0, .4)
put('music', 87, bell(90, 2.4), .3, .2, .6); riser(89.3, 91.98, 1.0)   # and round again
OFF = 0
# ------------------------------------------------------------------ the desk
duck = np.ones(N + SR * 4)
for b, g in kicks:
    i = int(b * B * SR); t = tt(0.3); e = 1 - 0.62 * g * np.exp(-((t / 0.13) ** 2)); duck[i:i + len(t)] = np.minimum(duck[i:i + len(t)], e[:len(duck) - i])
n = int(1.7 * SR); t = np.arange(n) / SR; ir = filt(rng.standard_normal((n, 2)), 260, 6500) * np.exp(-t * 3.6)[:, None]; ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
L = len(bus['send']) + n; wet = np.fft.irfft(np.fft.rfft(filt(bus['send'], 220), L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:len(bus['send'])]
mix = bus['drums'] * .8 + bus['bass'] * duck[:, None] * .8 + (bus['music'] * 1.55 + wet * 1.05) * (0.45 + 0.55 * duck[:, None]) + bus['fx'] * 1.0
mix = mix + 0.55 * filt(mix, 2600)      # some air on top: this is heard on phones
mix = filt(mix, 28)[:N]; mix *= 0.6 / np.quantile(np.abs(mix), 0.9985)
mix = np.tanh(mix) * 0.92; m = int(.004 * SR); mix[-m:] *= np.linspace(1, 0, m)[:, None]
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
if len(sys.argv) > 2:       # for checking: every bus on its own
    np.savez(sys.argv[2], mix=mix, **{k: v[:N] for k, v in bus.items()}, wet=wet[:N])
