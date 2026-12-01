# Seslendirme satırlarını zaman çizelgesine yerleştirir, müzik + efekt üretir ve hepsini karıştırır.
# Çıktılar: timeline.js (animasyon için zamanlar), ses_mix.wav (son ses)
import json, subprocess, numpy as np, wave

SR = 44100
SCENES = [[0, 1], [2], [3, 4], [5], [6], [7], [8, 9]]   # hangi satır hangi sahnede
PRE = {1: 1.3, 3: 0.3}                                   # sahne öncesi ekstra boşluk (logo anı vb.)
LEAD, GAP_IN, GAP_SCENE, TAIL = 0.8, 0.25, 0.6, 2.6

lines = json.load(open('metin.json', encoding='utf-8'))

def load(path):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    nz = np.where(np.abs(a) > 0.01)[0]                  # baş/son sessizliği kırp
    return a[max(0, nz[0] - 400): nz[-1] + 2000]

voices = [load(f'ses/{i:02d}.mp3') for i in range(len(lines))]

# --- zaman çizelgesi
t, tl, scene_of = LEAD, [], {}
for si, sc in enumerate(SCENES):
    t += PRE.get(si, 0)
    for j, li in enumerate(sc):
        d = len(voices[li]) / SR
        tl.append({'s': round(t, 3), 'e': round(t + d, 3), 'show': lines[li]['show'], 'scene': si})
        t += d + (GAP_IN if j < len(sc) - 1 else GAP_SCENE)
total = round(t - GAP_SCENE + TAIL, 2)
scenes = []
for si in range(len(SCENES)):
    ls = [l for l in tl if l['scene'] == si]
    scenes.append({'s': 0 if si == 0 else ls[0]['s'] - 0.45 - PRE.get(si, 0), 'e': ls[-1]['e'] + 0.35})
scenes[-1]['e'] = total
open('timeline.js', 'w', encoding='utf-8').write(
    'window.TL = ' + json.dumps({'lines': tl, 'scenes': scenes, 'total': total}, ensure_ascii=False) + ';\n')
print('toplam süre', total, 'sn')

# --- ses kanalları
N = int(total * SR)
T = np.arange(N) / SR
voice = np.zeros(N, np.float32)
for l, v in zip(tl, voices):
    i = int(l['s'] * SR); voice[i:i + len(v)] += v[:N - i]

# Müzik: 100 BPM, Am - F - C - G, yumuşak pad + bas + kick + hi-hat
BPM = 100; beat = 60 / BPM; bar = 4 * beat
chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]   # MIDI notaları
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
music = np.zeros(N, np.float32)
ci = (T // (2 * bar)).astype(int) % 4                    # her akor 2 ölçü
for k in range(4):
    mask = (ci == k)
    for m in chords[k]:
        for det in (-0.12, 0.12):
            music += mask * 0.05 * np.sin(2 * np.pi * hz(m + 12 + det) * T)
    music += mask * 0.10 * np.sin(2 * np.pi * hz(chords[k][0] - 12) * T)   # bas
# pad'e yavaş nefes
music *= 0.75 + 0.25 * np.sin(2 * np.pi * T / (2 * bar))
energy = np.clip((T - scenes[1]['s']) / 1.0, 0, 1)      # logo sonrası ritim girer
energy *= np.where(T > scenes[-1]['s'] + 4, np.clip(1 - (T - scenes[-1]['s'] - 4) / 2, 0, 1), 1)
ph = T % beat
kick = np.sin(2 * np.pi * (50 + 90 * np.exp(-ph * 30)) * ph) * np.exp(-ph * 9)
music += 0.35 * kick * energy
rng = np.random.default_rng(3)
noise = rng.standard_normal(N).astype(np.float32)
hat_ph = (T + beat / 2) % beat
hat = np.diff(noise, prepend=0) * np.exp(-hat_ph * 60)
music += 0.05 * hat * energy
music *= np.clip(T / 1.5, 0, 1) * np.clip((total - T) / 1.5, 0, 1)

# Ducking: konuşma varken müzik kısılır
venv = np.convolve(np.abs(voice), np.ones(4410) / 4410, mode='same')
duck = 1 - 0.55 * np.clip(venv / 0.05, 0, 1)
duck = np.convolve(duck, np.ones(2205) / 2205, mode='same')
music *= duck

# Efektler: sahne geçişlerinde whoosh, logoda darbe
sfx = np.zeros(N, np.float32)
smooth = np.convolve(noise, np.ones(25) / 25, mode='same')
for sc in scenes[1:]:
    s = sc['s']
    w = np.clip((T - (s - 0.6)) / 0.6, 0, 1) * (T < s + 0.1)
    sfx += 0.9 * smooth * w ** 2
logo_hit = scenes[1]['s'] + 1.2
x = np.clip(T - logo_hit, 0, None)
sfx += (T > logo_hit) * 0.7 * np.sin(2 * np.pi * (40 + 60 * np.exp(-x * 8)) * x) * np.exp(-x * 2.5)
cta_hit = scenes[-1]['s'] + 0.3
x = np.clip(T - cta_hit, 0, None)
sfx += (T > cta_hit) * 0.5 * np.sin(2 * np.pi * (40 + 60 * np.exp(-x * 8)) * x) * np.exp(-x * 2.5)

mix = 1.0 * voice + 0.55 * music + 0.35 * sfx
mix = mix / np.max(np.abs(mix)) * 0.95
with wave.open('ses_mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('ses_mix.wav hazır')
