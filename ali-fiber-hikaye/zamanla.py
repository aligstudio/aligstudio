# Ses parçalarını zaman çizelgesine yerleştirir -> timeline.js + ses_ham.wav (sadece seslendirme)
import json, subprocess, numpy as np, wave
SR = 48000
parts = json.load(open('ses/parcalar.json', encoding='utf-8'))
LEAD = 1.4
GAP_AFTER = [1.6, 1.3, 0.9, 3.4, 1.0, 0]       # her parçadan sonra bırakılan boşluk (dramatik anlar)
TAIL = 3.8
t, lines, place = LEAD, [], []
for p, gap in zip(parts, GAP_AFTER):
    place.append(t)
    for l in p['lines']:
        lines.append({'i': l['i'], 'who': l['who'], 'show': l['show'], 's': round(l['s'] + t, 3), 'e': round(l['e'] + t, 3),
                      'words': [{'w': w['w'], 's': round(w['s'] + t, 3), 'e': round(w['e'] + t, 3)} for w in l['words']]})
    t += p['dur'] + gap
total = round(t + TAIL - GAP_AFTER[-1], 2)
lines.sort(key=lambda x: x['i'])
open('timeline.js', 'w', encoding='utf-8').write('window.TL = ' + json.dumps({'lines': lines, 'total': total}, ensure_ascii=False) + ';\n')
N = int(total * SR); v = np.zeros((N, 2), np.float32)
for p, s in zip(parts, place):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p['file'], '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'])
    a = np.frombuffer(raw, np.int16).astype(np.float32).reshape(-1, 2) / 32768
    i = int(s * SR); v[i:i + len(a)] += a[:N - i]
with wave.open('ses_ham.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(v, -1, 1) * 32767).astype(np.int16).tobytes())
print('toplam', total)
for l in lines: print(f"{l['i']:2d} {l['who']} {l['s']:6.2f}-{l['e']:6.2f} {l['show'][:50]}")
