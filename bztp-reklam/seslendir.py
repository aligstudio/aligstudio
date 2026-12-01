# metin.json'daki satırları ElevenLabs ile seslendirir -> ses/NN.mp3
# API anahtarı ortamın ağ proxy'si tarafından eklenir (xi-api-key başlığı).
import json, subprocess, urllib.request, os

VOICE = 'pqHfZKP75CvOlQylNhV4'          # Bill - olgun, reklam tonu
MODEL = 'eleven_multilingual_v2'
KEY = os.environ.get('ELEVENLABS_API_KEY', 'proxy-injected')
lines = json.load(open('metin.json', encoding='utf-8'))
os.makedirs('ses', exist_ok=True)

for i, l in enumerate(lines):
    body = {
        'text': l['say'], 'model_id': MODEL, 'language_code': 'tr',
        'previous_text': ' '.join(x['say'] for x in lines[max(0, i-2):i]) or None,
        'next_text': lines[i+1]['say'] if i + 1 < len(lines) else None,
        'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.3, 'use_speaker_boost': True},
    }
    req = urllib.request.Request(
        f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128',
        data=json.dumps(body).encode(), headers={'xi-api-key': KEY, 'Content-Type': 'application/json'})
    out = f'ses/{i:02d}.mp3'
    open(out, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]))
    print(f'{i:02d} {d:5.2f}s  {l["show"]}')
