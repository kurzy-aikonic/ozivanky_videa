"""One drawing -> animated scene."""
import math, cv2, numpy as np
from .ink import ink_alpha, paper_bg, colored_mask, label_mask
from .scan import scan as scan_photo, find_paper
from .comp import paste, place
from .figures import figure_mask, figure_sprite, render_ad, ADPlayer

ROT = {0: None, 90: cv2.ROTATE_90_CLOCKWISE, -90: cv2.ROTATE_90_COUNTERCLOCKWISE, 270: cv2.ROTATE_90_COUNTERCLOCKWISE, 180: cv2.ROTATE_180}

def effect_matrix(kind, p, t, spr, box, pivot):
    """Return (matrix, alpha_mult) for a sprite at time t."""
    h, w = spr.shape[:2]; x0, y0 = box[0], box[1]
    ph = p.get('phase', 0.0)
    if kind == 'spin':
        px, py = pivot
        return place(px, py, x0 + px, y0 + py, -t * p.get('speed', 25), 1 + 0.05 * math.sin(t * 3 + ph)), 1
    if kind == 'drift':
        dx = p.get('dx', 16) * math.sin(2 * math.pi * t / p.get('period', 7) + ph)
        dy = p.get('dy', 5) * math.sin(2 * math.pi * t / (p.get('period', 7) * 0.7) + ph)
        return place(0, 0, x0 + dx, y0 + dy), 1
    if kind == 'pulse':
        s = 1 + p.get('amount', 0.12) * max(0, math.sin(2 * math.pi * t * p.get('rate', 1.1) + ph)) ** 3
        return place(w / 2, h / 2, x0 + w / 2, y0 + h / 2, 0, s), 1
    if kind == 'drive':
        P = p.get('period', 5.0); u = ((t + ph) % P) / P
        dx = p.get('from', -300) + (p.get('to', 150) - p.get('from', -300)) * u
        fade = max(0.0, min(1.0, u / 0.12, (1 - u) / 0.12))
        return place(0, 0, x0 + dx, y0 - 4 * abs(math.sin(t * 9 + ph))), fade
    if kind == 'bounce':
        f = p.get('rate', 0.9)
        return place(w / 2, h / 2, x0 + w / 2, y0 + h / 2 - p.get('height', 12) * abs(math.sin(math.pi * t * f + ph)),
                     p.get('angle', 6) * math.sin(2 * math.pi * t * f + ph), 1 + 0.06 * math.sin(4 * math.pi * t * f + ph)), 1
    if kind in ('waddle', 'sway'):
        f = p.get('rate', 1.2 if kind == 'waddle' else 0.75)
        walk = p.get('walk', 25 if kind == 'waddle' else 0) * math.sin(2 * math.pi * t * 0.2 + ph)
        return place(w / 2, h - 8, x0 + w / 2 + walk, y0 + h - 8 - p.get('hop', 8) * abs(math.sin(2 * math.pi * t * f + ph)),
                     p.get('angle', 7) * math.sin(2 * math.pi * t * f + ph)), 1
    if kind == 'still':
        return place(0, 0, x0, y0), 1
    raise ValueError(f'unknown effect {kind}')

