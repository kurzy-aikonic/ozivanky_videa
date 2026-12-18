import { safeNext } from '@/lib/accounts';

export const metadata = { title: 'Přihlášení', robots: { index: false } };

// Odkaz z e-mailu vede sem a přihlásí až tlačítko. Kontroly odkazů v e-mailových schránkách tak odkaz nespotřebují.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const token = typeof sp.token_hash === 'string' ? sp.token_hash : '';
  return (
    <>
      <div className="page-head"><div className="narrow"><h1>Přihlášení</h1></div></div>
      <div className="narrow page">
        {token ? (
          <form method="post" action="/auth/overit" className="form">
            <input type="hidden" name="token_hash" value={token} />
            <input type="hidden" name="next" value={safeNext(sp.next)} />
            <p className="lead">Kliknutím dokončíte přihlášení do svého účtu.</p>
            <div><button type="submit" className="btn">Přihlásit se</button></div>
          </form>
        ) : (
          <p className="error">Odkaz není úplný. Nechte si poslat nový na stránce <a href="/moje">Moje ožívánky</a>.</p>
        )}
      </div>
    </>
  );
}
