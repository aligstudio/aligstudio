# Hazır ses kaydındaki (ses/ses.mp3) her kelimenin zamanını ElevenLabs forced alignment ile çıkarır -> ses/hizalama.json
import json, subprocess
lines = json.load(open('metin.json', encoding='utf-8'))
text = ' '.join(l['say'] for l in lines)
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
