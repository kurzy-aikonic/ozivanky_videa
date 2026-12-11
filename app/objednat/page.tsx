import OrderForm from '@/components/OrderForm';

export const metadata = { title: 'Objednat video – Ožívánky' };

export default async function Page({ searchParams }: { searchParams: Promise<{ zruseno?: string }> }) {
  const sp = await searchParams;
  return (
    <section className="section" style={{ paddingTop: 24 }}>
      <div className="narrow">
        <h1 style={{ fontSize: 44 }}>Objednat video</h1>
        <OrderForm cancelled={sp.zruseno === '1'} />
      </div>
    </section>
  );
}
