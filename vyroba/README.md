# Ožívánky – výroba videa z dětské kresby

Z fotky dětské kresby vznikne krátké video. Postavičky se hýbou, předměty se točí, plují nebo jedou, hraje hudba a mluví český vypravěč. Kresba zůstane přesně taková, jak ji dítě nakreslilo, nic se nepřekresluje.

## Jak vyrobit jednu zakázku

1. **Fotky.** Vyfoť kresbu shora, při rovnoměrném světle a bez stínu ruky. Fotky ulož do nové složky zakázky, např. `orders/novak/`.
2. **Vyznačení.** Otevři `tool/znackovac.html` v prohlížeči a postupně:
   - nahraj kresbu a případně ji otoč,
   - klikni na 4 rohy papíru,
   - přes **Předmět** zatáhni obdélník kolem sluníčka, mraků, aut, srdíčka… a vyber jejich pohyb,
   - přes **Postava** zatáhni obdélník kolem postavy. Postava s rukama i nohama může skákat nebo mávat (pak naklikáš 15 bodů kostry). Postavě bez nohou dej „jen se pohupuje“,
   - **Stáhnout order.yaml** a soubor ulož do složky zakázky.
3. **Hlas.** Na Higgsfieldu vygeneruj český hlas (Text to Speech V2, ElevenLabs, cena kolem 1 kreditu). Stáhni ho jako `vypravec.mp3` do složky zakázky.
4. **Náhled.** `python -m ozivanky.build orders/novak --preview 2 6` uloží do složky statické snímky z 2. a 6. sekundy každé scény. Zkontroluj, že na pozadí nezůstaly zbytky čar.
5. **Video.** `python -m ozivanky.build orders/novak` vyrobí hotové video. Na zkušební zakázce se dvěma kresbami to trvalo kolem 45 sekund, každá nová skákající postava přidá zhruba půl minuty.

## Co umí `order.yaml`

```yaml
output: pohadka.mp4
narration:
  file: vypravec.mp3
  parts:                       # kdy zazní která část hlasu
    - {from: 0, to: 11.0, at: 1.5}
    - {from: 11.0, at: 14.8}
scenes:
  - image: kresba1.jpg
    rotate: 0                  # 0, 90, -90, 180
    duration: 16               # sekundy
    scan: true                 # fotku nejdřív „naskenuje“ (ořízne, srovná, vybělí); souřadnice pak patří ke skenu
    corners: [[x,y],[x,y],[x,y],[x,y]]   # místo scan: rohy papíru ručně (levý horní, pravý horní, levý dolní, pravý dolní)
    objects:
      - {box: [x0,y0,x1,y1], effect: spin}     # spin, drift, pulse, drive, bounce, waddle, sway, still
    figures:
      - {name: eli, box: [...], motion: jumping_jacks, joints: {...}}   # jumping_jacks, wave_hello, jumping, dab
      - {name: mamka, box: [...], motion: sway}
    erase: [[x0,y0,x1,y1]]     # zbytky, které mají z pozadí zmizet
```

Volitelné parametry efektů: `phase`, `speed` (spin), `dx`, `dy`, `period` (drift), `from`, `to`, `period` (drive), `rate`, `angle`, `hop`, `walk` (sway, waddle, bounce).
U postavy jde přidat `fill` (mnohoúhelník, který se vyplní jako tělo, např. sukně) a `ellipse` ([cx, cy, ax, ay], třeba pro hlavu, která není uzavřená).

## Instalace (jednou)

- Python 3.10 s balíčky `numpy==1.24.4 scipy scikit-image<0.22 scikit-learn shapely opencv-python-headless Pillow glfw PyOpenGL PyYAML tqdm setuptools<81`
- systémové `libosmesa6` (vykreslování bez monitoru) a `ffmpeg`
- fork AnimatedDrawings (`github.com/kurzy-aikonic/AnimatedDrawings`), nainstalovaný přes `pip install -e . --no-deps`
- proměnné prostředí `AD_ROOT` (složka s AnimatedDrawings) a `AD_PY` (python z prostředí výše)

## Na výšku i na šířku

Video má vždy 1920 × 1080. Papír na šířku vyplní snímek, papír na výšku stojí uprostřed na klidném pozadí se stínem. Poměr stran se nikdy nedeformuje.

## Omezení

- Kostru (skákání, mávání) jde použít jen u postavy s rukama i nohama. Postava bez nohou se při skákání deformuje, proto má dostat „pohupuje se“.
- Na kvalitě fotky záleží nejvíc: stín přes kresbu zůstane vidět i ve videu.
- Hudba se generuje v kódu (vlastní melodie hrací skříňky), takže na ni nejsou žádná licenční omezení.
