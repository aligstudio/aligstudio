# metin.json'daki her satırı doğal Türkçe sesle (Microsoft Edge TTS) seslendirir -> ses/NN.mp3
import json, os, subprocess
lines = json.load(open('metin.json', encoding='utf-8'))
env = dict(os.environ, SSL_CERT_FILE='/root/.ccr/ca-bundle.crt')
for i, l in enumerate(lines):
    out = f'ses/{i:02d}.mp3'
    cmd = ['edge-tts', '--voice', 'tr-TR-AhmetNeural', '--rate=+4%', '--text', l['say'], '--write-media', out]
    if os.environ.get('HTTPS_PROXY'): cmd[1:1] = ['--proxy', os.environ['HTTPS_PROXY']]
    subprocess.run(cmd, check=True, env=env, capture_output=True)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]))
    print(f'{i:02d} {d:5.2f}s  {l["show"]}')
