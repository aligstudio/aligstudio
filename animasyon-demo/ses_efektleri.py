# Videonun gerilim ses efektlerini kodla üretir -> efektler.wav (22 sn)
# Kullanım: python3 ses_efektleri.py
import wave, numpy as np

SR, DUR = 44100, 22.0
t = np.arange(int(SR * DUR)) / SR
out = np.zeros_like(t)
rng = np.random.default_rng(7)

def env(start, attack, decay):
    x = t - start
    e = np.where(x < 0, 0, np.where(x < attack, x / attack, np.exp(-(x - attack) / decay)))
    return e

# 1) Alttan gelen gerilim uğultusu (tüm video, seçim ekranında yumuşar)
drone = (np.sin(2*np.pi*55*t) + .6*np.sin(2*np.pi*82.4*t + .3) + .3*np.sin(2*np.pi*110.5*t))
drone *= .5 + .5*np.sin(2*np.pi*.25*t)            # yavaş nefes
fade = np.clip(t / 1.5, 0, 1) * np.where(t > 15.2, np.clip(1 - (t - 15.2) / 1.5, .35, 1), 1)
out += .10 * drone * fade

# 2) Işık titreme "tık"ları (2.9 - 3.4 sn)
for k in range(6):
    s = 2.9 + k * .05
    out += .25 * rng.standard_normal(len(t)) * env(s, .001, .008)

# 3) Kapı gıcırtısı (6.2 ve 9.0 sn) - titreşimli kayan ton
for s, L in [(6.2, 1.6), (9.0, 1.8)]:
    x = np.clip(t - s, 0, None)
    f = 320 + 180 * (x / L) + 25 * np.sin(2*np.pi*13*x)
    phase = 2*np.pi*np.cumsum(f) / SR
    m = ((t > s) & (t < s + L)).astype(float) * np.sin(np.pi * np.clip(x / L, 0, 1))
    saw = 2 * ((phase / (2*np.pi)) % 1) - 1
    out += .06 * saw * m

# 4) Kalp atışı (8.5 - 11.5 sn)
for s in np.arange(8.5, 11.5, .8):
    for d in (0, .22):
        out += .5 * np.sin(2*np.pi*48*t) * env(s + d, .01, .09)

# 5) Telefon titreşimi (12.4 - 13.4 sn) + bildirim sesi (12.5 sn)
buzz = np.sign(np.sin(2*np.pi*140*t)) * (np.sin(2*np.pi*6*t) > 0)
out += .07 * buzz * ((t > 12.4) & (t < 13.4))
for f, s in [(1318, 12.5), (1760, 12.62)]:
    out += .18 * np.sin(2*np.pi*f*t) * env(s, .005, .25)

# 6) Seçim ekranına geçişte "whoosh" + darbe (15.2 sn)
noise = rng.standard_normal(len(t))
sw = np.convolve(noise, np.ones(30) / 30, mode='same')
out += .5 * sw * np.clip((t - 14.4) / .8, 0, 1) * (t < 15.2)
out += .6 * np.sin(2*np.pi*42*t) * env(15.2, .005, .5)

# 7) Kartlar ve CTA belirirken yumuşak "pop"lar
for s in (15.6, 15.9, 18.0, 18.35, 18.7):
    out += .15 * np.sin(2*np.pi*660*t) * env(s, .003, .06)

out = out / np.max(np.abs(out)) * .9
pcm = (out * 32767).astype(np.int16)
with wave.open('efektler.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('efektler.wav hazır')
