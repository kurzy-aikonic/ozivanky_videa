"""Build a finished film from an order folder containing order.yaml."""
import os, sys, subprocess, math, yaml, cv2, numpy as np, wave
from .scene import Scene
from . import music

def run(order_dir, preview=None):
    cfg = yaml.safe_load(open(os.path.join(order_dir, 'order.yaml')))
    work = os.path.join(order_dir, '_work'); os.makedirs(work, exist_ok=True)
    W, H = cfg.get('size', [1600, 1132]); fps = cfg.get('fps', 30); xf = cfg.get('crossfade', 1.0)
    scenes = []
    for i, sc in enumerate(cfg['scenes']):
        sc.setdefault('name', f's{i+1}')
        print(f"scene {i+1}: preparing {sc['image']}"); scenes.append(Scene(sc, order_dir, work, (W, H)))
    if preview is not None:
        for i, s in enumerate(scenes):
            for t in preview:
                p = os.path.join(order_dir, f'preview_s{i+1}_{t:g}.jpg'); cv2.imwrite(p, s.frame(t)); print(p)
        return
    nar = cfg.get('narration')
    if nar and nar.get('per_scene'):
        # scéna je vždy aspoň o 2,5 s delší než její část vyprávění
        for s, f in zip(scenes, nar['per_scene']):
            if f and os.path.exists(os.path.join(order_dir, f)):
                d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                                          os.path.join(order_dir, f)], capture_output=True, text=True).stdout or 0)
                s.dur = max(s.dur, d + nar.get('delay', 0.8) + 1.7)
    starts, t0 = [], 0.0
    for s in scenes: starts.append(t0); t0 += s.dur - xf
    total = t0 + xf
    n = int(round(total * fps))
    silent = os.path.join(work, 'video.mp4')
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}',
                          '-r', str(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18',
                          '-pix_fmt', 'yuv420p', silent], stdin=subprocess.PIPE)
    for k in range(n):
        t = k / fps; fr = None
        for s, st in zip(scenes, starts):
            lt = t - st
            if 0 <= lt < s.dur:
                f = s.frame(lt).astype(np.float32)
                wgt = min(1.0, lt / xf if st > 0 else 1.0)
                fr = f if fr is None else fr * (1 - wgt) + f * wgt
        a = min(1.0, t / 0.8, (total - t) / 1.0)
        p.stdin.write((fr * max(a, 0)).astype(np.uint8).tobytes())
        if k % fps == 0: print(f'\r  rendering {t:4.0f}/{total:.0f} s', end='', flush=True)
    p.stdin.close(); p.wait(); print()
    mus = os.path.join(work, 'music.wav'); music.make(mus, total)
    out = os.path.join(order_dir, cfg.get('output', 'film.mp4'))
    inputs = ['-i', silent, '-i', mus]; flt = f"[1:a]volume={cfg.get('music_volume', 0.45)}[m];"
    if nar and nar.get('per_scene'):
        # jeden zvukový soubor na scénu: začne 0,8 s po začátku scény
        nar = dict(nar, parts=[{'file': f, 'at': starts[i] + nar.get('delay', 0.8)} for i, f in enumerate(nar['per_scene']) if f])
    if nar and nar.get('parts') and all(os.path.exists(os.path.join(order_dir, p.get('file', nar.get('file', '')))) for p in nar['parts']):
        parts = nar['parts']
        labels = []
        for j, pt in enumerate(parts):
            ss = ['-ss', str(pt.get('from', 0))]; tt = ['-t', str(pt['to'] - pt.get('from', 0))] if 'to' in pt else []
            inputs += ss + tt + ['-i', os.path.join(order_dir, pt.get('file', nar.get('file')))]
            ms = int(pt['at'] * 1000)
            flt += f"[{j+2}:a]adelay={ms}|{ms},volume={nar.get('volume', 1.6)},apad[v{j}];"; labels.append(f'[v{j}]')
        flt += f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest[v];[v]asplit[v1][v2];" \
               "[m][v1]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=400[md];" \
               "[md][v2]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[out]"
    else:
        flt += "[m]anull[out]"
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', flt, '-map', '0:v', '-map', '[out]',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', f'{total:.2f}', out], check=True)
    print('done:', out, f'({total:.1f} s)')
    return out

if __name__ == '__main__':
    args = sys.argv[1:]
    if not args: print('usage: python -m ozivanky.build ORDER_DIR [--preview t1 t2 ...]'); sys.exit(1)
    if '--preview' in args:
        i = args.index('--preview'); run(args[0], [float(x) for x in args[i + 1:]] or [0, 2])
    else: run(args[0])
