"""Kontrola AI videa: drží se kresba originálu?
Porovná každý snímek s naskenovanou kresbou (první snímek videa) a najde chvíli, kdy AI začne kreslit po svém.
Použití: python -m ozivanky.aiqc kresba_sken.jpg video.mp4  -> vypíše skóre po čase a doporučený konec klipu."""
import sys, json, cv2, numpy as np

def ink(im):
    """Maska kresby: vše, co není papír (tmavé nebo barevné)."""
    lab = cv2.cvtColor(cv2.GaussianBlur(im, (5, 5), 0), cv2.COLOR_BGR2LAB).astype(np.int16)
    L, a, b = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    paper_L = np.percentile(L, 80)
    m = ((L < paper_L - 45) | (np.sqrt(a * a + b * b) > 22)).astype(np.uint8)
    return cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))

def score(ref_mask, frame_mask, tol):
    """Kolik kresby zůstalo (keep) a kolik nového přibylo (extra), s tolerancí na pohyb."""
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (tol, tol))
    fr_d, ref_d = cv2.dilate(frame_mask, k), cv2.dilate(ref_mask, k)
    keep = (ref_mask & fr_d).sum() / max(ref_mask.sum(), 1)
    extra = (frame_mask & (1 - ref_d)).sum() / max(ref_mask.sum(), 1)
    return float(keep), float(extra)

def check(ref_path, video, step=0.25, min_keep=0.80, max_extra=0.25):
    cap = cv2.VideoCapture(video); fps = cap.get(cv2.CAP_PROP_FPS) or 24
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    ref = cv2.resize(cv2.imread(ref_path), (W, H), interpolation=cv2.INTER_AREA)
    rm = ink(ref); tol = max(9, int(min(W, H) * 0.05)) | 1
    rows, good_until, moves = [], None, []
    prev = None
    every = max(1, int(round(step * fps)))
    for i in range(0, n, every):
        cap.set(cv2.CAP_PROP_POS_FRAMES, i); ok, f = cap.read()
        if not ok: break
        g = cv2.cvtColor(cv2.resize(f, (W // 4, H // 4)), cv2.COLOR_BGR2GRAY).astype(np.float32)
        if prev is not None: moves.append(float(np.abs(g - prev).mean()))
        prev = g
        keep, extra = score(rm, ink(f), tol); t = i / fps
        ok_ = keep >= min_keep and extra <= max_extra
        rows.append({'t': round(t, 2), 'keep': round(keep, 3), 'extra': round(extra, 3), 'ok': ok_})
        if not ok_ and good_until is None: good_until = max(0.0, t - step)
    dur = n / fps
    # pohyb: průměrná změna mezi vzorky (0–255); pod 0,4 se kresba skoro nehýbe
    motion = round(float(np.mean(moves)) if moves else 0.0, 2)
    return {'duration': round(dur, 2), 'usable_until': round(good_until if good_until is not None else dur, 2),
            'motion': motion, 'moves_enough': motion >= 0.4, 'frames': rows}

if __name__ == '__main__':
    r = check(sys.argv[1], sys.argv[2])
    for row in r['frames']: print(f"{row['t']:5.2f}s  zůstalo {row['keep']:.2f}  přibylo {row['extra']:.2f}  {'ok' if row['ok'] else 'MIMO'}")
    print(json.dumps({k: r[k] for k in ('duration', 'usable_until', 'motion', 'moves_enough')}))
