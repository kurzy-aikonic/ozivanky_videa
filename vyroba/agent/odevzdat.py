"""Nahraje hotové video a pošle objednávku ke schválení. Vypíše odkaz na video (platný 30 dní).
Použití: python agent/odevzdat.py ORDER_ID cesta/k/videu.mp4"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import supa

oid, video = sys.argv[1], sys.argv[2]
path = f'{oid}/pohadka.mp4'
supa.upload('videa', path, open(video, 'rb').read(), 'video/mp4')
supa.update(oid, status='ke_schvaleni', video_path=path)
print('Ke schválení:', supa.signed_url('videa', path, 30 * 24 * 3600))
