"""Narrate an episode: python voice.py <episode id> <kokoro model dir>. Writes build/<id>.wav and build/<id>.timing.json"""
import sys, json, re, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
eid, models = sys.argv[1:3]
ep = json.load(open(f"{root}/episodes/{eid}.json"))
k = Kokoro(f"{models}/kokoro.onnx", f"{models}/voices.bin")
SR, GAP, LEAD = 24000, 0.22, 0.12
show = ep.get("show", {})
pcm, words, lines, t = [np.zeros(int(SR*LEAD))], [], [], LEAD
def trim(a, th=0.012):
    i = np.where(np.abs(a) > th)[0]
    return a[max(0, i[0]-240): i[-1]+1200]
for line in ep["lines"]:
    for s, r in show.items(): line = line.replace(s, s.replace(" ", "\u00a0"))
    start = t
    for sent in re.findall(r"[^.?!]+(?:\.[A-Z])*(?:\.[A-Z])*[.?!]+", line) if "P.O.V." not in line else re.split(r"(?<=[.?!]) (?=[A-Z])", line):
        sent = sent.strip()
        a, _ = k.create(sent.replace("\u00a0", " "), voice="af_heart", speed=1.1, lang="en-us")
        a = trim(a); dur = len(a)/SR
        toks = sent.split(" ")
        # share the sentence's time out by phoneme length, with extra for commas
        w = [len(k.tokenizer.phonemize(x.replace("\u00a0"," "), "en-us")) + 1.2 + (3 if x[-1] in "," else 0) for x in toks]
        c = np.cumsum([0]+w)/sum(w)*(dur-0.05)
        for i, x in enumerate(toks):
            x = x.replace("\u00a0", " ")
            words.append({"w": show.get(x, x), "s": round(t+c[i], 3), "e": round(t+c[i+1], 3)})
        pcm += [a, np.zeros(int(SR*GAP))]; t += dur+GAP
        words[-1]["end"] = True
    lines.append({"s": round(start, 3), "e": round(t, 3)})
end = np.zeros(int(SR*0.5)); pcm.append(end); t += .5
os.makedirs(f"{root}/build", exist_ok=True)
sf.write(f"{root}/build/{eid}.wav", np.concatenate(pcm), SR)
json.dump({"duration": round(t, 3), "lines": lines, "words": words}, open(f"{root}/build/{eid}.timing.json", "w"))
print(eid, round(t, 1), [l["s"] for l in lines])
