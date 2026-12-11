"""Ink detection on photographed paper."""
import cv2, numpy as np

def paper_bg(im):
    h, w = im.shape[:2]
    s = cv2.resize(im, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    s = cv2.medianBlur(s, 41)
    return cv2.resize(s, (w, h), interpolation=cv2.INTER_LINEAR)

def ink_alpha(im, lo=14, hi=40, bg=None):
    bg = paper_bg(im) if bg is None else bg
    d = (bg.astype(np.int16) - im.astype(np.int16)).max(axis=2)
    return (np.clip((d - lo) / (hi - lo), 0, 1) * 255).astype(np.uint8)

def colored_mask(im, bg=None):
    """Anything that is not plain paper, including faint crayon shading."""
    bg = paper_bg(im) if bg is None else bg
    A = ink_alpha(im, bg=bg)
    sat = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1].astype(np.int16)
    satbg = cv2.cvtColor(bg, cv2.COLOR_BGR2HSV)[..., 1].astype(np.int16)
    return (((A > 6) | ((sat - satbg) > 10)) * 255).astype(np.uint8)

def label_mask(im):
    """Purple/violet handwritten labels (kept in the background)."""
    h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = ((h[..., 0] > 135) & (h[..., 0] < 170) & (h[..., 1] > 40) & (h[..., 2] < 175)).astype(np.uint8) * 255
    return cv2.dilate(m, np.ones((7, 7), np.uint8))

def find_paper(im):
    """Corners TL,TR,BL,BR of the largest bright low-saturation quad, or None."""
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    m = ((hsv[..., 2] > 150) & (hsv[..., 1] < 60)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not cs: return None
    c = max(cs, key=cv2.contourArea)
    if cv2.contourArea(c) < 0.2 * im.shape[0] * im.shape[1]: return None
    hull = cv2.convexHull(c)
    for eps in np.linspace(0.01, 0.08, 15):
        ap = cv2.approxPolyDP(hull, eps * cv2.arcLength(hull, True), True)
        if len(ap) == 4: break
    else:
        x, y, w, h = cv2.boundingRect(c); ap = np.array([[x, y], [x + w, y], [x, y + h], [x + w, y + h]])
    p = ap.reshape(-1, 2).astype(np.float32)
    s = p.sum(1); d = p[:, 0] - p[:, 1]
    return [p[np.argmin(s)].tolist(), p[np.argmax(d)].tolist(), p[np.argmin(d)].tolist(), p[np.argmax(s)].tolist()]
