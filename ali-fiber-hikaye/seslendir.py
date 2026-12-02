# Seslendirme: Türkçe anadil telaffuzu (Microsoft Edge TTS) -> ElevenLabs speech-to-speech ile insansı ses tonu.
# Ardışık aynı konuşmacı satırları tek parça okunur (doğal akış). Kelime zamanları: ElevenLabs forced alignment.
# Çıktı: ses/parca_NN.mp3, ses/parcalar.json
import json, os, subprocess
L = json.load(open('metin.json', encoding='utf-8'))
VOICE = {'N': ('tr-TR-AhmetNeural', '-3%', '+0Hz', 'JBFqnCBsd6RMkjVDRZzb'),   # anlatıcı -> George (sıcak hikâye anlatıcısı)
         'A': ('tr-TR-AhmetNeural', '+8%', '+12Hz', 'TX3LPaxmHKxFdv7VOQHJ')}  # Ali -> Liam (genç, enerjik)
env = dict(os.environ, SSL_CERT_FILE='/root/.ccr/ca-bundle.crt')
groups, cur = [], None
for i, l in enumerate(L):
    if cur and cur['who'] == l['who'] and l['who'] == 'N' and i != 2 + 1 and i != 13: cur['idx'].append(i)
    else: cur = {'who': l['who'], 'idx': [i]}; groups.append(cur)
out = []
for gi, g in enumerate(groups):
    text = ' '.join(L[i]['say'] for i in g['idx'])
    v, rate, pitch, sts = VOICE[g['who']]
    raw, fin = f'ses/ham_{gi:02d}.mp3', f'ses/parca_{gi:02d}.mp3'
    cmd = ['edge-tts', '--voice', v, f'--rate={rate}', f'--pitch={pitch}', '--text', text, '--write-media', raw]
    if os.environ.get('HTTPS_PROXY'): cmd[1:1] = ['--proxy', os.environ['HTTPS_PROXY']]
    subprocess.run(cmd, check=True, env=env, capture_output=True)
    subprocess.run(['curl', '-s', '--max-time', '180', '-X', 'POST', '-H', 'xi-api-key: proxy-injected', '-F', f'audio=@{raw}',
        '--form-string', 'model_id=eleven_multilingual_sts_v2',
        '--form-string', 'voice_settings={"stability":0.5,"similarity_boost":0.85,"style":0.25,"use_speaker_boost":true}',
        f'https://api.elevenlabs.io/v1/speech-to-speech/{sts}?output_format=mp3_44100_128', '-o', fin], check=True)
    al = json.loads(subprocess.check_output(['curl', '-s', '--max-time', '180', '-X', 'POST', '-H', 'xi-api-key: proxy-injected',
        '-F', f'file=@{fin}', '--form-string', f'text={text}', 'https://api.elevenlabs.io/v1/forced-alignment']))
    words = [w for w in al['words'] if w['text'].strip()]
    k, lines = 0, []
    for i in g['idx']:
        ws = []
        for w in L[i]['say'].split(' '):
            x = words[k]; k += 1; ws.append({'w': w, 's': x['start'], 'e': x['end']})
        lines.append({'i': i, 'who': g['who'], 'show': L[i]['show'], 'words': ws, 's': ws[0]['s'], 'e': ws[-1]['e']})
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fin]))
    out.append({'file': fin, 'who': g['who'], 'dur': dur, 'lines': lines})
    print(gi, g['who'], f'{dur:.2f}s', [L[i]['show'][:30] for i in g['idx']])
json.dump(out, open('ses/parcalar.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
