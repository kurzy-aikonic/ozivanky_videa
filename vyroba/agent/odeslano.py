"""Označí objednávku jako odeslanou zákazníkovi. Použití: python agent/odeslano.py ORDER_ID"""
import os, sys, datetime
sys.path.insert(0, os.path.dirname(__file__))
import supa
supa.update(sys.argv[1], status='odeslano', sent_at=datetime.datetime.now(datetime.timezone.utc).isoformat())
print('Hotovo.')
