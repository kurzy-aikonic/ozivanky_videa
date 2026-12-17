import OrderForm from '@/components/OrderForm';
import { BASE_PRICE_CZK, EXTRA_PRICE_CZK, MIN_DRAWINGS, MAX_DRAWINGS, drawingsLabel, formatCzk } from '@/lib/config';

export const metadata = {
  title: 'Objednat pohádku',
  description: `Nahrajte ${MIN_DRAWINGS} až ${MAX_DRAWINGS} dětských kreseb, upravte si text pohádky, vyberte hlas vypravěče a zaplaťte kartou.`,
  alternates: { canonical: '/objednat' },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ zruseno?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <div className="page-head"><div className="narrow">
        <h1>Objednat pohádku</h1>
        <p>{drawingsLabel(MIN_DRAWINGS)} za {formatCzk(BASE_PRICE_CZK)}, každá další {formatCzk(EXTRA_PRICE_CZK)}. Text pohádky uvidíte ještě před zaplacením.</p>
      </div></div>
      <div className="narrow page"><OrderForm cancelled={sp.zruseno === '1'} /></div>
    </>
  );
}
