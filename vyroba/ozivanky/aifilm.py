"""Složí film z AI klipů: každá kresba = klipy, které prošly kontrolou (ozivanky.aiqc), přehrané tam a zpět.
Zpětný chod vrátí obraz přesně na původní kresbu, takže se klipy dají řadit bez švu a scéna může být libovolně dlouhá.
Použití: python -m ozivanky.aifilm SLOZKA   (čte SLOZKA/aifilm.yaml)

aifilm.yaml:
  output: pohadka.mp4
  scenes:
    - clips: [{file: k1_a.mp4, until: 5.2}, {file: k1_b.mp4, until: 4.8}]
      narration: cast1.mp3
"""
import os, sys, subprocess, yaml, cv2, numpy as np
from . import music

W, H, FPS = 1920, 1080, 24
BG = (223, 232, 237)

def _dur(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                capture_output=True, text=True).stdout or 0)

def _place(f, bg):
    h, w = f.shape[:2]; k = min(W * 0.88 / w, H * 0.88 / h)
    f = cv2.resize(f, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); h, w = f.shape[:2]
    x, y = (W - w) // 2, (H - h) // 2
    o = bg.copy(); o[y:y + h, x:x + w] = f
    return o

def _canvas_with_shadow(sample):
    h, w = sample.shape[:2]; k = min(W * 0.88 / w, H * 0.88 / h); w, h = int(w * k), int(h * k)
    x, y = (W - w) // 2, (H - h) // 2
    o = np.full((H, W, 3), BG, np.uint8)
    sh = np.zeros((H, W), np.float32); sh[y + 10:y + h + 10, x + 6:x + w + 6] = 1
    sh = cv2.GaussianBlur(sh, (0, 0), 14) * 0.22
    return (o * (1 - sh[..., None])).astype(np.uint8)

def _clip_frames(path, until):
    cap = cv2.VideoCapture(path); fps = cap.get(cv2.CAP_PROP_FPS) or 24; out = []
    while True:
        ok, f = cap.read()
        if not ok or len(out) / fps > until: break
        out.append(f)
    # převzorkovat na FPS filmu
    idx = np.linspace(0, len(out) - 1, max(2, int(len(out) / fps * FPS))).round().astype(int)
    return [out[i] for i in idx]

def run(folder):
    cfg = yaml.safe_load(open(os.path.join(folder, 'aifilm.yaml'))); xf = cfg.get('crossfade', 0.6)
    scenes = []
    for sc in cfg['scenes']:
        clips = [_clip_frames(os.path.join(folder, c['file']), c.get('until', 99)) for c in sc['clips']]
        bg = _canvas_with_shadow(clips[0][0])
        seq = []
        for c in clips: seq += c + c[::-1][1:]          # tam a zpět: končí zase na kresbě
        nar = sc.get('narration'); nd = _dur(os.path.join(folder, nar)) if nar else 0
        dur = max(cfg.get('min_scene', 8.0), nd + cfg.get('delay', 0.5) + 1.2 + xf)
        n = int(dur * FPS); frames = [seq[i % len(seq)] for i in range(n)]
        scenes.append({'frames': frames, 'bg': bg, 'dur': dur, 'nar': nar})
    starts, t = [], 0.0
    for s in scenes: starts.append(t); t += s['dur'] - xf
    total = t + xf
    silent = os.path.join(folder, '_ai_video.mp4')
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', silent], stdin=subprocess.PIPE)
    cache = {}
    for k in range(int(total * FPS)):
        tt = k / FPS; fr = None
        for i, (s, st) in enumerate(zip(scenes, starts)):
            lt = tt - st
            if 0 <= lt < s['dur']:
                j = min(int(lt * FPS), len(s['frames']) - 1)
                f = _place(s['frames'][j], s['bg']).astype(np.float32)
                w = min(1.0, lt / xf) if st > 0 else 1.0
                fr = f if fr is None else fr * (1 - w) + f * w
        a = min(1.0, tt / 0.6, (total - tt) / 0.8)
        p.stdin.write((fr * max(a, 0)).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait()
    mus = os.path.join(folder, '_ai_music.wav'); music.make(mus, total)
    out = os.path.join(folder, cfg.get('output', 'pohadka.mp4'))
    inputs = ['-i', silent, '-i', mus]; flt = f"[1:a]volume={cfg.get('music_volume', 0.4)}[m];"; labels = []
    for i, (s, st) in enumerate(zip(scenes, starts)):
        if not s['nar']: continue
        inputs += ['-i', os.path.join(folder, s['nar'])]; ms = int((st + cfg.get('delay', 0.5)) * 1000); j = len(labels) + 2
        flt += f"[{j}:a]adelay={ms}|{ms},apad[n{i}];"; labels.append(f'[n{i}]')
    if labels:
        flt += f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest,volume=1.6[v];[v]asplit[v1][v2];" \
               "[m][v1]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=400[md];" \
               "[md][v2]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[out]"
    else:
        flt += "[m]anull[out]"
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', flt, '-map', '0:v', '-map', '[out]',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', f'{total:.2f}', out], check=True)
    print('done:', out, f'({total:.1f} s)')
    return out

if __name__ == '__main__':
    run(sys.argv[1])
