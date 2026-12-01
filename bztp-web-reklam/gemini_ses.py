# Google Gemini TTS ile doğal Türkçe kadın sesi (tek seferde, akıcı) + ElevenLabs forced alignment ile kelime zamanları.
# Çıktı: ses/ses.mp3, ses/hizalama.json   Kullanım: python3 gemini_ses.py [ses_adı]
import json, base64, urllib.request, subprocess, sys, os
VOICE = sys.argv[1] if len(sys.argv) > 1 else 'Sulafat'
MODEL = os.environ.get('GEMINI_TTS_MODEL', 'gemini-3.8-flash-tts')
lines = json.load(open('metin.json', encoding='utf-8'))
text = ' '.join(l['say'] for l in lines)
prompt = ("Sen deneyimli bir Türk reklam seslendirmenisin. Aşağıdaki metni İstanbul Türkçesiyle, sıcak, samimi ve hafif gülümseyerek, "
          "doğal bir sohbet temposunda oku; robot gibi değil, karşındakiyle konuşur gibi. Cümle aralarında doğal nefes payı bırak. "
          "Sadece metni oku:\n\n" + text)
body = {'contents': [{'parts': [{'text': prompt}]}],
        'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': VOICE}}}}}
req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent',
                             data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
d = json.loads(urllib.request.urlopen(req, timeout=300).read())
part = d['candidates'][0]['content']['parts'][0]['inlineData']
pcm = base64.b64decode(part['data'])
rate = int(part['mimeType'].split('rate=')[1].split(';')[0]) if 'rate=' in part['mimeType'] else 24000
os.makedirs('ses', exist_ok=True)
open('ses/gemini.pcm', 'wb').write(pcm)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(rate), '-ac', '1', '-i', 'ses/gemini.pcm', '-b:a', '192k', 'ses/ses.mp3'], check=True)
# kelime zamanları
al = subprocess.check_output(['curl', '-s', '--max-time', '180', '-X', 'POST', '-H', 'xi-api-key: proxy-injected',
    '-F', 'file=@ses/ses.mp3', '--form-string', f'text={text}', 'https://api.elevenlabs.io/v1/forced-alignment'])
words = [w for w in json.loads(al)['words'] if w['text'].strip()]
out, k = [], 0
for l in lines:
    ws = []
    for w in l['say'].split(' '):
        x = words[k]; k += 1
        ws.append({'w': w, 's': x['start'], 'e': x['end']})
    out.append({'s': ws[0]['s'], 'e': ws[-1]['e'], 'say': l['say'], 'show': l['show'], 'words': ws})
json.dump(out, open('ses/hizalama.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for o in out: print(f"{o['s']:6.2f}-{o['e']:6.2f}  {o['show']}")
