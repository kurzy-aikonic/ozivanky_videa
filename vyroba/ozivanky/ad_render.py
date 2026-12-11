"""Run inside the AnimatedDrawings env: render a MVC config to RGBA PNG frames."""
import sys, os, cv2
cfg, out = sys.argv[1], sys.argv[2]
sys.path.insert(0, os.getcwd())
from animated_drawings.controller import video_render_controller as v
class PNGWriter(v.VideoWriter):
    def __init__(self, c): self.i = 0; self.dt = c.delta_t
    def process_frame(self, frame): cv2.imwrite(f'{out}/{self.i:05d}.png', frame); self.i += 1
    def cleanup(self): open(f'{out}/dt.txt', 'w').write(str(self.dt))
v.VideoWriter.create_video_writer = staticmethod(lambda c: PNGWriter(c))
from animated_drawings import render
render.start(cfg)
