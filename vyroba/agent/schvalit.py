"""Po schválení: nastaví stav a vypíše text e-mailu pro zákazníka s odkazem ke stažení (30 dní).
Použití: python agent/schvalit.py ORDER_ID"""
import os, sys, datetime
sys.path.insert(0, os.path.dirname(__file__))
import supa

oid = sys.argv[1]
o = supa.order(oid)
if not o or not o.get('video_path'): raise SystemExit('Objednávka nemá video.')
url = supa.signed_url('videa', o['video_path'], 30 * 24 * 3600)
now = datetime.datetime.now(datetime.timezone.utc).isoformat()
supa.update(oid, status='schvaleno', approved_at=now)
print(f"Komu: {o['customer_email']}\nPředmět: Vaše pohádka z kreseb je hotová\n")
print(f"""Dobrý den,

pohádka z vašich kreseb je hotová. Video si stáhnete tady:
{url}

Odkaz platí 30 dní, video si proto prosím uložte. Kdyby vám v něm něco vadilo, odpovězte na tento e-mail a jednu opravu uděláme zdarma.

Ožívánky""")
