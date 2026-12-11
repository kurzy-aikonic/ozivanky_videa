import { COMPANY } from '@/lib/config';

export const metadata = { title: 'Ochrana osobních údajů – Ožívánky' };

export default function Page() {
  return (
    <section className="section" style={{ paddingTop: 24 }}>
      <div className="narrow prose">
        <h1 style={{ fontSize: 44 }}>Ochrana osobních údajů</h1>
        <p>Správcem osobních údajů je {COMPANY.name}, IČO {COMPANY.ico}, {COMPANY.address}. Kontakt: {COMPANY.email}.</p>

        <h2>Jaké údaje zpracováváme</h2>
        <ul>
          <li>jméno a e-mail zákazníka, abychom mohli video dodat a komunikovat k objednávce,</li>
          <li>fotografie kreseb, jména a popis, které zákazník vyplní, abychom mohli video vyrobit,</li>
          <li>údaje o platbě v rozsahu, který nám předá platební brána (kartu nevidíme),</li>
          <li>u poptávek školek: název instituce, jméno, e-mail, případně telefon.</li>
        </ul>

        <h2>Kdo údaje zpracovává s námi</h2>
        <ul>
          <li>Stripe – platby kartou,</li>
          <li>Supabase – uložení objednávek a fotografií kreseb,</li>
          <li>Vercel – provoz webu,</li>
          <li>Anthropic – napsání návrhu pohádky z textu, který zákazník vyplní,</li>
          <li>Higgsfield – namluvení textu pohádky vypravěčem.</li>
        </ul>
        <p>Někteří z nich zpracovávají údaje i mimo EU; přenos probíhá na základě standardních smluvních doložek nebo rozhodnutí o odpovídající ochraně.</p>

        <h2>Jak dlouho údaje uchováváme</h2>
        <p>Fotografie kreseb a hotová videa mažeme 90 dní po dodání videa. Údaje o objednávce a platbě uchováváme po dobu, kterou vyžadují účetní a daňové předpisy. Video zveřejněné jako ukázka se souhlasem zákazníka uchováváme do odvolání souhlasu.</p>

        <h2>Vaše práva</h2>
        <p>Máte právo na přístup k údajům, jejich opravu, výmaz, omezení zpracování, přenositelnost a vznést námitku. Souhlas se zveřejněním ukázky můžete kdykoli odvolat e-mailem. Stížnost můžete podat u Úřadu pro ochranu osobních údajů (www.uoou.cz).</p>
      </div>
    </section>
  );
}
