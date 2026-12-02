# Hikâye miksajı: seslendirme (EQ + kompresör) + iki müzik bölümü + ambiyanslar + SFX olayları -> final_ses.wav
import json, subprocess, numpy as np, wave
SR = 48000
TLd = json.loads(open('timeline.js', encoding='utf-8').read()[len('window.TL = '):].rstrip().rstrip(';'))
SC = json.load(open('scenes.json')); ev = json.load(open('events.json'))
total = TLd['total']; N = int(total * SR); T = np.arange(N) / SR
def load(p, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', af] if af else []) + ['-f', 's16le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.check_output(cmd), np.int16).astype(np.float32).reshape(-1, 2) / 32768
def loop(p): a = load(p); return np.tile(a, (N // len(a) + 1, 1))[:N].copy()
env = lambda pts: np.interp(T, [p[0] for p in pts], [p[1] for p in pts])[:, None]
s = lambda i: SC[i]['s']
voice = load('ses_ham.wav', 'highpass=f=80,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=220:t=q:w=1:g=-1.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3')
voice = np.pad(voice, ((0, max(0, N - len(voice))), (0, 0)))[:N]
tense = loop('sfx/music_tense.mp3') * env([(0, 0), (s(1) + 2.5, 0), (s(2) - .2, .55), (s(5) - 1, .55), (s(5) + .8, 0), (total, 0)])
hope = loop('sfx/music_hope.mp3') * env([(0, 0), (s(5) - .5, 0), (s(5) + 1.5, .45), (s(9) - .2, .55), (s(9) + .2, .8), (s(9) + 3, .6), (total - 2.5, .5), (total, 0)])
rain = loop('sfx/rain.mp3') * env([(0, 0), (s(4) - .1, 0), (s(4) + .3, .18), (s(5) - .2, .18), (s(5) + .2, .55), (s(6) - .2, .55), (s(6) + .1, 0), (s(10) - .2, 0), (s(10) + .2, .5), (s(11) - .2, .5), (s(11) + .3, 0), (total, 0)])
music = tense + hope
venv = np.convolve(np.abs(voice[:, 0]), np.ones(4800) / 4800, mode='same')
duck = np.convolve(1 - .6 * np.clip(venv / .04, 0, 1), np.ones(6000) / 6000, mode='same')[:, None]
sfx = np.zeros((N, 2), np.float32); cache = {}
for e in ev:
    if e['name'] not in cache: cache[e['name']] = load(f"sfx/{e['name']}.mp3")
    a = cache[e['name']]; off = len(a) * .45 if e['name'].startswith(('whoosh', 'whip')) else 0
    i = int(e['t'] * SR - off); lo, hi = max(0, i), min(N, i + len(a))
    if hi > lo: sfx[lo:hi] += a[lo - i:hi - i] * e['gain']
mix = voice * 1.0 + music * .5 * duck + rain * .6 * (.5 + .5 * duck) + sfx * .6
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
with wave.open('final_ham.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'final_ham.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), 'final_ses.wav'], check=True)
print('final_ses.wav hazır')
