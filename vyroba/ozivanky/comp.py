"""Compositing helpers."""
import cv2, numpy as np, math

def paste(canvas, spr, M):
    h, w = canvas.shape[:2]; sh, sw = spr.shape[:2]
    pts = np.array([[0, 0, 1], [sw, 0, 1], [0, sh, 1], [sw, sh, 1]], np.float32) @ np.asarray(M, np.float32).T
    bx0 = max(int(pts[:, 0].min()) - 2, 0); by0 = max(int(pts[:, 1].min()) - 2, 0)
    bx1 = min(int(pts[:, 0].max()) + 3, w); by1 = min(int(pts[:, 1].max()) + 3, h)
    if bx1 <= bx0 or by1 <= by0: return
    M2 = np.array(M, np.float32).copy(); M2[0, 2] -= bx0; M2[1, 2] -= by0
    s = cv2.warpAffine(spr, M2, (bx1 - bx0, by1 - by0), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    a = s[..., 3:4].astype(np.float32) / 255.
    roi = canvas[by0:by1, bx0:bx1]
    roi[:] = (s[..., :3] * a + roi * (1 - a)).astype(np.uint8)

def place(px, py, ox, oy, ang=0.0, sc=1.0, sx=None, sy=None):
    """Affine: sprite pivot (px,py) -> canvas (ox,oy), rotated ang deg, scaled."""
    sx = sc if sx is None else sx; sy = sc if sy is None else sy
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    A = np.array([[c * sx, s * sy], [-s * sx, c * sy]], np.float32)
    t = np.array([ox, oy], np.float32) - A @ np.array([px, py], np.float32)
    return np.hstack([A, t[:, None]])
