"""Minimální klient Supabase REST + Storage (bez závislostí). Potřebuje SUPABASE_URL a SUPABASE_SERVICE_ROLE_KEY."""
import os, json, urllib.request, urllib.parse

URL = os.environ.get('SUPABASE_URL', '').rstrip('/')
KEY = os.environ.get('SUPABASE_SERVICE_ROLE_KEY', '')

def _req(method, path, body=None, headers=None, raw=False):
    if not URL or not KEY: raise SystemExit('Chybí SUPABASE_URL nebo SUPABASE_SERVICE_ROLE_KEY')
    h = {'apikey': KEY, 'Authorization': f'Bearer {KEY}'}
    h.update(headers or {})
    data = body if isinstance(body, (bytes, type(None))) else json.dumps(body).encode()
    if data is not None and 'Content-Type' not in h: h['Content-Type'] = 'application/json'
    r = urllib.request.urlopen(urllib.request.Request(URL + path, data=data, method=method, headers=h), timeout=120)
    b = r.read()
    return b if raw else (json.loads(b) if b else None)

def orders(status):
    q = urllib.parse.urlencode({'status': f'eq.{status}', 'order': 'paid_at.asc', 'select': '*'})
    return _req('GET', f'/rest/v1/orders?{q}')

def order(oid):
    r = _req('GET', f'/rest/v1/orders?id=eq.{oid}&select=*'); return r[0] if r else None

def update(oid, **fields):
    return _req('PATCH', f'/rest/v1/orders?id=eq.{oid}', fields, {'Prefer': 'return=representation'})

def download(bucket, path):
    return _req('GET', f'/storage/v1/object/{bucket}/{urllib.parse.quote(path)}', raw=True)

def upload(bucket, path, data, content_type):
    return _req('POST', f'/storage/v1/object/{bucket}/{urllib.parse.quote(path)}', data,
                {'Content-Type': content_type, 'x-upsert': 'true'})

def signed_url(bucket, path, seconds):
    r = _req('POST', f'/storage/v1/object/sign/{bucket}/{urllib.parse.quote(path)}', {'expiresIn': seconds})
    return URL + '/storage/v1' + r['signedURL']
