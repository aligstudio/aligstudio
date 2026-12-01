# Profesyonel miksaj: seslendirme (EQ+kompresör) + müzik (döngü, ducking) + SFX olayları -> final_ses.wav
# Kullanım: python3 miks.py [sesli|sessiz]
import json, subprocess, sys, numpy as np, wave
SR = 48000
mode = sys.argv[1] if len(sys.argv) > 1 else 'sesli'
TLd = json.loads(open('timeline.js', encoding='utf-8').read()[len('window.TL = '):].rstrip().rstrip(';'))
total = TLd['total']; N = int(total * SR)
def load(path, filt=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path]
    if filt: cmd += ['-af', filt]
    raw = subprocess.check_output(cmd + ['-f', 's16le', '-ac', '2', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.int16).astype(np.float32).reshape(-1, 2) / 32768
out_voice = np.zeros((N, 2), np.float32)
if mode == 'sesli':
    v = load('ses_ham.wav', 'highpass=f=85,equalizer=f=3500:t=q:w=1.2:g=2.5,equalizer=f=250:t=q:w=1:g=-2,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3')
    out_voice[:min(N, len(v))] = v[:N]
# müzik: döngüyü uzat, giriş/çıkış, konuşmada kıs
m = load('sfx/muzik_loop.mp3')
mus = np.tile(m, (N // len(m) + 1, 1))[:N].copy()
T = np.arange(N) / SR
fade = np.clip(T / 0.8, 0, 1) * np.clip((total - T) / 2.0, 0, 1)
mus *= fade[:, None]
venv = np.convolve(np.abs(out_voice[:, 0]), np.ones(4800) / 4800, mode='same')
duck = 1 - 0.62 * np.clip(venv / 0.04, 0, 1)
duck = np.convolve(duck, np.ones(6000) / 6000, mode='same')
mus *= duck[:, None]
# SFX olayları
sfx = np.zeros((N, 2), np.float32); cache = {}
for e in json.load(open('events.json')):
    if e['name'] not in cache: cache[e['name']] = load(f"sfx/{e['name']}.mp3")
    s = cache[e['name']]
    # whoosh türlerinde zirve ortada: olay anına ortalanır
    off = len(s) * 0.45 if e['name'].startswith(('whoosh', 'whip', 'swipe')) else 0
    if e['name'] == 'reverse': off = len(s) * 0.0
    i = int(e['t'] * SR - off)
    a, b = max(0, i), min(N, i + len(s))
    if b > a: sfx[a:b] += s[a - i:b - i] * e['gain']
mix = out_voice * 1.0 + mus * 0.42 + sfx * 0.55
mix = np.tanh(mix * 1.1) / np.tanh(1.1)          # yumuşak limiter
with wave.open('final_ses_ham.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
# yayın standardı loudness (-14 LUFS, Reels/TikTok)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'final_ses_ham.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', str(SR), 'final_ses.wav'], check=True)
print('final_ses.wav hazır', mode)
