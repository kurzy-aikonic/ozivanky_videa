"""Figure extraction (mask + texture) and AnimatedDrawings rendering."""
import os, glob, subprocess, sys, json, cv2, numpy as np, yaml
from .ink import ink_alpha

JOINTS = ['root','hip','torso','neck','right_shoulder','right_elbow','right_hand','left_shoulder','left_elbow',
          'left_hand','right_hip','right_knee','right_foot','left_hip','left_knee','left_foot']
PARENT = {'root':None,'hip':'root','torso':'hip','neck':'torso','right_shoulder':'torso','right_elbow':'right_shoulder',
          'right_hand':'right_elbow','left_shoulder':'torso','left_elbow':'left_shoulder','left_hand':'left_elbow',
          'right_hip':'root','right_knee':'right_hip','right_foot':'right_knee','left_hip':'root','left_knee':'left_hip',
          'left_foot':'left_knee'}
RETARGET = {'jumping_jacks':'cmu1_pfp','jesse_dance':'mixamo_fff','wave_hello':'fair1_ppf','dab':'fair1_ppf',
            'jumping':'fair1_ppf','zombie':'fair1_ppf'}
AD_ROOT = os.environ.get('AD_ROOT', '/home/claude/kurzy-aikonic/animateddrawings')
AD_PY = os.environ.get('AD_PY', '/home/claude/ad310/bin/python')

def figure_mask(im, A, box, fills=(), ellipses=()):
    x0, y0, x1, y1 = box
    raw = ((A[y0:y1, x0:x1] > 0) * 255).astype(np.uint8)
    raw = cv2.morphologyEx(raw, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(raw)
    keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 150]).astype(np.uint8) * 255
    m = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))
    h, w = m.shape
    pad = cv2.copyMakeBorder(m, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
    cv2.floodFill(pad, np.zeros((h + 4, w + 4), np.uint8), (0, 0), 255)
    m = m | cv2.bitwise_not(pad[1:-1, 1:-1])
    for poly in fills:
        cv2.fillPoly(m, [np.array([[px - x0, py - y0] for px, py in poly], np.int32)], 255)
    for (cx, cy, ax, ay) in ellipses:
        cv2.ellipse(m, (int(cx - x0), int(cy - y0)), (int(ax), int(ay)), 0, 0, 360, 255, -1)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n > 1:
        m = np.where(lab == 1 + np.argmax(st[1:, 4]), 255, 0).astype(np.uint8)
    return m

def figure_sprite(im, box, mask, lo=5, hi=28):
    x0, y0, x1, y1 = box
    a = ink_alpha(im, lo, hi)[y0:y1, x0:x1].copy(); a[mask == 0] = 0
    return np.dstack([im[y0:y1, x0:x1], a])

def render_ad(work, name, im, box, mask, joints, motion):
    """Write char config and render RGBA frames with AnimatedDrawings (headless)."""
    d = os.path.join(work, f'char_{name}'); os.makedirs(d, exist_ok=True)
    x0, y0, x1, y1 = box
    a = ink_alpha(im)[y0:y1, x0:x1].copy(); a[mask == 0] = 0
    tex = np.dstack([im[y0:y1, x0:x1], a])
    # AnimatedDrawings si neporadí s velkou postavou (rozpadne se), proto ji zmenšíme; ADPlayer ji pak zvětší zpět
    k = min(1.0, 600 / max(mask.shape))
    if k < 1:
        tex = cv2.resize(tex, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        mask = cv2.resize(mask, (tex.shape[1], tex.shape[0]), interpolation=cv2.INTER_NEAREST)
    # okraj kolem postavy: když se maska dotkne kraje, AnimatedDrawings z ní vykreslí jen půlku
    P = 24
    tex = cv2.copyMakeBorder(tex, P, P, P, P, cv2.BORDER_CONSTANT, value=0)
    mask = cv2.copyMakeBorder(mask, P, P, P, P, cv2.BORDER_CONSTANT, value=0)
    cv2.imwrite(f'{d}/texture.png', tex)
    cv2.imwrite(f'{d}/mask.png', mask)
    h, w = mask.shape
    sk = [{'name': j, 'loc': [int((joints[j][0] - x0) * k) + P, int((joints[j][1] - y0) * k) + P], 'parent': PARENT[j]} for j in JOINTS]
    yaml.safe_dump({'width': w, 'height': h, 'skeleton': sk}, open(f'{d}/char_cfg.yaml', 'w'))
    out = os.path.join(work, f'frames_{name}')
    if os.path.exists(f'{out}/dt.txt') and open(f'{out}/key.txt').read() == json.dumps([box, joints, motion, k, P]):
        return out
    os.makedirs(out, exist_ok=True)
    for f in glob.glob(f'{out}/*.png'): os.remove(f)
    cfg = {'scene': {'ANIMATED_CHARACTERS': [{'character_cfg': f'{d}/char_cfg.yaml',
            'motion_cfg': f'{AD_ROOT}/examples/config/motion/{motion}.yaml',
            'retarget_cfg': f'{AD_ROOT}/examples/config/retarget/{RETARGET[motion]}.yaml'}]},
           'view': {'USE_MESA': True, 'WINDOW_DIMENSIONS': [700, 700]},
           'controller': {'MODE': 'video_render', 'OUTPUT_VIDEO_PATH': f'{out}/x.gif'}}
    p = os.path.join(work, f'mvc_{name}.yaml'); yaml.safe_dump(cfg, open(p, 'w'))
    env = dict(os.environ, PYOPENGL_PLATFORM='osmesa')
    subprocess.run([AD_PY, os.path.join(os.path.dirname(__file__), 'ad_render.py'), p, out], check=True, env=env,
                   cwd=AD_ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    open(f'{out}/key.txt', 'w').write(json.dumps([box, joints, motion, k, P]))
    return out

class ADPlayer:
    """Plays rendered frames, placed so the first frame matches the drawing's position and size."""
    def __init__(self, frames_dir, box, texture_alpha):
        self.fs = sorted(glob.glob(f'{frames_dir}/*.png'))
        self.dt = float(open(f'{frames_dir}/dt.txt').read())
        f0 = cv2.imread(self.fs[0], -1)[..., 3]
        ys2, xs2 = np.nonzero(f0 > 10)
        ys3, xs3 = np.nonzero(texture_alpha > 10)
        self.s = (ys3.max() - ys3.min()) / max(1, ys2.max() - ys2.min())
        self.src = ((xs2.min() + xs2.max()) / 2, ys2.max())
        self.dst = (box[0] + (xs3.min() + xs3.max()) / 2, box[1] + ys3.max())
        self.cache = {}
    def frame(self, t):
        i = int(t / self.dt) % len(self.fs)
        if i not in self.cache: self.cache[i] = cv2.imread(self.fs[i], -1)
        return self.cache[i]
    def matrix(self):
        s = self.s
        return np.float32([[s, 0, self.dst[0] - s * self.src[0]], [0, s, self.dst[1] - s * self.src[1]]])
