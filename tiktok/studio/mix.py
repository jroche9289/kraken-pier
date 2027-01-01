"""Lay voice, effects and room tone under the picture: python mix.py <episode>  -> build/<episode>.mp4"""
import sys, json, os, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); e = sys.argv[1]; B = f"{root}/build"; SR = 48000
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d*SR))/SR
noise = lambda d: rng.standard_normal(int(d*SR))
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def tone(d, parts): t = T(d); return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/k) for f, a, k in parts)
def swish():
    x = noise(.45); t = T(.45); return bp(x, 500, 3500)*np.sin(np.pi*t/.45)**2*.5
def rumble():
    d = 1.6; t = T(d); y = bp(noise(d), 40, 260)*np.exp(-t/.5)*2.2
    for i in range(9):
        s = int(rng.uniform(.05, 1.0)*SR); w = FX["wood"]()*rng.uniform(.3, .8); n = min(len(w), len(y)-s); y[s:s+n] += w[:n]
    return y
FX = {
 "click": lambda: tone(.08, [(2900, .35, .008), (4700, .2, .005)]) + bp(noise(.08), 2000, 9000)*np.exp(-T(.08)/.004)*.5,
 "clunk": lambda: tone(.3, [(150, .8, .05), (410, .35, .03), (1250, .15, .02)]) + bp(noise(.3), 300, 3000)*np.exp(-T(.3)/.012)*.5,
 "wood": lambda: tone(.25, [(rng.uniform(260, 330), .8, .035), (720, .35, .02)]) + bp(noise(.25), 400, 2500)*np.exp(-T(.25)/.01)*.4,
 "brick": lambda: tone(.2, [(rng.uniform(480, 640), .3, .02), (1700, .2, .012)]) + bp(noise(.2), 700, 5000)*np.exp(-T(.2)/.018)*.7,
 "ding": lambda: tone(1.1, [(1318, .3, .3), (2637, .12, .16), (3951, .05, .1)]),
 "bell": lambda: tone(4, [(196, .4, 1.6), (392, .3, 1.1), (466, .22, .9), (588, .18, .7), (784, .2, .6), (1180, .08, .3)]),
 "hiss": lambda: bp(noise(1.8), 3000, 9000)*np.sin(np.pi*T(1.8)/1.8)*.25,
 "crack": lambda: sum(np.pad(bp(noise(.12), 1500, 11000)*np.exp(-T(.12)/.012)*a, (int(s*SR), int((.5-s)*SR)))[:int(.6*SR)] for s, a in [(0, 1.2), (.05, .7), (.11, .9), (.2, .4), (.31, .3)]),
 "boom": lambda: bp(noise(3.2), 28, 140)*np.exp(-T(3.2)/.55)*5 + bp(noise(3.2), 140, 900)*np.exp(-T(3.2)/.16)*1.6 + bp(noise(3.2), 60, 400)*np.exp(-T(3.2)/1.1)*.5,
 "thump": lambda: tone(.9, [(58, 1.6, .16), (96, .7, .08)]) + bp(noise(.9), 80, 1600)*np.exp(-T(.9)/.07)*1.5,
 "fizz": lambda: bp(noise(1.2), 2500, 10000)*(.5+.5*np.repeat(rng.random(240), 240)[:int(1.2*SR)])*np.exp(-T(1.2)/.6)*.5,
 "crackle": lambda: sum(np.pad(bp(noise(.05), 1800, 11000)*np.exp(-T(.05)/.006)*rng.uniform(.2, .7), (i, int(1.6*SR)-i-int(.05*SR))) for i in rng.integers(0, int(1.5*SR), 46)),
 "swish": swish, "rumble": rumble}
v, sr = sf.read(f"{B}/{e}.wav"); v = resample_poly(v, SR, sr); n = len(v)
meta = json.load(open(f"{B}/{e}.sfx.json")); fx = np.zeros(n+SR*5)
for name, t, vol in meta["sfx"]:
    s = FX[name](); i = max(0, int(t*SR)); fx[i:i+len(s)] += s*vol
t = np.arange(n)/SR; bed = {"room": lambda: bp(noise(n/SR+.01)[:n], 80, 400)*.05, "plane": lambda: bp(noise(n/SR+.01)[:n], 60, 700)*.16 + .03*np.sin(2*np.pi*94*t), "wind": lambda: bp(noise(n/SR+.01)[:n], 200, 900)*.10*(1+.6*np.sin(2*np.pi*t/6.5))}[json.load(open(f"{root}/episodes/{e}.json"))["bed"]]()
fade = np.minimum(1, np.minimum(t/.3, (n/SR-t)/.4))
mix = v/np.abs(v).max()*.8 + fx[:n]*.2 + bed*fade*.5
sf.write(f"{B}/{e}.mix.wav", np.clip(mix/np.abs(mix).max()*.95, -1, 1), SR)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{B}/{e}.silent.mp4", "-i", f"{B}/{e}.mix.wav", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", f"{B}/{e}.mp4"], check=True)
print(e, os.path.getsize(f"{B}/{e}.mp4")//1000, "kB")
