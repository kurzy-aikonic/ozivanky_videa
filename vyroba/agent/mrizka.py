"""Pomůcka pro agenta: uloží zmenšenou kresbu s mřížkou a souřadnicemi v pixelech originálu.
Použití: python agent/mrizka.py kresba.jpg [rotate] -> kresba_mrizka.jpg"""
import sys, cv2
p = sys.argv[1]; rot = int(sys.argv[2]) if len(sys.argv) > 2 else 0
im = cv2.imread(p)
r = {90: cv2.ROTATE_90_CLOCKWISE, -90: cv2.ROTATE_90_COUNTERCLOCKWISE, 180: cv2.ROTATE_180}.get(rot)
if r is not None: im = cv2.rotate(im, r)
k = 1000 / max(im.shape[:2]); v = cv2.resize(im, None, fx=k, fy=k)
step = 50
for x in range(0, v.shape[1], step):
    cv2.line(v, (x, 0), (x, v.shape[0]), (190, 190, 190), 1); cv2.putText(v, str(int(x / k)), (x + 2, 12), 0, 0.33, (0, 0, 0), 1)
for y in range(0, v.shape[0], step):
    cv2.line(v, (0, y), (v.shape[1], y), (190, 190, 190), 1); cv2.putText(v, str(int(y / k)), (2, y + 12), 0, 0.33, (0, 0, 0), 1)
out = p.rsplit('.', 1)[0] + '_mrizka.jpg'; cv2.imwrite(out, v); print(out, 'originál', im.shape[1], 'x', im.shape[0])
