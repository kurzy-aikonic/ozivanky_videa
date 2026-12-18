import { COMPANY, BASE_PRICE_CZK, EXTRA_PRICE_CZK, MIN_DRAWINGS, MAX_DRAWINGS, DELIVERY_TEXT, TERMS_EFFECTIVE, formatCzk } from '@/lib/config';

export const metadata = { title: 'Obchodní podmínky', description: 'Obchodní podmínky služby Ožívánky: co se objednává, cena, dodání, oprava a reklamace videa.', alternates: { canonical: '/obchodni-podminky' } };

export default function Page() {
  return (
    <>
      <div className="page-head"><div className="narrow"><h1>Obchodní podmínky</h1></div></div>
      <div className="narrow prose page">
        <p>Služba Ožívánky (výroba videa z dětských kreseb) je provozována společností {COMPANY.name}, IČO {COMPANY.ico}, se sídlem {COMPANY.address}, zapsanou v obchodním rejstříku, {COMPANY.register} (dále „provozovatel“). {COMPANY.vat}{COMPANY.email && ` Kontakt: ${COMPANY.email}.`}</p>

        <h2>1. Co se objednává</h2>
        <p>Zákazník objednává výrobu krátkého videa z fotografií {MIN_DRAWINGS} až {MAX_DRAWINGS} kreseb, které sám nahraje. Ve videu se kresby rozpohybují, zazní pohádka čtená vypravěčem a hudba. Text pohádky zákazník před objednáním vidí a může ho upravit; zaplacením potvrzuje jeho konečné znění.</p>
        <p>Objednávat mohou jen osoby starší 18 let. Zákazník to při objednávce potvrzuje. Návrh textu pohádky píše umělá inteligence; s ní pracuje jen zákazník při vyplňování objednávky, dítě se na hotové video pouze dívá.</p>

        <h2>2. Cena a platba</h2>
        <p>Cena za video ze {MIN_DRAWINGS} kreseb je {formatCzk(BASE_PRICE_CZK)}, každá další kresba stojí {formatCzk(EXTRA_PRICE_CZK)}. Ceny jsou konečné. Platí se předem kartou přes platební bránu Stripe. Smlouva vzniká zaplacením objednávky.</p>

        <h2>3. Dodání</h2>
        <p>Video dodáme {DELIVERY_TEXT} od zaplacení jako soubor MP4 ke stažení v zákaznickém účtu na webu Ožívánek. Účet založíme automaticky po zaplacení na e-mail z objednávky, přihlášení probíhá odkazem zaslaným e-mailem. O dokončení videa zákazníka informujeme e-mailem. Video je v účtu ke stažení nejméně 30 dní.</p>

        <h2>4. Odstoupení od smlouvy</h2>
        <p>Video se vyrábí na míru podle kreseb a textu zákazníka. Zákazník při objednávce výslovně žádá o zahájení výroby ihned po zaplacení a bere na vědomí, že po zahájení výroby nemůže od smlouvy odstoupit (§ 1837 občanského zákoníku). Dokud výroba nezačala, lze objednávku zrušit e-mailem a peníze vrátíme.</p>

        <h2>5. Oprava a reklamace</h2>
        <p>Pokud zákazníkovi v hotovém videu něco vadí, jednu opravu uděláme zdarma. Reklamaci vady (například video nejde přehrát nebo neodpovídá objednávce) uplatněte e-mailem do 30 dní od dodání; vyřídíme ji bez zbytečného odkladu, nejpozději do 30 dní.</p>

        <h2>6. Kresby a práva</h2>
        <p>Zákazník prohlašuje, že má právo kresby a jména v textu použít. Hotové video slouží zákazníkovi k osobnímu použití a ke sdílení. Provozovatel smí video zveřejnit jako ukázku jen se souhlasem, který zákazník udělí v objednávce.</p>

        <h2>7. Závěrečná ustanovení</h2>
        <p>Vztahy neupravené těmito podmínkami se řídí českým právem. Spory se spotřebiteli lze řešit mimosoudně u České obchodní inspekce (www.coi.cz).{TERMS_EFFECTIVE && ` Tyto podmínky platí od ${TERMS_EFFECTIVE}.`}</p>
      </div>
    </>
  );
}
