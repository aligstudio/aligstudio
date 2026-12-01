# Tek parça seslendirmeyi cümle aralarından hafifçe açar (sahne geçişleri için nefes payı),
# zaman çizelgesini çıkarır, müzik + efekt üretir ve karıştırır.
# Çıktılar: timeline.js, ses_mix.wav
import json, subprocess, numpy as np, wave

SR = 44100
LEAD, BREATH, TAIL = 0.6, 0.32, 2.8

al = json.load(open('ses/hizalama.json', encoding='utf-8'))
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', 'ses/ses.mp3', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
v = np.frombuffer(raw, np.int16).astype(np.float32) / 32768

# cümle sınırlarından kes, araya sessizlik koy
cuts = [0.0] + [(al[i]['e'] + al[i + 1]['s']) / 2 for i in range(len(al) - 1)] + [len(v) / SR]
pieces, shift = [], []
for i in range(len(al)):
    a, b = int(cuts[i] * SR), int(cuts[i + 1] * SR)
    seg = v[a:b].copy()
    f = int(0.012 * SR)                                   # tık sesi olmasın diye kısa fade
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    shift.append(LEAD + i * BREATH)
    pieces.append(seg)
    if i < len(al) - 1: pieces.append(np.zeros(int(BREATH * SR), np.float32))
voice_core = np.concatenate(pieces)

lines = []
for i, l in enumerate(al):
    d = shift[i]
    lines.append({'s': round(l['s'] + d, 3), 'e': round(l['e'] + d, 3), 'show': l['show'],
                  'words': [{'w': w['w'], 's': round(w['s'] + d, 3), 'e': round(w['e'] + d, 3)} for w in l['words']]})
total = round(lines[-1]['e'] + TAIL, 2)
scenes = []
for i, l in enumerate(lines):
    s = 0 if i == 0 else (lines[i - 1]['e'] + l['s']) / 2 - 0.05
    scenes.append({'s': round(s, 3)})
for i in range(len(scenes)):
    scenes[i]['e'] = scenes[i + 1]['s'] + 0.6 if i + 1 < len(scenes) else total
open('timeline.js', 'w', encoding='utf-8').write(
    'window.TL = ' + json.dumps({'lines': lines, 'scenes': scenes, 'total': total}, ensure_ascii=False) + ';\n')
print('toplam süre', total, 'sn')

N = int(total * SR); T = np.arange(N) / SR
voice = np.zeros(N, np.float32)
i0 = int(LEAD * SR); voice[i0:i0 + len(voice_core)] = voice_core[:N - i0]

# saf seslendirme kanalı (miks.py kullanır)
with wave.open('ses_ham.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(voice, -1, 1) * 32767).astype(np.int16).tobytes())

# --- müzik: 112 BPM, modern/pozitif (C - G - Am - F), pluck arpej + pad + kick
BPM = 112; beat = 60 / BPM; bar = 4 * beat
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
ci = (T // bar).astype(int) % 4
music = np.zeros(N, np.float32)
for k in range(4):
    m = (ci == k)
    for n in chords[k]:
        music += m * 0.035 * (np.sin(2 * np.pi * hz(n) * T) + 0.5 * np.sin(2 * np.pi * hz(n) * 1.003 * T))
    music += m * 0.09 * np.sin(2 * np.pi * hz(chords[k][0] - 24) * T)
# pluck arpej (8'lik notalar)
e8 = beat / 2
step = (T // e8).astype(int)
ph8 = T % e8
arp = np.zeros(N, np.float32)
for k in range(4):
    m = (ci == k)
    notes = chords[k] + [chords[k][0] + 12]
    f = np.array([hz(notes[s % 4] + 12) for s in range(4)])[step % 4]
    arp += m * np.sin(2 * np.pi * f * ph8) * np.exp(-ph8 * 14)
music += 0.07 * arp
ph = T % beat
kick = np.sin(2 * np.pi * (48 + 100 * np.exp(-ph * 35)) * ph) * np.exp(-ph * 10)
energy = np.clip((T - scenes[1]['s']) / .5, 0, 1)
music += 0.30 * kick * energy
rng = np.random.default_rng(5)
noise = rng.standard_normal(N).astype(np.float32)
hp = (T + beat / 2) % beat
music += 0.04 * np.diff(noise, prepend=0) * np.exp(-hp * 70) * energy
music *= np.clip(T / 1.0, 0, 1) * np.clip((total - T) / 1.8, 0, 1)

venv = np.convolve(np.abs(voice), np.ones(4410) / 4410, mode='same')
duck = 1 - 0.5 * np.clip(venv / 0.05, 0, 1)
music *= np.convolve(duck, np.ones(3000) / 3000, mode='same')

# --- efektler: her sahne geçişinde whoosh, son kartta darbe
sfx = np.zeros(N, np.float32)
sm = np.convolve(noise, np.ones(20) / 20, mode='same')
for sc in scenes[1:]:
    s = sc['s']
    w = np.clip((T - (s - .45)) / .45, 0, 1) * (T < s + .12)
    sfx += 0.8 * sm * w ** 2
for hit in (scenes[-1]['s'] + 0.35,):
    x = np.clip(T - hit, 0, None)
    sfx += (T > hit) * 0.6 * np.sin(2 * np.pi * (42 + 70 * np.exp(-x * 9)) * x) * np.exp(-x * 2.6)
# buton tıklaması (CTA sahnesi)
click = scenes[4]['s'] + 1.55
x = np.clip(T - click, 0, None)
sfx += (T > click) * 0.35 * np.sin(2 * np.pi * 1900 * x) * np.exp(-x * 60)

mix = voice + 0.5 * music + 0.3 * sfx
mix = mix / np.max(np.abs(mix)) * 0.95
with wave.open('ses_mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ses_mix.wav hazır')
