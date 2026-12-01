# Tüm metni TEK seferde seslendirir (doğal akış için) ve kelime zamanlamalarını alır.
# Çıktı: ses/ses.mp3, ses/hizalama.json  (API anahtarı ağ proxy'si tarafından eklenir)
import json, base64, urllib.request, os, sys

VOICE = sys.argv[1] if len(sys.argv) > 1 else 'EXAVITQu4vr4xnSDxMaL'   # Sarah
KEY = os.environ.get('ELEVENLABS_API_KEY', 'proxy-injected')
lines = json.load(open('metin.json', encoding='utf-8'))
text = ' '.join(l['say'] for l in lines)
body = {'text': text, 'model_id': 'eleven_multilingual_v2', 'language_code': 'tr',
        'voice_settings': {'stability': 0.38, 'similarity_boost': 0.8, 'style': 0.4, 'use_speaker_boost': True, 'speed': 1.0}}
req = urllib.request.Request(
    f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128',
    data=json.dumps(body).encode(), headers={'xi-api-key': KEY, 'Content-Type': 'application/json'})
d = json.loads(urllib.request.urlopen(req, timeout=180).read())
os.makedirs('ses', exist_ok=True)
open('ses/ses.mp3', 'wb').write(base64.b64decode(d['audio_base64']))
al = d['alignment']
chars = ''.join(al['characters'])
st, en = al['character_start_times_seconds'], al['character_end_times_seconds']

# her satırın ve kelimenin başlangıç/bitiş zamanı
out, pos = [], 0
for l in lines:
    i = chars.find(l['say'], pos); j = i + len(l['say']); pos = j
    words, k = [], i
    for w in l['say'].split(' '):
        a = chars.find(w, k); b = a + len(w); k = b
        words.append({'w': w, 's': st[a], 'e': en[b - 1]})
    out.append({'s': st[i], 'e': en[j - 1], 'say': l['say'], 'show': l['show'], 'words': words})
json.dump(out, open('ses/hizalama.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for o in out: print(f"{o['s']:6.2f}-{o['e']:6.2f}  {o['show']}")
