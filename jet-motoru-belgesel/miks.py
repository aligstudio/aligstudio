# Belgesel ses tasarımı (seslendirme yok): ambiyans + sürekli motor sesi (bölüme göre şiddet) + SFX olayları
import json, subprocess, numpy as np, wave
SR = 48000
ev = json.load(open('events.json'))
total = 50.0; N = int(total * SR); T = np.arange(N) / SR
def load(p):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.int16).astype(np.float32).reshape(-1, 2) / 32768
def loop(p):
    a = load(p); return np.tile(a, (N // len(a) + 1, 1))[:N].copy()
env = lambda pts: np.interp(T, [p[0] for p in pts], [p[1] for p in pts])
s6, s3, s5 = 41.8, 20.4, 34.8
# ambiyans: başta ve sonda daha belirgin
drone = loop('sfx/drone_bed.mp3') * env([(0, 0), (1, .55), (5, .45), (7, .3), (s6, .3), (s6 + 1, .55), (48.5, .55), (50, 0)])[:, None]
# motor: kanca boyunca hızlanma sonrası sürekli; ateşlemeden sonra güçlenir, egzozda zirve
eng = loop('sfx/jet_loop.mp3') * env([(0, 0), (3, .15), (5.5, .35), (s3 + 1.2, .35), (s3 + 2, .55), (s5, .55), (s5 + .6, .75), (s6, .6), (s6 + 1, .35), (48, .3), (50, 0)])[:, None]
sfx = np.zeros((N, 2), np.float32); cache = {}
for e in ev:
    if e['name'] not in cache: cache[e['name']] = load(f"sfx/{e['name']}.mp3")
    s = cache[e['name']]
    off = len(s) * .45 if e['name'].startswith(('whoosh', 'whip', 'swipe')) else 0
    i = int(e['t'] * SR - off); a, b = max(0, i), min(N, i + len(s))
    if b > a: sfx[a:b] += s[a - i:b - i] * e['gain']
mix = drone * .55 + eng * .6 + sfx * .8
mix = np.tanh(mix * 1.15) / np.tanh(1.15)
with wave.open('ses_ham.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'ses_ham.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), 'final_ses.wav'], check=True)
print('final_ses.wav hazır')
