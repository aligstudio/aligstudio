# Belgesel için ElevenLabs Sound Effects ile ses efektleri üretir -> sfx/*.mp3
import json, urllib.request, os
SFX = {
  'jet_spool':   ('Jet engine spooling up from idle, turbine whine rising in pitch, realistic aviation recording', 6.0, False),
  'jet_loop':    ('Steady jet engine running, deep powerful roar with high turbine whine, close perspective, seamless', 20.0, True),
  'intake_wind': ('Powerful air being sucked into a jet intake, rushing wind vortex', 4.0, False),
  'compressor':  ('High pitched compressor whine rising, spinning metal blades, mechanical', 4.0, False),
  'ignition':    ('Fuel ignition, gas burner igniting with a whoosh then roaring flame', 3.0, False),
  'fire_roar':   ('Intense roaring blowtorch flame, combustion chamber, steady', 5.0, False),
  'turbine':     ('Heavy metal turbine spinning up, deep mechanical hum and whir', 4.0, False),
  'exhaust':     ('Jet exhaust blast, afterburner thrust roar, powerful', 4.0, False),
  'flyby':       ('Jet airliner flyby passing overhead, doppler roar', 6.0, False),
  'cut_open':    ('Mechanical metal casing sliding open, hydraulic servo motor, sci-fi cutaway', 2.0, False),
  'text_hit':    ('Short punchy cinematic text hit, deep thud with metallic ring', 1.2, False),
  'drone_bed':   ('Dark cinematic documentary ambient drone, low evolving synth pad, subtle tension, seamless', 22.0, True),
  'tick':        ('Soft digital counter ticking fast, data readout beeps', 1.5, False),
}
for name, (prompt, dur, loop) in SFX.items():
    if os.path.exists(f'sfx/{name}.mp3'): continue
    body = {'text': prompt, 'duration_seconds': dur, 'prompt_influence': 0.55, 'model_id': 'eleven_text_to_sound_v2'}
    if loop: body['loop'] = True
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',
        data=json.dumps(body).encode(), headers={'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
    open(f'sfx/{name}.mp3', 'wb').write(urllib.request.urlopen(req, timeout=180).read())
    print('ok', name)
