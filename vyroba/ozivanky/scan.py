"""„Skener“: najde papír na fotce, srovná perspektivu, ořízne a vybělí pozadí.
Použití: python -m ozivanky.scan foto.jpg [vystup.jpg]"""
import sys, math, cv2, numpy as np

A4 = math.sqrt(2)

def _order(p):
    p = np.asarray(p, np.float32).reshape(-1, 2)
    s = p.sum(1); d = p[:, 0] - p[:, 1]
    return np.float32([p[np.argmin(s)], p[np.argmax(d)], p[np.argmin(d)], p[np.argmax(s)]])  # TL, TR, BL, BR

def _paper_mask(sm):
    lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB)
    L = cv2.GaussianBlur(lab[..., 0], (7, 7), 0)
    thr, _ = cv2.threshold(L, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    a = lab[..., 1].astype(np.int16) - 128; b = lab[..., 2].astype(np.int16) - 128
    chroma = cv2.GaussianBlur(np.sqrt(a * a + b * b).astype(np.float32), (7, 7), 0)
    # papír je světlý a bez barvy; barevné věci kolem (žlutá tabulka, nástěnka) ven,
    # barevná kresba uvnitř papíru se pak vyplní jako díra
    col = (chroma >= np.median(chroma[L >= thr]) + 14).astype(np.uint8)
    col = cv2.morphologyEx(col, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, cl = cv2.connectedComponents(col)
    edge_ids = set(np.unique(np.concatenate([cl[0], cl[-1], cl[:, 0], cl[:, -1]]))) - {0}
    outside = np.isin(cl, list(edge_ids)) if edge_ids else np.zeros_like(col, bool)
    m = ((L >= thr) & ~outside).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if n < 2: return None
    big = 1 + int(np.argmax(st[1:, 4]))
    if st[big, 4] < 0.12 * m.size: return None
    m = np.where(lab == big, 255, 0).astype(np.uint8)
    # díry po kresbě vyplnit
    pad = cv2.copyMakeBorder(m, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
    ff = pad.copy(); cv2.floodFill(ff, np.zeros((ff.shape[0] + 2, ff.shape[1] + 2), np.uint8), (0, 0), 255)
    return (m | cv2.bitwise_not(ff[1:-1, 1:-1]))

def _fill(q, shape):
    z = np.zeros(shape, np.uint8); cv2.fillPoly(z, [np.int32(q)], 255); return z

def _intersect(l1, l2):
    (r1, t1), (r2, t2) = l1, l2
    A = np.array([[np.cos(t1), np.sin(t1)], [np.cos(t2), np.sin(t2)]])
    if abs(np.linalg.det(A)) < 1e-6: return None
    return np.linalg.solve(A, [r1, r2])

def _line_quads(mask):
    """Čtyřúhelníky z přímek na hranici papíru (dvě skupiny přímek podle směru)."""
    pad = cv2.copyMakeBorder(mask, 2, 2, 2, 2, cv2.BORDER_CONSTANT, value=0)   # okraj fotky jako hrana papíru
    edge = cv2.Canny(pad, 50, 150)[2:-2, 2:-2]
    edge[0, :] = mask[0, :]; edge[-1, :] = mask[-1, :]; edge[:, 0] = mask[:, 0]; edge[:, -1] = mask[:, -1]
    lines = cv2.HoughLines(edge, 1, np.pi / 180, 60)
    if lines is None: return []
    uniq = []
    for r, t in lines[:80, 0]:
        if r < 0: r, t = -r, t - np.pi
        if all(abs(r - r2) > 15 or abs(((t - t2 + np.pi / 2) % np.pi) - np.pi / 2) > 0.08 for r2, t2 in uniq):
            uniq.append((float(r), float(t)))
    if len(uniq) < 4: return []
    ang = np.array([t % np.pi for _, t in uniq])
    d = np.abs(((ang - ang[0] + np.pi / 2) % np.pi) - np.pi / 2)
    g1 = [uniq[i] for i in range(len(uniq)) if d[i] < np.pi / 4][:8]
    g2 = [uniq[i] for i in range(len(uniq)) if d[i] >= np.pi / 4][:8]
    quads = []
    for i in range(len(g1)):
        for j in range(i + 1, len(g1)):
            for k in range(len(g2)):
                for l in range(k + 1, len(g2)):
                    pts = [_intersect(a, b) for a in (g1[i], g1[j]) for b in (g2[k], g2[l])]
                    if any(p is None for p in pts): continue
                    quads.append(np.array(pts, np.float32))
    return quads

def find_paper(im):
    """Rohy papíru (TL, TR, BL, BR) v pixelech originálu, nebo None.
    Hledá co největší čtyřúhelník, který leží celý na papíře (nesahá na stůl)."""
    h, w = im.shape[:2]; k = 800 / max(h, w)
    sm = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    m = _paper_mask(sm)
    if m is None: return None
    H, W = m.shape
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)
    cands = [cv2.boxPoints(cv2.minAreaRect(c))]
    for src in (cv2.convexHull(c), c):
        for eps in np.linspace(0.005, 0.12, 40):
            ap = cv2.approxPolyDP(src, eps * cv2.arcLength(src, True), True)
            if len(ap) == 4 and cv2.isContourConvex(ap): cands.append(ap.reshape(4, 2).astype(np.float32))
    cands += _line_quads(m)
    marea = np.count_nonzero(m)
    best, best_score = None, -1
    for q in cands:
        q = _order(q)
        if not cv2.isContourConvex(np.int32(q[[0, 1, 3, 2]]).reshape(-1, 1, 2)): continue
        if (q[:, 0] < -0.15 * W).any() or (q[:, 0] > 1.15 * W).any() or (q[:, 1] < -0.15 * H).any() or (q[:, 1] > 1.15 * H).any(): continue
        z = _fill(q[[0, 1, 3, 2]], m.shape)
        area = np.count_nonzero(z)
        if area < 0.25 * marea: continue
        inter = np.count_nonzero(z & m)
        inside = inter / max(area, 1)          # kolik čtyřúhelníku je papír
        cover = inter / max(marea, 1)          # kolik papíru pokryje
        score = cover * inside ** 6
        if score > best_score: best, best_score = q, score
    if best is None: return None
    return (best / k).tolist()

def warp(im, corners):
    tl, tr, bl, br = [np.float32(p) for p in corners]
    wd = (np.linalg.norm(tr - tl) + np.linalg.norm(br - bl)) / 2
    ht = (np.linalg.norm(bl - tl) + np.linalg.norm(br - tr)) / 2
    r = max(wd, ht) / min(wd, ht)
    if abs(r - A4) / A4 < 0.12:          # téměř A4 → přesný poměr A4
        if wd >= ht: ht = wd / A4
        else: wd = ht / A4
    W, H = int(round(wd)), int(round(ht))
    M = cv2.getPerspectiveTransform(np.float32([tl, tr, bl, br]), np.float32([[0, 0], [W, 0], [0, H], [W, H]]))
    return cv2.warpPerspective(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

def whiten(im):
    """Vybělí papír a srovná osvětlení i barevný nádech světla. Barvy kresby zachová.
    Pozadí se odhaduje hladkou plochou (polynom 3. stupně) jen z pixelů, které mají barvu papíru."""
    h, w = im.shape[:2]
    k = 400 / max(h, w)
    sm = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
    bright = L >= np.percentile(L, 40)
    a0, b0 = np.median(A[bright]), np.median(B[bright])           # barva papíru
    local = cv2.dilate(L, np.ones((15, 15), np.uint8))
    paper = (np.abs(A - a0) < 7) & (np.abs(B - b0) < 9) & (L > local * 0.8)
    paper = cv2.erode(paper.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    ys, xs = np.nonzero(paper)
    if len(ys) < 500:
        return im
    sel = np.random.default_rng(0).choice(len(ys), min(len(ys), 20000), replace=False)
    ys, xs = ys[sel], xs[sel]
    hh, ww = sm.shape[:2]
    def basis(y, x):
        y = y / hh - .5; x = x / ww - .5
        return np.stack([np.ones_like(x), x, y, x*x, x*y, y*y, x**3, x*x*y, x*y*y, y**3], -1)
    Xs = basis(ys.astype(np.float32), xs.astype(np.float32))
    gy, gx = np.mgrid[0:hh, 0:ww].astype(np.float32)
    G = basis(gy.ravel(), gx.ravel())
    bg = np.empty_like(sm, dtype=np.float32)
    for c in range(3):
        vals = sm[..., c][ys, xs].astype(np.float32)
        coef, *_ = np.linalg.lstsq(Xs, vals, rcond=None)
        bg[..., c] = (G @ coef).reshape(hh, ww)
    bg = cv2.resize(bg, (w, h), interpolation=cv2.INTER_CUBIC)
    out = im.astype(np.float32) / np.maximum(bg, 25) * 250.0
    return np.clip(out, 0, 255).astype(np.uint8)

def trim(im, px=None):
    """Ubere pár pixelů z okrajů (zbytky stolu na hraně papíru)."""
    h, w = im.shape[:2]; px = px or max(4, int(min(h, w) * 0.012))
    return im[px:h - px, px:w - px]

def clean_edges(im, band=0.08):
    """Tmavé nebo barevné zbytky stolu, podložky či připínáčku, které se dotýkají okraje, přebarví na bílou."""
    h, w = im.shape[:2]; b = max(6, int(min(h, w) * band))
    lab3 = cv2.cvtColor(im, cv2.COLOR_BGR2LAB)
    L = lab3[..., 0]
    a = lab3[..., 1].astype(np.int16) - 128; bb = lab3[..., 2].astype(np.int16) - 128
    # tmavé nebo výrazně barevné (připínáček, lepicí páska) u okraje
    dark = ((L < 170) | (a * a + bb * bb > 900)).astype(np.uint8)
    dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    inner = np.zeros_like(dark); inner[b:h - b, b:w - b] = 1
    n, lab, st, _ = cv2.connectedComponentsWithStats(dark)
    out = im.copy()
    for i in range(1, n):
        x, y, ww, hh, area = st[i]
        touches = x == 0 or y == 0 or x + ww >= w or y + hh >= h
        comp = lab == i
        if touches and not (comp & (inner == 1)).any():
            out[cv2.dilate(comp.astype(np.uint8), np.ones((15, 15), np.uint8)) > 0] = 255
    return out

def scan(im, corners=None):
    """Vrátí (oskenovaný papír, rohy). Bez nalezeného papíru jen vybělí celou fotku."""
    corners = corners or find_paper(im)
    if corners is None: return whiten(im), None
    return clean_edges(whiten(trim(warp(im, corners)))), corners

if __name__ == '__main__':
    src = sys.argv[1]; dst = sys.argv[2] if len(sys.argv) > 2 else src.rsplit('.', 1)[0] + '_sken.jpg'
    out, c = scan(cv2.imread(src))
    cv2.imwrite(dst, out, [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(dst, out.shape[1], 'x', out.shape[0], 'rohy:', None if c is None else [[round(x) for x in p] for p in c])
