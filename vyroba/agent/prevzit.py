"""Převezme zaplacené objednávky: stáhne kresby do orders/<id>/ a nastaví stav 've_vyrobe'.
Použití: python agent/prevzit.py [--jen-vypis]"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import supa

ROOT = os.environ.get('ORDERS_DIR', os.path.join(os.path.dirname(__file__), '..', 'orders'))
paid = supa.orders('zaplaceno')
if not paid: print('Žádné zaplacené objednávky.'); sys.exit(0)
for o in paid:
    print(f"{o['id']}  {o['customer_name']}  {o['drawings_count']} kreseb  hlas: {o['voice']}  zaplaceno: {o['paid_at']}")
    if '--jen-vypis' in sys.argv: continue
    d = os.path.join(ROOT, o['id']); os.makedirs(d, exist_ok=True)
    for i, p in enumerate(o['drawing_paths'], 1):
        open(os.path.join(d, f'kresba{i}.jpg'), 'wb').write(supa.download('kresby', p))
    json.dump({k: o[k] for k in ('id', 'customer_name', 'customer_email', 'voice', 'drawings_count', 'characters',
                                 'story_brief', 'story_parts', 'consent_showcase')},
              open(os.path.join(d, 'objednavka.json'), 'w'), ensure_ascii=False, indent=1)
    supa.update(o['id'], status='ve_vyrobe')
    print('  → staženo do', d)
