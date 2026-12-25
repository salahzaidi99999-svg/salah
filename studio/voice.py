"""يولّد أصوات الشخصيات والموسيقى والمؤثرات وملف التوقيت.
python voice.py <model.onnx> <outdir> [episode01.json]"""
import sys, json, wave, subprocess, os
import numpy as np
from piper import PiperVoice, SynthesisConfig
from imageio_ffmpeg import get_ffmpeg_exe
model, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
FF, SR, FPS = get_ffmpeg_exe(), 44100, 24
# الشخصية: (طبقة الصوت، بطء الإلقاء)
CAST = {'n': (1.0, 1.12), 'b': (1.38, 1.12), 's': (1.6, 1.15), 'o': (0.84, 1.1), 't': (1.18, 1.15), 'r': (1.5, 1.15)}
# (مشهد، شخصية، نص مشكول للنطق، نص الترجمة، صمت بعد الجملة)
L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), sys.argv[3] if len(sys.argv) > 3 else 'episode01.json')))
voice = PiperVoice.load(model)

def say(i, who, text):
    pitch, slow = CAST[who]
    p = f'{out}/l{i}.wav'
    with wave.open(p, 'wb') as w:
        voice.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=slow, noise_scale=.5, noise_w_scale=.333))
    sr = wave.open(p).getframerate()
    raw = subprocess.run([FF, '-v', 'error', '-i', p, '-af',
        f'asetrate={int(sr*pitch)},aresample={SR},atempo={1/pitch:.4f},highpass=f=70',
        '-f', 'f32le', '-ac', '1', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    nz = np.where(np.abs(x) > .01)[0]
    x = x[max(0, nz[0]-1000):nz[-1]+3000]
    return x * (.13 / np.sqrt(np.mean(x[np.abs(x) > .01]**2)))

t, clips, scenes, lines = 0.0, [], [], []
for i, sc in enumerate(L['scenes']):
    start = t
    t += sc.get('lead', .6)
    for who, spoken, sub, gap in sc['lines']:
        x = say(len(lines), who, spoken)
        d = len(x)/SR
        lines.append(dict(scene=i, who=who, sub=sub, t0=round(t, 3), t1=round(t+d, 3)))
        clips.append((t, x)); t += d + gap
    t += sc.get('tail', .4)
    scenes.append(dict(id=sc['id'], t0=round(start, 3), t1=round(t, 3)))
N = int(t*SR) + SR
vo = np.zeros(N)
for s, x in clips:
    a = int(s*SR); vo[a:a+len(x)] += x

# --- موسيقى صندوق موسيقي أصلية ---
def note(f, d, kind='box'):
    n = np.arange(int(d*SR))/SR
    if kind == 'box':
        return (np.sin(2*np.pi*f*n)+.35*np.sin(4*np.pi*f*n)*np.exp(-6*n)+.15*np.sin(2*np.pi*5.4*f*n)*np.exp(-14*n))*np.exp(-3.2*n)*np.minimum(1, n*400)
    e = np.minimum(1, n/.35)*np.minimum(1, (d-n)/.5)
    return (np.sin(2*np.pi*f*n)+.3*np.sin(2*np.pi*f*1.004*n))*e
KEY = L.get('key', 0)
midi = lambda m: 440*2**((m+KEY-69)/12)
mus = np.zeros(N+SR*6); beat = L.get('beat', .5)
def add(buf, s, x, g):
    a = int(s*SR); b = min(len(buf), a+len(x)); buf[a:b] += x[:b-a]*g
chords = [(60,64,67),(57,60,64),(53,57,60),(55,59,62)]
mel = [76,79,81,79,76,72,74,None, 72,76,79,76,74,72,69,None, 69,72,77,76,72,69,72,None, 71,74,79,77,74,71,74,None]
k = 0
while k*beat < t:
    ch = chords[(k//8) % 4]
    if k % 8 == 0:
        for m in ch: add(mus, k*beat, note(midi(m-12), 4.4, 'pad'), .05)
    add(mus, k*beat, note(midi(ch[[0,2,1,2][k % 4]]), 1.2), .07)
    m = mel[k % 32]
    if m and (k//32) % 2 == 0 or (m and k % 2 == 0): add(mus, k*beat, note(midi(m), 1.8), .10)
    k += 1
mus = mus[:N]
h = SR//4                                   # متوسط متحرك لنصف ثانية
cs = np.concatenate([np.zeros(h+1), np.cumsum(np.abs(vo)), np.full(h, np.abs(vo).sum())])
env = (cs[2*h:2*h+N] - cs[:N])/(2*h)
mus *= np.clip(1 - env*7, .38, 1)          # خفض الموسيقى أثناء الكلام
f = np.ones(N); f[-int(2.5*SR):] = np.linspace(1, 0, int(2.5*SR)); mus *= f

# --- مؤثرات ---
sfx = np.zeros(N); T = {s['id']: s for s in scenes}
def slide(f0, f1, d):
    n = np.arange(int(d*SR))/SR; fr = f0*(f1/f0)**(n/d)
    return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*n/d)
def twinkle(s):
    for j, m in enumerate([84,88,91,96]): add(sfx, s+j*.09, note(midi(m), 1), .12)
def thud(s):
    n = np.arange(int(.3*SR))/SR; add(sfx, s, np.sin(2*np.pi*(90-90*n)*n)*np.exp(-14*n), .5)
if 'title' in T: twinkle(T['title']['t0']+.5); twinkle(T['title']['t0']+1.6)
if 'fall' in T:
    add(sfx, T['fall']['t0']+.3, slide(1900, 320, 1.5), .13); thud(T['fall']['t0']+1.8); twinkle(T['fall']['t0']+1.95)
if 'try' in T:
    for j in range(4):
        add(sfx, T['try']['t0']+.5+j*1.1, slide(220, 640, .38), .16); thud(T['try']['t0']+1.3+j*1.1)
if 'lift' in T: add(sfx, T['lift']['t1']-2.2, slide(320, 1900, 1.8), .10); twinkle(T['lift']['t1']-.6)
if 'five' in T:
    for l in lines[1:6]: twinkle(l['t0'])
for k in ('sky', 'bye'):
    if k in T: twinkle(T[k]['t0']+.3)

# مؤثرات معرّفة في ملف الحلقة: [النوع، رقم الجملة، الإزاحة بالثواني]
for i, sc in enumerate(L['scenes']):
    here = [l for l in lines if l['scene'] == i]
    for kind, n, off in sc.get('sfx', []):
        s = here[n]['t0'] + off
        if kind == 'twinkle': twinkle(s)
        elif kind == 'crack':                # زجاج ينكسر
            n = np.arange(int(.5*SR))/SR; rs = np.random.RandomState(4)
            add(sfx, s, rs.randn(len(n))*np.exp(-38*n), .16)
            for f in rs.uniform(2200, 5200, 9): add(sfx, s+rs.uniform(0, .16), np.sin(2*np.pi*f*n)*np.exp(-16*n), .05)
        else: add(sfx, s, slide(240, 700, .4), .16)
mix = vo + mus*1.1 + sfx
mix = np.tanh(mix*1.15); mix *= .89/np.abs(mix).max()
with wave.open(f'{out}/mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
# فتحة الفم لكل إطار
frames = int(np.ceil(t*FPS)); hop = SR//FPS
mouth = [round(float(min(1, np.sqrt(np.mean(vo[int(i/FPS*SR):int(i/FPS*SR)+hop]**2))*5.5)), 2) for i in range(frames)]
json.dump(dict(vertical=L.get('vertical', False), hook=L.get('hook', ''), vignette=L.get('vignette', False), fps=FPS, frames=frames, scenes=scenes, lines=lines, mouth=mouth), open(f'{out}/timing.json', 'w'), ensure_ascii=False)
def ts(x): return f'{int(x//3600):02}:{int(x//60)%60:02}:{int(x)%60:02},{int(x*1000)%1000:03}'
open(f'{out}/subs.srt', 'w').write('\n'.join(f"{i+1}\n{ts(l['t0'])} --> {ts(l['t1']+.2)}\n{l['sub']}\n" for i, l in enumerate(lines)))
print('duration', t); [print(s) for s in scenes]
