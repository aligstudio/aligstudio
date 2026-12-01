# ElevenLabs Sound Effects ile profesyonel efekt kütüphanesi üretir -> sfx/*.mp3
import json, urllib.request, os
KEY = 'proxy-injected'   # anahtar ağ proxy'si tarafından eklenir
SFX = {
  'whoosh_fast':  ('Fast cinematic whoosh transition, airy swish pass-by, clean modern commercial sound design', 0.9),
  'whoosh_deep':  ('Deep cinematic whoosh with low end sweep, camera fly-through transition, trailer sound design', 1.6),
  'whip':         ('Quick whip pan swish, short sharp air swipe, video editing transition', 0.6),
  'riser':        ('Cinematic tension riser building up, rising synth and reverse swell ending abruptly, commercial', 2.6),
  'impact':       ('Deep cinematic impact hit with sub bass boom and short reverb tail, trailer logo hit', 2.2),
  'logo_shimmer': ('Elegant magical shimmer sparkle sweep, premium tech logo reveal, airy glitter', 2.4),
  'click':        ('Crisp computer mouse click, single clean UI click', 0.5),
  'pop':          ('Soft modern UI pop, bubbly interface element appear sound', 0.5),
  'tick':         ('Clock ticking fast, stopwatch countdown ticks, clean', 3.0),
  'glitch':       ('Short digital glitch stutter, data corruption blip, modern tech transition', 0.8),
  'swipe_glass':  ('Smooth glass swipe, sleek futuristic interface slide transition', 1.0),
  'reverse':      ('Reverse cymbal swell building into transition, cinematic', 1.8),
}
os.makedirs('sfx', exist_ok=True)
for name, (prompt, dur) in SFX.items():
    if os.path.exists(f'sfx/{name}.mp3'): continue
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',
        data=json.dumps({'text': prompt, 'duration_seconds': dur, 'prompt_influence': 0.55}).encode(),
        headers={'xi-api-key': KEY, 'Content-Type': 'application/json'})
    open(f'sfx/{name}.mp3', 'wb').write(urllib.request.urlopen(req, timeout=180).read())
    print('ok', name)
