"""Po schválení: nastaví stav „schváleno“ a pošle zákazníkovi přes Lettermint e-mail, že video najde ve svém účtu
(jen odkaz na web, soubor ani odkaz na úložiště se neposílá). Po odeslání nastaví „odesláno“.
Bez LETTERMINT_PROJECT_TOKEN jen vypíše text e-mailu k ručnímu odeslání.
Použití: python agent/schvalit.py ORDER_ID"""
import os, sys, json, datetime, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
import supa

SITE = os.environ.get('SITE_URL', 'https://www.ozivanky.cz').rstrip('/')
TOKEN = os.environ.get('LETTERMINT_PROJECT_TOKEN', '')
FROM = os.environ.get('MAIL_FROM', 'Ožívánky <ahoj@ozivanky.cz>')
REPLY_TO = os.environ.get('MAIL_REPLY_TO', 'kurzy@aikonic.cz')

oid = sys.argv[1]
o = supa.order(oid)
if not o or not o.get('video_path'): raise SystemExit('Objednávka nemá video.')
now = lambda: datetime.datetime.now(datetime.timezone.utc).isoformat()
supa.update(oid, status='schvaleno', approved_at=now())

name = o.get('customer_name') or ''
subject = 'Vaše pohádka z kreseb je hotová'
text = f"""Dobrý den{', ' + name if name else ''},

video je hotové a čeká na vás ke stažení v účtu na Ožívánkách:
{SITE}/moje

Přihlásíte se odkazem, který vám po zadání e-mailu přijde. Video si prosím stáhněte a uložte, v účtu je k dispozici 30 dní. Kdyby vám v něm něco vadilo, odpovězte na tento e-mail a jednu opravu uděláme zdarma.

Ožívánky"""

if not TOKEN:
    print(f"LETTERMINT_PROJECT_TOKEN chybí, pošli ručně.\nKomu: {o['customer_email']}\nPředmět: {subject}\n\n{text}")
    raise SystemExit(0)

body = json.dumps({'from': FROM, 'to': [o['customer_email']], 'reply_to': [REPLY_TO], 'subject': subject,
                   'text': text, 'tag': 'video-hotove'}).encode()
req = urllib.request.Request('https://api.lettermint.co/v1/send', data=body, method='POST', headers={
    'Content-Type': 'application/json', 'Accept': 'application/json', 'x-lettermint-token': TOKEN,
    'Idempotency-Key': f'ready-{oid}-{o.get("video_path")}'})
r = urllib.request.urlopen(req, timeout=30)
print('E-mail odeslán:', json.loads(r.read() or b'{}').get('message_id'))
supa.update(oid, status='odeslano', sent_at=now())
print('Hotovo, stav odesláno.')
