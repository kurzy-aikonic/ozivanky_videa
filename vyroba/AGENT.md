# Výroba zakázky agentem (Claude)

Postup pro Clauda, který vyrábí videa z objednávek Ožívánek. Každý krok udělej celý a zkontroluj, než půjdeš dál.
Video odchází zákazníkovi až po schválení Jiřím.

## 0. Prostředí
- Proměnné: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AD_ROOT`, `AD_PY` (viz README).
- Síť musí pustit `*.supabase.co` a `d8j0ntlcm91z4.cloudfront.net` (stažení hlasu z Higgsfieldu).

## 1. Převzít objednávky
`python agent/prevzit.py` stáhne kresby zaplacených objednávek do `orders/<id>/` a uloží `objednavka.json`
(jména, popis, schválený text po částech, hlas). Stav se změní na `ve_vyrobe`.

## 2. Vyznačit kresby (order.yaml)
Pro každou kresbu:
1. `python -m ozivanky.scan orders/<id>/kresbaN.jpg` udělá „sken“: najde papír, srovná perspektivu, ořízne a vybělí.
   Prohlédni `kresbaN_sken.jpg`: papír celý, bez stolu na okrajích. Rodič už kresbu otočil v objednávce; leží-li přesto
   na boku, dej ve scéně `rotate: 90` nebo `-90`. Když sken nesedí, zadej `corners` ručně a `scan` vynech.
2. `python agent/mrizka.py orders/<id>/kresbaN_sken.jpg` a ve scéně nastav `scan: true`. Všechny souřadnice
   (obdélníky, kostry) se pak berou ze skenu.
3. Předměty (`objects`) s obdélníkem kolem každého: sluníčko `spin`, mrak `drift`, srdce `pulse`, auto/vlak `drive`,
   zvíře `bounce`, pták/kačka `waddle`. Dům, strom, silnice a nápisy nevyznačuj, zůstanou v pozadí.
4. Postavy (`figures`): s rukama i nohama → `motion: jumping_jacks` (nebo `wave_hello`) a 16 bodů kostry
   (`root` = `hip` = střed boků; `right_*` je strana vlevo na obrázku). Bez nohou → `motion: sway`, kostra není potřeba.
   Šaty nebo tělo, které není uzavřené, doplň `fill` (mnohoúhelník), neuzavřenou hlavu `ellipse`.
5. Délka scény `duration: 15`; skript ji sám prodlouží, když je vyprávění delší. Nahoru do souboru dej `output: pohadka.mp4`.

Vzor je v `README.md`. Pořadí scén = pořadí kreseb v objednávce.

## 3. Náhled a kontrola
`python -m ozivanky.build orders/<id> --preview 2 7` a prohlédni každý snímek:
- žádné zbytky čar v místech, odkud se předmět pohnul (jinak `erase`),
- postavy celé, nic se nedeformuje (jinak `sway` místo kostry),
- rohy papíru sedí (žádný stůl na okraji).
Oprav order.yaml a náhled zopakuj, dokud není čistý.

## 4. Hlas
Pro každou část `story_parts` jeden zvukový soubor (Higgsfield `generate_audio_batch`, model `text2speech_v2`,
`variant: elevenlabs`, `voice_type: preset`):
- `zena` → `voice_id` 3c2b83c0-2e0a-5ae8-998a-a5fe71b7eccd (Helena, vybral Jiří 17. 12. 2026)
- `muz` → `voice_id` 30fc8796-ceb6-4a66-b3a7-4a145ef7f346 (Arthur, vybral Jiří 17. 12. 2026)
Před spuštěním ověř cenu (`estimate_audio_cost`). Stáhni výsledky jako `orders/<id>/cast1.mp3` … a do order.yaml dej
`narration: {per_scene: [cast1.mp3, cast2.mp3, …]}`. Poslechni si aspoň jednu část (délka, výslovnost jmen).

## 5. Video
`python -m ozivanky.build orders/<id>` a zkontroluj 3–4 snímky z hotového videa a jeho délku.

## 6. Ke schválení
`python agent/odevzdat.py <id> orders/<id>/pohadka.mp4` vypíše odkaz. Pošli ho Jiřímu se jménem zákazníka.

## 7. Po schválení
`python agent/schvalit.py <id>` vypíše hotový e-mail pro zákazníka. Připrav ho jako koncept v Gmailu (neodesílej sám),
po odeslání `python agent/odeslano.py <id>`.
Když Jiří chce opravu: uprav order.yaml, znovu krok 5 a 6.
