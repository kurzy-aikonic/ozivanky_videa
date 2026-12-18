# Výroba zakázky agentem (Claude)

Postup pro Clauda, který vyrábí videa z objednávek Ožívánek. Každý krok udělej celý a zkontroluj, než půjdeš dál.
Video odchází zákazníkovi až po schválení Jiřím.

## 0. Prostředí
- Proměnné: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AD_ROOT`, `AD_PY` (viz README).
- Síť musí pustit `*.supabase.co`, `upload.higgsfield.ai`, `d8j0ntlcm91z4.cloudfront.net` a `d2ol7oe51mr4n9.cloudfront.net`
  (nahrání kresby do Higgsfieldu, stažení videí a hlasu).

## 1. Převzít objednávky
`python agent/prevzit.py` stáhne kresby zaplacených objednávek do `orders/<id>/` a uloží `objednavka.json`
(jména, popis, schválený text po částech, hlas). Stav se změní na `ve_vyrobe`.

## 2. Sken
Pro každou kresbu `python -m ozivanky.scan orders/<id>/kresbaN.jpg` → `kresbaN_sken.jpg`. Prohlédni ho: papír celý,
bez stolu na okrajích. Leží-li kresba na boku, otoč sken (`cv2.rotate`) a ulož znovu.

## 3. AI animace (hlavní cesta)
Laťka: kresba se musí hýbat jako ukázky na úvodu webu a přitom zůstat přesně tou kresbou, kterou dítě nakreslilo.
1. Nahraj sken do Higgsfieldu (`media_upload` → curl PUT → `media_confirm`).
2. Pro každou kresbu pusť 2 klipy najednou (`generate_video_batch`): model `minimax_hailuo`, `variant: minimax-2.3-fast`,
   `duration: 6`, `resolution: "768"`, `medias: [{role: start_image, value: <media_id>}]`. Cena 4 kredity za klip.
   Prompt anglicky: nejdřív „keep this exact child's drawing, same lines and colours, nothing redrawn, added or removed,
   static camera“, pak jen pohyb toho, co na kresbě je (mraky plují, zvíře kráčí, auta jedou, hvězdy blikají).
   Nevymýšlej věci, které na kresbě nejsou.
3. Stáhni klipy a zkontroluj každý: `python -m ozivanky.aiqc kresbaN_sken.jpg klip.mp4`. Vypíše, do které sekundy se kresba
   drží originálu (`usable_until`). Klip beru, když `usable_until` ≥ 3 s. Pak se podívej i na 3 snímky (začátek, střed,
   konec použitelné části): žádné nové předměty, barvy jako na kresbě.
4. Když ani jeden klip neprojde, pusť další 2 s jemnějším promptem (jen „gentle motion in place“). Nejvýš 3 kola,
   tedy 6 klipů a 24 kreditů na kresbu. Když nic neprojde, kresbu udělej naším programem (krok 3b).
5. Zapiš do `orders/<id>/aifilm.yaml`:
   ```yaml
   output: pohadka.mp4
   scenes:
     - clips: [{file: k1_a.mp4, until: 5.2}, {file: k1_b.mp4, until: 4.0}]
       narration: cast1.mp3
   ```
   Každý klip se přehraje tam a zpět, takže se vrátí přesně na kresbu a klipy jdou za sebou bez švu.
   Scéna trvá tak dlouho, jak je potřeba pro vyprávění.

## 3b. Záloha: vlastní animace
Když AI kresbu neudrží: `python agent/mrizka.py kresbaN_sken.jpg`, pak order.yaml se `scan: true`, předměty (`objects`)
a postavami (`figures`) podle README, náhled `python -m ozivanky.build orders/<id> --preview 2 7` a výroba scény.
Hotový klip scény dej do aifilm.yaml jako `clips: [{file: scena_N.mp4}]`.

## 4. Hlas
Pro každou část `story_parts` jeden zvukový soubor (Higgsfield `generate_audio_batch`, model `text2speech_v2`,
`variant: elevenlabs`, `voice_type: preset`):
- `zena` → `voice_id` 3c2b83c0-2e0a-5ae8-998a-a5fe71b7eccd (Helena, vybral Jiří 17. 12. 2026)
- `muz` → `voice_id` 30fc8796-ceb6-4a66-b3a7-4a145ef7f346 (Arthur, vybral Jiří 17. 12. 2026)
Před spuštěním ověř cenu (`estimate_audio_cost`). Stáhni výsledky jako `orders/<id>/cast1.mp3` … a v aifilm.yaml je dej ke scénám (`narration: cast1.mp3`).
Při záloze přes order.yaml: `narration: {per_scene: [cast1.mp3, …]}`. Poslechni si aspoň jednu část (délka, výslovnost jmen).

## 5. Video
`python -m ozivanky.aifilm orders/<id>` složí film (AI klipy, hlas, hudba). Zkontroluj 3–4 snímky a délku.
Starší cesta jen s vlastní animací: `python -m ozivanky.build orders/<id>` a zkontroluj 3–4 snímky z hotového videa a jeho délku.

## 6. Ke schválení
`python agent/odevzdat.py <id> orders/<id>/pohadka.mp4` vypíše odkaz. Pošli ho Jiřímu se jménem zákazníka.

## 7. Po schválení
`python agent/schvalit.py <id>` nastaví „schváleno“ a přes Lettermint pošle zákazníkovi e-mail, že video najde ve svém
účtu na www.ozivanky.cz/moje (soubor se e-mailem neposílá). Pak sám nastaví „odesláno“. Potřebuje `LETTERMINT_PROJECT_TOKEN`;
bez něj jen vypíše text e-mailu, ten pak připrav jako koncept v Gmailu (neodesílej sám) a po odeslání `python agent/odeslano.py <id>`.
Když Jiří chce opravu: uprav order.yaml, znovu krok 5 a 6.