class Scene:
    def __init__(self, cfg, base, work, size):
        im = cv2.imread(f"{base}/{cfg['image']}")
        if im is None: raise FileNotFoundError(cfg['image'])
        r = ROT.get(cfg.get('rotate', 0)); im = cv2.rotate(im, r) if r is not None else im
        if cfg.get('scan') and not cfg.get('corners'):
            # fotka se nejdřív „naskenuje“: srovnaná a vybělená; souřadnice v order.yaml patří ke skenu
            im, _ = scan_photo(im)
            h0, w0 = im.shape[:2]
            cfg = dict(cfg, corners=[[0, 0], [w0, 0], [0, h0], [w0, h0]])
        self.im, self.size, self.dur = im, size, cfg.get('duration', 14)
        self.corners = cfg.get('corners') or find_paper(im)
        bgp = paper_bg(im); A = ink_alpha(im, bg=bgp); A2 = ink_alpha(im, 5, 28, bg=bgp)
        colored = colored_mask(im, bgp); labels = label_mask(im)
        ink = ((A > 25) & (labels == 0)).astype(np.uint8)
        n, lab, st, cen = cv2.connectedComponentsWithStats(cv2.dilate(ink, np.ones((5, 5), np.uint8)))
        selected = set(); remove = np.zeros(A.shape, np.uint8)
        self.items = []   # (kind, params, sprite, box, pivot) or figure players
        for o in cfg.get('objects', []):
            x0, y0, x1, y1 = o['box']
            ids = [i for i in range(1, n) if x0 <= cen[i][0] < x1 and y0 <= cen[i][1] < y1 and st[i, 4] > 40]
            if not ids: print(f"  ! nothing found in object box {o['box']}"); continue
            selected.update(ids)
            m = cv2.dilate(np.isin(lab, ids).astype(np.uint8) * 255, np.ones((9, 9), np.uint8))
            remove |= cv2.dilate(m, np.ones((9, 9), np.uint8)) & colored
            ys, xs = np.nonzero(m); bx = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
            a = cv2.min(A2[bx[1]:bx[3], bx[0]:bx[2]], m[bx[1]:bx[3], bx[0]:bx[2]]); a[labels[bx[1]:bx[3], bx[0]:bx[2]] > 0] = 0
            spr = np.dstack([im[bx[1]:bx[3], bx[0]:bx[2]], a])
            hs = cv2.cvtColor(spr[..., :3], cv2.COLOR_BGR2HSV)
            core = cv2.erode(((hs[..., 1] > 110) & (a > 200)).astype(np.uint8), np.ones((9, 9), np.uint8))
            M = cv2.moments(core)
            pivot = (M['m10'] / M['m00'], M['m01'] / M['m00']) if M['m00'] > 0 else ((bx[2] - bx[0]) / 2, (bx[3] - bx[1]) / 2)
            if 'pivot' in o: pivot = (o['pivot'][0] - bx[0], o['pivot'][1] - bx[1])
            self.items.append(('obj', o.get('effect', 'still'), o, spr, bx, pivot))
        for f in cfg.get('figures', []):
            box = f['box']; x0, y0, x1, y1 = box
            fm = figure_mask(im, A, box, f.get('fill', []), f.get('ellipse', []))
            full = np.zeros(A.shape, np.uint8); full[y0:y1, x0:x1] = fm
            remove |= cv2.dilate(full, np.ones((15, 15), np.uint8)) & colored
            # also remove any ink components whose centre is inside the box
            ids = [i for i in range(1, n) if x0 <= cen[i][0] < x1 and y0 <= cen[i][1] < y1]
            selected.update(ids)
            remove |= cv2.dilate(np.isin(lab, ids).astype(np.uint8) * 255, np.ones((15, 15), np.uint8)) & colored
            if f.get('motion', 'sway') in ('sway', 'waddle', 'bounce'):
                spr = figure_sprite(im, box, fm)
                self.items.append(('obj', f.get('motion', 'sway'), f, spr, box, None))
            else:
                frames = render_ad(work, f"{cfg.get('name','scene')}_{f['name']}", im, box, fm, f['joints'], f['motion'])
                a = ink_alpha(im)[y0:y1, x0:x1].copy(); a[fm == 0] = 0
                self.items.append(('ad', ADPlayer(frames, box, a), f.get('offset', 0.0)))
        other = ((~np.isin(lab, list(selected | {0}))) & (lab > 0)).astype(np.uint8)
        remove[labels > 0] = 0
        remove = cv2.dilate(remove, np.ones((5, 5), np.uint8))
        remove[cv2.dilate(other, np.ones((3, 3), np.uint8)) > 0] = 0
        remove[cv2.erode(labels, np.ones((5, 5), np.uint8)) > 0] = 0
        for (x0, y0, x1, y1) in cfg.get('erase', []):
            remove[y0:y1, x0:x1] |= colored[y0:y1, x0:x1]
        self.bg = cv2.inpaint(im, remove, 7, cv2.INPAINT_TELEA)
        W, H = size
        # papír se vejde do snímku se zachovaným poměrem stran (na výšku i na šířku), okolo klidné pozadí
        c = np.float32(self.corners)
        pw = (np.linalg.norm(c[1] - c[0]) + np.linalg.norm(c[3] - c[2])) / 2
        ph = (np.linalg.norm(c[2] - c[0]) + np.linalg.norm(c[3] - c[1])) / 2
        margin = 0.06
        sc = min(W * (1 - 2 * margin) / pw, H * (1 - 2 * margin) / ph)
        if cfg.get('fill', False) or abs((pw / ph) - (W / H)) < 0.08:
            sc, dw, dh = None, W, H
        else:
            dw, dh = pw * sc, ph * sc
        x0, y0 = (W - dw) / 2, (H - dh) / 2
        self.H = cv2.getPerspectiveTransform(c, np.float32([[x0, y0], [x0 + dw, y0], [x0, y0 + dh], [x0 + dw, y0 + dh]]))
        self.canvas = np.full((H, W, 3), (223, 232, 237), np.uint8)   # teplá šedobéžová (BGR)
        if sc is not None:
            sh = np.zeros((H, W), np.uint8)
            cv2.rectangle(sh, (int(x0 + 6), int(y0 + 10)), (int(x0 + dw + 6), int(y0 + dh + 10)), 255, -1)
            sh = cv2.GaussianBlur(sh, (0, 0), 14).astype(np.float32) / 255 * 0.22
            self.canvas = (self.canvas * (1 - sh[..., None])).astype(np.uint8)
        self.paper_mask = cv2.warpPerspective(np.full(im.shape[:2], 255, np.uint8), self.H, size, flags=cv2.INTER_LINEAR)

    def frame(self, t):
        c = self.bg.copy()
        for it in self.items:
            if it[0] == 'obj':
                _, kind, p, spr, box, pivot = it
                M, fade = effect_matrix(kind, p, t, spr, box, pivot)
                if fade < 1:
                    spr = spr.copy(); spr[..., 3] = (spr[..., 3] * fade).astype(np.uint8)
                if fade > 0: paste(c, spr, M)
            else:
                _, pl, off = it
                paste(c, pl.frame(t + off), pl.matrix())
        out = cv2.warpPerspective(c, self.H, self.size, flags=cv2.INTER_AREA)
        a = self.paper_mask[..., None].astype(np.float32) / 255
        return (out * a + self.canvas * (1 - a)).astype(np.uint8)
