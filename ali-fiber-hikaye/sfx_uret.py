# Hikâyenin ses efektleri ve müzik altlıkları (ElevenLabs Sound Effects) -> sfx/*.mp3
import json, urllib.request, os
SFX = {
  'tv_match':     ('Muffled football match on TV in apartment, stadium crowd ambience, no clear words', 8.0, False),
  'crowd_tense':  ('Neighbors watching football, tense excited murmur building, apartment block at night', 4.0, False),
  'crowd_groan':  ('Whole neighborhood groaning in disappointment at once, loud collective ohhh from windows', 3.0, False),
  'crowd_goal':   ('Whole neighborhood erupting in cheers, goal celebration screaming from apartment windows at night, car horns', 6.0, False),
  'signal_lost':  ('Electronic power down, TV signal lost, digital glitch and hum cut', 1.5, False),
  'excavator':    ('Excavator bucket digging into asphalt and soil, heavy hydraulic machinery', 4.0, False),
  'cable_snap':   ('Cable snapping under tension with electrical spark crackle', 1.5, False),
  'alarm':        ('Network operations center alarm beeping, urgent warning tone repeating', 3.0, False),
  'phone_ring':   ('Mobile phone ringing with vibration on wooden table, modern ringtone, quiet room', 4.0, False),
  'rain':         ('Heavy rain at night on city street and car roof, steady, seamless', 20.0, True),
  'van_pass':     ('Service van driving on wet road in the rain, tires on water, passing by', 4.0, False),
  'van_door':     ('Van sliding door opening then closing with a solid slam', 2.0, False),
  'otdr_scan':    ('Electronic test device scanning, rising beeps and data sweep, then a confirming beep', 3.0, False),
  'cleaver':      ('Precision fiber cleaver small mechanical click snap', .8, False),
  'fusion_arc':   ('Fusion splicer electric arc, short high voltage zap buzz', 1.2, False),
  'success':      ('Positive success chime, device confirmation beep, clean', 1.2, False),
  'light_flow':   ('Magical shimmering whoosh of light traveling fast through a cable, rising sparkle', 3.0, False),
  'thunder':      ('Distant thunder rumble at night', 4.0, False),
  'music_tense':  ('Tense cinematic suspense music loop, low pulsing synth and ticking percussion, no vocals', 20.0, True),
  'music_hope':   ('Warm hopeful cinematic music loop, gentle piano with soft strings and light drums building, inspiring, no vocals', 22.0, True),
}
for name, (prompt, dur, loop) in SFX.items():
    if os.path.exists(f'sfx/{name}.mp3'): continue
    body = {'text': prompt, 'duration_seconds': dur, 'prompt_influence': 0.55, 'model_id': 'eleven_text_to_sound_v2'}
    if loop: body['loop'] = True
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',
        data=json.dumps(body).encode(), headers={'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
    open(f'sfx/{name}.mp3', 'wb').write(urllib.request.urlopen(req, timeout=180).read()); print('ok', name)
