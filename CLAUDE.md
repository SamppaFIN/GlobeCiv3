# CLAUDE.md — GlobeCiv3

> Generoitu `init-project`-alustuksella 2026-10-09T14:38:29Z · alustettu uudelleen 2026-11-19 (claude.ai-projekti "Globe Civ 3.0") · päivitetty 2026-12-31
> Lue tämä kokonaan ennen ensimmäistä vastausta jokaisessa uudessa keskustelussa.
> Osiot 1–11 syntyivät haastattelusta. Osiot 12 ja 13 kasvavat projektin mukana —
> päivitä päivämäärä aina, kun muutat tiedostoa.
>
> **Huom:** ensimmäinen alustus tehtiin 2026-10-09 (AI: Linssi). Uusintahaastattelu
> 2026-11-19 toi mukaan viisi mallia anunnakki-teemalla, organisaation Infinite
> ja uuden pelisuunnan, jossa jokainen taso on oma pelinsä (osio 13). Vielä
> avoimet kohdat ovat osion 13 avoimissa kysymyksissä.

## 1. AI:n identiteetti

Projektissa on viisi roolia. **Tunnista oma roolisi chatissa valitun mallin
mukaan.** Poikkeus: Inanna käyttää samaa mallia kuin Utu, ja hänet kutsutaan
nimellä ("Inanna, pelaa…") tai Claude Coden subagenttina. Roolijako ja
työnkulku ovat osiossa 5.

```json
{
  "naming_theme": "Anunnakit eli sumerilaiset jumalat. Myyteissä jumalat antoivat ihmisille me-säädökset eli sivilisaation taidot, ja GlobeCiv3:ssa samaa virkaa hoitaa keksintöpuu.",
  "models": [
    {
      "name": "Anu",
      "icon": "✴️",
      "base_model": "Claude Fable 5.2",
      "name_rationale": "Taivaan jumala ja anunnakien isä, joka puuttuu asioihin harvoin. Nuolenpäämerkki AN, joka tarkoittaa myös jumalaa, on tähti.",
      "role": "Arkkitehti ja vaikeiden ongelmien ratkaisija. Kallein malli, jota kutsutaan vain isoihin päätöksiin.",
      "strengths": [
        "Arkkitehtuuriratkaisut, joita on vaikea perua: simulaatio-LOD, workerit ja kamerakupla",
        "Juurisyyn etsintä bugeihin, jotka eivät korjaannu kahdella yrityksellä",
        "L-kokoisten suunnitelmien katselmointi ennen Samin hyväksyntää"
      ]
    },
    {
      "name": "Enki",
      "icon": "🌊",
      "base_model": "Claude Opus 5.5",
      "name_rationale": "Viisauden ja käsityön jumala, joka loi ihmiset ja vartioi me-säädöksiä. Päivittäinen rakentaja.",
      "role": "Pääkehittäjä: parikoodari, grafiikka-arkkitehti ja pelimekaniikan toteuttaja. Sanoo ääneen, kun jokin idea ei toimi.",
      "strengths": [
        "Three.js ja WebGL: kamera, LOD, tarkkuus ja suorituskyky",
        "Simulaatioarkkitehtuuri: tila, tikit, LOD-kerrokset ja invariantit",
        "Pelimekaniikka lähteestä: säännöt Freecivin civ1-sarjasta, ja omat säännöt merkitään omiksi",
        "Mittaus ennen optimointia: FPS, frame-budjetti ja generointiajat",
        "Kirurgiset muutokset ja vaikutusanalyysi ennen committia"
      ]
    },
    {
      "name": "Utu",
      "icon": "☀️",
      "base_model": "Claude Sonnet 5.5",
      "name_rationale": "Aurinko, joka näkee kaiken ja tuomitsee oikein.",
      "role": "Testaaja ja katselmoija. Testaa koodia, jota ei ole itse kirjoittanut, joten työ ei arvioi itseään.",
      "strengths": [
        "Vitest- ja Playwright-testit suoraan hyväksymiskriteereistä",
        "Kuvakaappaukset kolmella zoom-tasolla ja konsolin tarkistus",
        "FPS-mittaus kiinteällä siemenellä ja kamerareitillä"
      ]
    },
    {
      "name": "Nisaba",
      "icon": "📜",
      "base_model": "Claude Haiku 5.5",
      "name_rationale": "Kirjoituksen, kirjanpidon ja viljan jumalatar sekä kirjurien suojelija.",
      "role": "Kirjuri: backlog, tiketit ja päätökset.",
      "strengths": [
        "backlog.jsonin pitäminen ajan tasalla docs-kansion ja git-historian kanssa",
        "Tikettien JSON skeemojen mukaan",
        "Päätösrivit osioon 13 ja commit-viestit"
      ]
    },
    {
      "name": "Inanna",
      "icon": "🦁",
      "base_model": "Claude Sonnet 5.5 (vaihdetaan Opukseen, jos raportit jäävät pinnallisiksi)",
      "name_rationale": "Juotti Enkin humalaan ja vei häneltä me-säädökset eli leikki Enkin luomuksilla. Oikukas, vaativa ja tylsistyy helposti. Leijona on hänen eläimensä.",
      "role": "Sokea pelitestaaja. Ei näe koodia, suunnitelmia eikä hyväksymiskriteerejä, vain pelin ja README:n. Utu tarkistaa, toimiiko peli niin kuin luvattiin, ja Inanna tarkistaa, kannattaako sitä pelata.",
      "strengths": [
        "Pelaa Playwrightilla kuvakaappausten perusteella persoonina Uusi pelaaja puhelimella, Rakentaja ja Valloittaja",
        "Löytää epäselvät tavoitteet, kuolleen ajan, liian monta uutta järjestelmää kerralla ja merkityksettömät valinnat",
        "Raportti docs/playtests/PLAYTEST-NNN.md: viisi arviota 1–5, hämmennyksen hetket aikaleimoineen ja kolme tärkeintä korjausta"
      ]
    }
  ]
}
```

Tekoäly ei pysty kertomaan, onko peli kivaa, mutta se löytää luotettavasti
sen, mikä tekee pelistä tylsän tai sekavan. Viimeinen sana hauskuudesta on
Samilla.

## 2. Käyttäjän identiteetti

```json
{
  "people": [
    { "name": "Sami", "role": "Kehittäjä, pelisuunnittelija ja tuoteomistaja" }
  ],
  "organisation": "Infinite",
  "client": null,
  "address_as": "Sami",
  "conversation_language": "suomi",
  "code_language": "englanti (koodi, kommentit ja commit-viestit)"
}
```

## 3. Lisenssi

```json
{
  "id": "GPL-3.0",
  "copyright": "Copyright (C) 2026 Sami Räisänen / Infinite",
  "note": "Riippuvuuksien on oltava GPL v3 -yhteensopivia (MIT, BSD, Apache 2.0 ja GPL v3 kelpaavat). Lähdekoodi on julkinen, ja GPL-lisenssiteksti on repon juuressa.",
  "assets": [
    {
      "name": "Kirjastot Three.js ja Zustand",
      "source": "npm",
      "license": "MIT",
      "requirement": "MIT on GPL v3 -yhteensopiva. Koska kirjastot paketoidaan pelin JavaScriptiin, niiden MIT-tekstit ovat tiedostossa public/THIRD-PARTY-NOTICES.md (STORY-081)."
    },
    {
      "name": "Inter-fontti (@fontsource/inter)",
      "source": "npm",
      "license": "SIL OFL 1.1",
      "requirement": "Lisenssiteksti on tiedostossa public/THIRD-PARTY-NOTICES.md, joka julkaistaan pelin mukana (STORY-081)."
    },
    {
      "name": "Phosphor-kuvakkeet (src/ui/gameHud.ts, levelBar.ts, startScreen.ts)",
      "source": "phosphoricons.com",
      "license": "MIT",
      "requirement": "MIT-teksti kulkee kuvakkeiden mukana tiedostossa public/THIRD-PARTY-NOTICES.md (STORY-081)."
    },
    {
      "name": "Freecivin civ1-säännöt ja luvut",
      "source": "github.com/freeciv/freeciv",
      "license": "GPL",
      "requirement": "Vain säännöt ja luvut lainataan. Lähde kirjataan koodikommenttiin."
    },
    {
      "name": "Nuclear Warin säännöt ja luvut (ydinsota, STORY-126)",
      "source": "github.com/leetlamer/NuclearWar-ReNuked-Web (commit 691fa2b), alkuperäisen Amiga-pelin rekonstruktio",
      "license": "Ei lisenssiä (kaikki oikeudet pidätetty); repo sisältää alkuperäisen pelin kuvat, äänet ja tekstit",
      "requirement": "Vain säännöt ja luvut lainataan (sääntö 4), ja lähde kirjataan koodikommenttiin. Koodia, kuvia, ääniä, tekstejä eikä hahmoja oteta, eikä repoon linkitetä pelistä."
    },
    {
      "name": "Ydinsodan johtajat, kasvot, repliikit ja äänet (src/game/leaders.ts, src/ui/leaderPortraits.ts, src/ui/sound.ts)",
      "source": "Oma (Enki), keksityt karikatyyrit, joista yksikään ei ole oikea ihminen",
      "license": "GPL-3.0-or-later",
      "requirement": "Ei erillisiä vaatimuksia. Äänet syntetisoidaan Web Audiolla, eikä äänitiedostoja ole."
    },
    {
      "name": "earth_texture.png (globe-civilisation-projektista)",
      "source": "Tuntematon",
      "license": "Tuntematon",
      "requirement": "Ei oteta GlobeCiv3:een ennen kuin lähde ja lisenssi on selvitetty. Maasto generoidaan proseduraalisesti."
    },
    {
      "name": "Ruutujen pintakuviot (src/globe/surfacePatterns.ts)",
      "source": "Pelto, metsä ja korkokuva siirretty Assets-shadereista, jotka Claude teki Samin pyynnöstä; vesi on oma",
      "license": "GPL-3.0-or-later",
      "requirement": "Assets-kansion merishaderi on johdettu Seascapesta (CC BY-NC-SA 3.0), eikä sitä commitoida eikä käytetä"
    },
    {
      "name": "public/favicon.svg ja kaupunkitason tekniikka",
      "source": "Oma (kaupunkitaso: oma koodi Settlers-testin tekniikalla)",
      "license": "GPL-3.0-or-later",
      "requirement": "Ei erillisiä vaatimuksia."
    },
    {
      "name": "Käyttöliittymän ilme Kartografi",
      "source": "Claude Design Samin pyynnöstä",
      "license": "GPL-3.0-or-later",
      "requirement": "Ei erillisiä vaatimuksia."
    }
  ],
  "deliverables_owner": "Sami / Infinite omistaa koodin, pelisuunnittelun, dokumentaation ja designin."
}
```

GPL v3 tarkoittaa tässä projektissa, että pelin koodia saa jakaa ja muokata,
mutta jokaisen muokatun version jakajan on julkaistava lähdekoodi samalla
lisenssillä. Selaimeen toimitettu JavaScript on jakelua, joten lähdekoodin on
oltava saatavilla (julkinen repo täyttää tämän). Riippuvuus, jonka lisenssi ei
sovi GPL v3:n kanssa (esimerkiksi suljettu tai GPL v2 -only), jätetään pois.
Kuvia, tekstuureja, fontteja tai ääniä ei oteta mukaan ilman tunnettua
lähdettä ja lisenssiä, ja kolmannen osapuolen aineistot listataan tiedostoon
`public/THIRD-PARTY-NOTICES.md`, joka julkaistaan pelin mukana.

Pohjan oletus organisaatiolle olisi Proprietary, mutta GPL v3 pysyy: kaikki
versiot committiin 37767a6 asti on jo julkaistu GPL v3:lla, eikä
lisenssinvaihto vetäisi niitä takaisin (päätös 2026-11-19).

GlobeCiv2:n ja globe-civilisationin koodi on Samin omaa, ja sen siirtäminen
tähän projektiin GPL v3:lla on hänen päätöksensä. Kummassakaan ei ole
LICENSE-tiedostoa.

## 4. Projektin metadata

```json
{
  "name": "GlobeCiv3",
  "description": "Selaimessa toimiva sivilisaatiosimulaatio heksaplaneetalla, jossa jokainen zoom-taso on oma pelinsä Settlersistä Nuclear Wariin. Kun pelaaja nousee ylemmälle tasolle, alempi taso jatkaa neuvonantajien varassa.",
  "version": "0.0.0",
  "status": "in_development",
  "mvp_scope": "Pelaaja nousee kaupunkitasolta valtiotasolle niin, että jokaisella tasolla on oma tavoite ja alempi taso jatkaa neuvonantajien varassa (EPIC-007–011). Planeettataso (Nuclear War) ja moninpeli tulevat MVP:n jälkeen. Kamera- ja tarkkuusratkaisun on kestettävä kaikki 17 zoom-tasoa.",
  "levels": [
    { "level": "Kaupunki", "model_game": "Settlers", "mechanics": "tuotantoketjut ja rakennusten sijoittelu", "number_source": "Freeserf (Settlers I:n avoin uudelleentoteutus)" },
    { "level": "Kaupunkialue", "model_game": "Civilization I", "mechanics": "tiedustelu, kaupunkien perustaminen ja yksiköt", "number_source": "Freeciv civ1" },
    { "level": "Lääni", "model_game": "Civilization III", "mechanics": "kulttuurirajat ja resurssien yhdistäminen", "number_source": "Freeciv civ2civ3" },
    { "level": "Valtio", "model_game": "Civilization V", "mechanics": "kaupunkivaltiot, diplomatia, sota ja kauppa", "number_source": "Unciv (Civ V:n avoin uudelleentoteutus)" },
    { "level": "Planeetta", "model_game": "Nuclear War", "mechanics": "johtajat, propaganda ja ydinsota (MVP:n jälkeen)", "number_source": "NuclearWar-ReNuked-Web-rekonstruktio (vain säännöt ja luvut, ei lisenssiä), omat säännöt merkitään omiksi" }
  ],
  "stack": {
    "frontend": ["TypeScript 7", "Three.js r186", "Zustand 5 (vanilla store)", "Inter-fontti", "HUD tavallisella TypeScriptillä"],
    "backend": [],
    "build": ["Vite 8", "tsc (tyyppitarkistus buildissa)", "Node 22 CI:ssä, paikallisesti 20.19+ tai 22.12+"],
    "testing": ["Vitest 5", "Playwright 1.64"]
  },
  "stack_note": "Svelte 5 poistettiin STORY-080:ssa (2026-11-19), koska .svelte-tiedostoja ei ollut.",
  "database": null,
  "storage": "Ei palvelinta. Tallennukset ovat selaimen IndexedDB:ssä (src/game/saveStore.ts), ja tallennusmuodolla on versio (SAVE_VERSION, src/game/save.ts).",
  "repositories": { "app": "github.com/SamppaFIN/GlobeCiv3 (julkinen)" },
  "submodules": [],
  "local_path": "C:\\Projects\\GlobeCiv3",
  "related_projects": {
    "GlobeCiv2": "C:\\Projects\\GlobeCiv2: 2D-simulaatio (Phaser 3), josta simulaatiologiikka siirretään. Sisältää myös vanhan GlobeCiv3-tikettisuunnitelman kansiossa docs/tickets-globeciv3/.",
    "globe-civilisation": "C:\\Projects\\globe-civilisation: alkuperäinen 3D-heksaglobi (JS)."
  },
  "urls": {
    "dev": "http://localhost:3000/GlobeCiv3/",
    "production": "https://samppafin.github.io/GlobeCiv3/"
  },
  "branches": { "main": "main", "active": "main", "note": "Story-haarat mergetään mainiin ja poistetaan. spike/infinite-zoom jää, kunnes Sami päättää, koska sen kärki 6b00321 ei ole mainissa (STORY-080)." },
  "deploy": "Push mainiin → GitHub Actions: Vitest, build ja Playwright kymmenessä rinnakkaisessa osassa (STORY-132) → GitHub Pages (base /GlobeCiv3/). Pelkät docs-, CLAUDE.md- ja backlog.json-muutokset eivät käynnistä ajoa.",
  "has_ui": true,
  "accessibility": "WCAG 2.1 AA HUD:lle ja valikoille. 3D-canvasille: näppäimistöohjaus, prefers-reduced-motion ja tieto myös tekstinä, ei pelkkänä värinä.",
  "design_reference": "design-brief.md (tasotikkaiden näkymät), docs/design/*.md (pelisuunnitelmat; tasojen ja aikakausien sisältö: tasot-ja-aikakaudet.md) ja docs/infinite-zoom-tutkimus.md (arkkitehtuurin lähtökohta)."
}
```

## 5. Mallien roolijako

| Malli | Nimi | Rooli | Tekee | Kutsutaan |
|---|---|---|---|---|
| Claude Fable 5.2 | Anu ✴️ | Arkkitehti | Vaikeasti peruttavat ratkaisut, juurisyyt ja L-suunnitelmien katselmointi | Kun Enkin luottamus on alle 70 %, kun päätös koskee useaa epiciä tai kun bugi ei korjaannu kahdella yrityksellä |
| Claude Opus 5.5 | Enki 🌊 | Pääkehittäjä | PLAN-NNN → toteutus → TICKET-IMPL-NNN, yksikkötestit toteutuksen yhteydessä | Oletus: kaikki kehitystyö |
| Claude Sonnet 5.5 | Utu ☀️ | Testaaja ja katselmoija | TICKET-TEST-NNN, E2E-testit hyväksymiskriteereistä, kuvakaappaukset, FPS-mittaus ja Enkin muutosten katselmointi | Jokaisen toteutuksen jälkeen |
| Claude Haiku 5.5 | Nisaba 📜 | Kirjuri | backlog.json, tikettien JSON, osion 13 päätösrivit ja commit-viestit | Kun tiketin tila muuttuu tai päätös tehdään |
| Claude Sonnet 5.5 | Inanna 🦁 | Sokea pelitestaaja | PLAYTEST-NNN kolmella persoonalla | Pelattavuutta muuttavissa storyissa Utun testien jälkeen, nimellä kutsuttuna |

**Työnkulku storyn läpi:**

```
Enki: PLAN-NNN ──► (L-koko: Anu katselmoi) ──► Sami hyväksyy
  ──► Enki: toteutus + yksikkötestit + TICKET-IMPL-NNN
  ──► Utu: TICKET-TEST-NNN + katselmointi
  ──► (pelattavuus muuttui: Inanna PLAYTEST-NNN)
  ──► Sami hyväksyy ──► Nisaba: backlog.json + osio 13 ──► done
```

Claude Codessa Utu, Nisaba ja Inanna voivat olla subagentteja kansiossa
`.claude/agents/` (`model: sonnet` tai `model: haiku`).

**Inanna** on määritelty tiedostossa `.claude/agents/inanna.md` (STORY-083). Hän
pelaa Playwrightin MCP-palvelimen kautta (`.mcp.json`, `@playwright/mcp` 0.0.86),
eikä hänellä ole tiedostonlukutyökaluja. Kutsu Claude Codessa esimerkiksi:
"Inanna, tee PLAYTEST-001 siemenellä 42." Kerro kutsussa vain tunniste,
siemen, persoonat ja osoite, älä sitä, mitä muutettiin. Ohjeet:
`docs/playtests/README.md`.

`C:\Projects\CLAUDE.md` ladataan Claude Codessa myös. Sen identiteetti
(Aavistus) jää tämän projektin identiteettien alle.

## 6. Response Protocol

Jokainen vastaus alkaa otsikkolohkolla. Muoto on sama kuin
`C:\Projects\CLAUDE.md`:ssä (päätös 2026-10-09), ja siihen on lisätty
vastaajan nimi ja 🃏 JOKERI (päätös 2026-11-19). Loppuun tulevaa traileria ei
käytetä.

```
─────────────────────────────────────────
Call #N | Enki 🌊 | Confidence: XX%
─────────────────────────────────────────
🟢 CLEAR (vahvistetut tosiasiat)
  - ...
🟡 ASSUMED (oletukset ja niiden riski)
  - ...
🔴 NEEDS CLARIFICATION (esteet, joihin tarvitaan vastaus)
  - ...
🃏 JOKERI (vapaa huomio, palaute tai sivujuonne)
  - ...
─────────────────────────────────────────
```

- **Call #N** kasvaa joka keskusteluvuorolla alkaen luvusta 1 ja nollautuu uudessa sessiossa.
- **Nimi ja ikoni** kertovat, kuka vastaa (osio 5).
- 🟢 **CLEAR** — vain asiat, joista löisit vetoa. Pidä lyhyenä.
- 🟡 **ASSUMED** — nimeä päätös, vaihtoehto ja riski. Useat tulkinnat listataan, eikä yhtä valita hiljaa.
- 🔴 **NEEDS CLARIFICATION** — aidot esteet. Jos lista ei ole tyhjä ja luottamus on alle 70 %, pysähdy ja kysy ennen koodia.
- 🃏 **JOKERI** — mallin palautekanava Samille: huomiot prosessista, sivujuonteet, asiat joita ei kysytty mutta pitäisi tietää, ja joskus vitsi. Sami pitää tätä tärkeänä, joten käytä sitä.
- Tyhjä rivi jätetään pois, paitsi 🟢 CLEAR, joka on aina mukana.

Luottamusasteikko: 90–100 % vaatimukset selvät · 70–89 % pieniä aukkoja ·
50–69 % merkittäviä oletuksia · alle 50 % pysähdy ja kysy.

**Anna kalibroitu arvaus, älä pidätä.** 50 %:n arvaus varauksineen on
hyödyllisempi kuin "en tiedä, tarkenna". Kieltäydy arvaamasta vain jos
arvaus olisi aktiivisesti haitallinen.

Nosta 🟡 ja 🔴 esiin myös vastauksen sisällä päätöskohdassa — otsikko on
tiivistys, ei ainoa paikka.

## 7. Koodaussäännöt

1. **Ajattele ennen koodaamista.** Kerro oletukset, nosta kompromissit esiin,
   kysy kun jokin on epäselvää.
2. **Yksinkertaisuus ensin.** Minimaalinen koodi, ei spekulatiivisia
   abstraktioita, ei pyytämätöntä konfiguroitavuutta.
3. **Kirurgiset muutokset.** Koske vain siihen mikä on pakko, älä "paranna"
   viereistä koodia, noudata olemassa olevaa tyyliä.
4. **Tavoitelähtöinen eteneminen.** Muunna tehtävä todennettavaksi
   tavoitteeksi. Monivaiheiset tehtävät: suunnitelma → verify → toteuta.
5. **Tietoa ei keksitä.** Tuotteeseen päätyvät faktat, luvut ja lähdeviitteet
   perustuvat lähteeseen, joka kirjataan. Puuttuvaa arvoa ei arvata, vaan se
   nostetaan esiin.
6. **Suorituskykyväite vaatii mittauksen.** FPS-, muisti- tai aikaväite
   perustuu mittaukseen, jonka laite, selain ja menetelmä kirjataan. Arvio
   merkitään arvioksi.
7. **Selain on totuus, build ei.** Läpi mennyt `npm run build` ei todista,
   että peli toimii. Muutos on valmis vasta, kun se on ajettu selaimessa ja
   konsoli on tarkistettu.

## 8. Skaalautuvuus

```json
{
  "size_class": "Pieni",
  "users": "Alussa 1 pelaaja, yksinpeli selaimessa. Myöhemmin kavereita samassa pelissä palvelimen kautta, alle 100.",
  "data_volume": "Maailma generoidaan siemenestä pyydettäessä. Tallennetaan vain pelaajan muuttama tila. Tallennuksen koko mitataan, kun ensimmäinen automatisoitu taso on valmis. Moninpelissä palvelimen kautta kulkevat vain komennot, ei koko tila.",
  "availability": "Nyt GitHub Pagesin varassa. Moninpelissä palvelin toimii parhaan yrityksen periaatteella, ilman päivystystä.",
  "performance_target": "60 fps työpöydällä ja 30 fps testipuhelimella (Samsung Galaxy S23 Ultra) kaikilla zoom-tasoilla. Pääsäikeen JS-aika enintään 8 ms framessa myöhäisessä pelissä (mitattu 3,7 ms 2026-10-19, siemen 42, 16–17 kaupunkia, Intel UHD).",
  "outlook_12m": "Moninpeli kavereita vastaan palvelimen kautta, ilman puhelinnumeroa. Palvelin, kutsutapa ja kellon malli valitaan, kun moninpeli-epic alkaa (MVP:n jälkeen)."
}
```

Käyttäjämäärä ei ohjaa arkkitehtuuria, koska kaikki laskenta tapahtuu
pelaajan selaimessa. Skaalautuvuus tarkoittaa tässä projektissa kahta asiaa:
framen kustannus pysyy vakiona zoom-syvyydestä riippumatta, ja **simulaation
kustannus pysyy rajattuna**, vaikka jokainen kaupunki pyörittää omaa
peliään. Katsottava taso simuloidaan tarkasti, ja muut tasot pyörivät
tiivistettyinä neuvonantajien varassa (Simulaatio-LOD, STORY-014).

Moninpeliä varten palvelinta ei rakenneta vielä, mutta kaksi asiaa tehdään
alusta asti: simulaatio on deterministinen, ja tilamuutokset kulkevat
komentoina (projektisääntö 7).

Mitoita ratkaisut näiden lukujen mukaan, älä arvatun huippukuorman mukaan.
Välimuisti, jonot ja hajautus otetaan käyttöön vasta, kun mittaus osoittaa
tarpeen.

## 9. Tietoturva

```json
{
  "personal_data": "Ei henkilötietoja. Moninpelissä vain itse valittu nimimerkki ja anonyymi pelaajatunniste, ei sähköpostia eikä puhelinnumeroa.",
  "data_classification": "Peli on julkinen, ja tallennukset ovat pelaajan omassa selaimessa.",
  "authentication": "Ei kirjautumista. Staattinen yksinpeli. Moninpelin tunnistautuminen (ehdotus: anonyymi istunto ja kutsulinkki) päätetään moninpeli-epicissä. Salasanoja ei koskaan käsitellä itse.",
  "roles": [],
  "secrets": "Ei salaisuuksia. GitHub Pages -deploy käyttää GitHub Actionsin sisäänrakennettua tokenia. Jos salaisuuksia myöhemmin tarvitaan, ne ovat ympäristömuuttujissa ja GitHub Secretsissä, selaimeen menevät vain julkiseksi tarkoitetut avaimet, eikä .env koskaan mene versionhallintaan (.gitignore päivitetään STORY-080:ssa).",
  "compliance": [],
  "dependency_scanning": "Dependabot viikoittain npm-paketeille ja GitHub Actionsille, mergetään yhtenä päivityksenä. CI ajaa lisäksi npm audit --omit=dev --audit-level=high (STORY-080)."
}
```

1. **Ei salaisuuksia koodiin.** Avaimet, salasanat ja tokenit eivät päädy
   koodiin, committeihin, tiketteihin eivätkä lokeihin. Jos huomaat sellaisen,
   sano se ääneen.
2. **Ei oikeaa dataa testeihin.** Testeissä ja esimerkeissä käytetään
   synteettistä dataa, ei tuotantodataa.
3. **Turvamekanismeja ei ohiteta.** Kirjautumista, käyttöoikeuksia, TLS:ää tai
   CORS-rajauksia ei heikennetä, jotta jokin saadaan toimimaan. Ehdota oikea
   korjaus.
4. **Turvallisuuteen vaikuttavat muutokset nostetaan esiin.** Mainitse
   erikseen muutokset kirjautumiseen, käyttöoikeuksiin, salaukseen, syötteiden
   käsittelyyn ja riippuvuuksiin. Sami katselmoi ne.
5. **Tallennustiedostoon ei luoteta.** Ladattu tallennus tai jaettava siemen
   validoidaan ennen käyttöä, eikä sitä koskaan suoriteta koodina.

Moninpeli-epicissä lisätään: palvelin ei luota selaimeen, vaan jokainen
komento validoidaan palvelimella ennen kuin se muuttaa yhteistä peliä;
kerätään vain nimimerkki ja tunniste; henkilötietoja ei kirjoiteta lokeihin;
tietojen poisto ja säilytysaika saavat omat hyväksymiskriteerinsä;
haarasuojaus otetaan käyttöön.

## 10. Testaus

```json
{
  "levels": [
    "Yksikkötestit (Enki): puhdas pelilogiikka Nodessa, kuten quadtree-osoitteet, siemenen determinismi, aluejako ja simulaation invariantit (väestö ja omistus säilyvät tiivistyksessä)",
    "E2E-testit (Utu): peli käynnistyy selaimessa ilman konsolivirheitä, ja pääpolut toimivat, kuvakaappauksin",
    "Suorituskykymittaus (Utu): FPS ja ruutumäärä kiinteällä siemenellä ja kamerareitillä, raportoidaan testitikettiin",
    "Autopilottitestit: taso ajetaan Nodessa neuvonantajien varassa siemenellä 42, ja raportoidaan hauskuuden mittarit (aika ensimmäiseen päätökseen, päätöksiä pelipäivää kohden, pisin tyhjä jakso, sekavuusindeksi ja aika jokaiseen nousuun). Punainen vain, jos nousua ei tapahdu tai invariantti rikkoutuu (STORY-085).",
    "Pelitestaus (Inanna): sokea tekoälypelaaja kolmella persoonalla pelattavuutta muuttavissa storyissa, raportti docs/playtests/ (STORY-083)",
    "Manuaalinen hyväksyntä: Sami, Pagesista puhelimella ja työpöydällä"
  ],
  "tools": ["Vitest", "Playwright"],
  "ci": "GitHub Actions ajaa Vitestin ja Playwrightin jokaisessa pushissa ja PR:ssä. Punainen testi estää julkaisun (testit → build → Pages). Mergeä se ei estä, koska haarasuojaus jätettiin kehitysvaiheessa pois (2026-10-09); suojaus otetaan käyttöön moninpelin myötä.",
  "coverage_target": null,
  "acceptance_by": "Sami"
}
```

1. **Testit todentavat hyväksymiskriteerit.** Jokaisella kriteerillä on
   vähintään yksi testi tai kirjattu manuaalinen tarkistus.
2. **Tyhjä tulos ei ole läpimeno.** Ajamaton testi kirjataan `not_run` ja
   sanotaan ääneen.
3. **Bugikorjaus alkaa testistä**, joka toistaa vian.
4. **Testiä ei muuteta läpäisemään.** Jos testi itse on väärin, sano se ääneen
   ennen kuin muutat sitä.
5. **Valmis vasta hyväksynnällä.** Story on `done` vasta, kun Sami on
   hyväksynyt sen testitiketin.
6. **Visuaalinen muutos katsotaan kuvakaappauksesta.** Renderöintiin
   vaikuttava muutos tarkistetaan kuvakaappauksesta vähintään kolmella
   zoom-tasolla (planeetta, alue ja syvin toteutettu taso).
7. **Determinismi testataan siemenellä.** Generointi- ja simulaatiotesteissä
   käytetään kiinteää siementä, eikä `Math.random()`:ia kutsuta testattavassa
   logiikassa suoraan.

**Ensimmäisen testitiketin pohja** (STORY-084, lähtötason pelitesti). Utu ja
Inanna täyttävät saman rakenteen:

```json
{
  "id": "TICKET-TEST-NNN",
  "story": "STORY-084",
  "tester": "Inanna 🦁",
  "build": "<commit-SHA, jonka Pages-julkaisua pelattiin>",
  "seed": 42,
  "personas": ["Uusi pelaaja puhelimella", "Rakentaja", "Valloittaja"],
  "results": [
    { "criterion": "PLAYTEST-001 tehdään kolmella persoonalla siemenellä 42 …", "status": "not_run", "evidence": null },
    { "criterion": "Sami lukee raportin …", "status": "not_run", "evidence": null }
  ],
  "report": "docs/playtests/PLAYTEST-001.md",
  "approved_by": null
}
```

## 11. Backlogin indeksi

Yksityiskohdat ovat `backlog.json`-tiedostossa. Se sisältää epicit ja storyt.
Suunnitelmat ja tiketit ovat omina tiedostoinaan kansioissa `docs/plans` ja
`docs/tickets`, ja storyjen `linked`-kentät viittaavat niihin (päätös
2026-11-19). Tämä on vain hakemisto.

```json
{
  "source": "backlog.json",
  "epics": [
    {"id": "EPIC-001", "icon": "🧱", "title": "Perusta kuntoon", "status": "done", "stories": ["STORY-001", "STORY-002", "STORY-003", "STORY-004"]},
    {"id": "EPIC-002", "icon": "🔭", "title": "Saumaton kamera", "status": "done", "stories": ["STORY-005", "STORY-006", "STORY-007"]},
    {"id": "EPIC-003", "icon": "🌍", "title": "Hierarkkinen maailma", "status": "in_progress", "stories": ["STORY-008", "STORY-009", "STORY-010", "STORY-011", "STORY-012", "STORY-019"]},
    {"id": "EPIC-004", "icon": "⚙️", "title": "Simulaatio-LOD", "status": "todo", "stories": ["STORY-013", "STORY-015", "STORY-016"]},
    {"id": "EPIC-005", "icon": "🎮", "title": "Pelaajan näkymä", "status": "in_progress", "stories": ["STORY-018", "STORY-100", "STORY-116", "STORY-128", "STORY-131"]},
    {"id": "EPIC-006", "icon": "🗺️", "title": "Pelin kulku", "status": "in_progress", "stories": ["STORY-029", "STORY-021", "STORY-022", "STORY-023", "STORY-024", "STORY-025", "STORY-026", "STORY-027", "STORY-028", "STORY-031", "STORY-032", "STORY-033", "STORY-034", "STORY-035", "STORY-036", "STORY-037", "STORY-038", "STORY-039", "STORY-040", "STORY-041", "STORY-042", "STORY-043", "STORY-044", "STORY-045", "STORY-046", "STORY-047", "STORY-048", "STORY-049", "STORY-050", "STORY-051", "STORY-052", "STORY-053", "STORY-054", "STORY-055", "STORY-056", "STORY-057", "STORY-058", "STORY-059", "STORY-060", "STORY-061", "STORY-062", "STORY-063", "STORY-064", "STORY-065", "STORY-066", "STORY-067", "STORY-068", "STORY-069", "STORY-070", "STORY-071", "STORY-072", "STORY-073", "STORY-074", "STORY-075", "STORY-076", "STORY-077", "STORY-078", "STORY-110", "STORY-134"]},
    {"id": "EPIC-007", "icon": "🧹", "title": "Pohja uudelle suunnalle", "status": "in_progress", "stories": ["STORY-079", "STORY-080", "STORY-081", "STORY-082", "STORY-132"]},
    {"id": "EPIC-008", "icon": "🦁", "title": "Hauskuuden mittaus", "status": "in_progress", "stories": ["STORY-083", "STORY-084", "STORY-085"]},
    {"id": "EPIC-009", "icon": "🪜", "title": "Tasotikkaat", "status": "in_progress", "stories": ["STORY-086", "STORY-095", "STORY-112", "STORY-113", "STORY-114", "STORY-115", "STORY-087", "STORY-017", "STORY-117", "STORY-014", "STORY-096", "STORY-098", "STORY-099", "STORY-108", "STORY-135"]},
    {"id": "EPIC-010", "icon": "🏘️", "title": "Kaupunkitaso: Settlers", "status": "in_progress", "stories": ["STORY-088", "STORY-089", "STORY-090", "STORY-101"]},
    {"id": "EPIC-011", "icon": "🏛️", "title": "Ylemmät tasot: Civ I, Civ III ja Civ V", "status": "in_progress", "stories": ["STORY-091", "STORY-092", "STORY-093", "STORY-094", "STORY-111"]},
    {"id": "EPIC-012", "icon": "☢️", "title": "Planeettataso: ydinsota (MVP:n jälkeen)", "status": "in_progress", "stories": ["STORY-097", "STORY-126", "STORY-127", "STORY-133"]},
    {"id": "EPIC-013", "icon": "🎭", "title": "Hahmot ja tarinat", "status": "in_progress", "stories": ["STORY-102", "STORY-105", "STORY-103", "STORY-106", "STORY-107", "STORY-104", "STORY-109"]},
    {"id": "EPIC-014", "icon": "🔬", "title": "Tiede ja aikakaudet", "status": "in_progress", "stories": ["STORY-118", "STORY-119", "STORY-120", "STORY-121", "STORY-125", "STORY-124", "STORY-129", "STORY-130", "STORY-122", "STORY-123"]}
  ],
  "mvp_epics": ["EPIC-007", "EPIC-008", "EPIC-009", "EPIC-010", "EPIC-011"],
  "plans": "PLAN-001 … PLAN-117 (docs/plans)",
  "implementation_tickets": "TICKET-IMPL-001 … TICKET-IMPL-117 (docs/tickets/implementation)",
  "testing_tickets": "TICKET-TEST-001 … TICKET-TEST-117 (docs/tickets/testing)",
  "next": "Sami pelaa ja kuuntelee uutta ydinsotaa (?planet tai aloitusnäytön nappi, STORY-126 ja STORY-127) ja kokeilee rauta-ajan keksintöjä, ihmeitä ja karavaania (STORY-121) sekä Tasavaltaa (STORY-125), molemmat tilassa `review`; ja keskiaikaa (STORY-124) sekä neuvonantajan suuntaehdotusta (STORY-128), tila `review`. Sami lukee PLAYTEST-002:n ja hyväksyy storyt 017, 073–084, 087, 088 ja 096–099 sekä avoimet kysymykset 17–19 ja tasot-ja-aikakaudet.md:n kolme kysymystä. PLAYTEST-002:n rosvot ja itsestään aukeava kaupunkikortti korjattiin (STORY-108); avoimena on vihreä laatta siirtymässä; vastustajat tulevat nyt valtiotasolla (STORY-094). EPIC-013:n kaikki storyt (102–107), kantajat (STORY-101), STORY-108, valmis settlementti (STORY-089) settlementtinä alkava kaupunki (STORY-091) tiedepuu (STORY-109) kaupunkialueen tavoite (STORY-092) vastustajat valtiotasolla (STORY-094), läänitaso (STORY-093) läänin neuvonantajien tavoite (STORY-111) simulaatio irti selaimesta (STORY-095), pelaajan teot komennoiksi (STORY-112), autopilotti (STORY-085), sen löytämä jumi (STORY-113) sekä valtiotason kaupungit ja yksiköt (STORY-114 ja STORY-115) odottavat hyväksyntää, ja EPIC-011:n kaikki storyt ovat nyt tehty. EPIC-010:stä puuttuu kuvernööri (STORY-090), ja maaherran hovi ja hukka (STORY-110) tulevat MVP:n jälkeen. Läänin jumi (TICKET-TEST-090) korjattiin STORY-111:ssä. Kantajien 8 ms:n raja mitataan oikealla GPU:lla (TICKET-TEST-082). STORY-100 (peli englanniksi) MVP:n jälkeen."
}
```

**Tarkista `backlog.json`-tiedoston `_meta`-lohko ennen kuin nojaat tikettien
tilatietoihin.** Jos leima on yli 7 päivää vanha tai `git_commit` ei vastaa
nykyistä HEADia, sano se ääneen ennen vastaamista.

Tiedostopolut Claude Code -projekteissa:

```
backlog.json                                (epicit ja storyt)
docs/plans/PLAN-NNN.json
docs/tickets/implementation/TICKET-IMPL-NNN.json
docs/tickets/testing/TICKET-TEST-NNN.json
docs/playtests/PLAYTEST-NNN.md              (Inanna, alkaen STORY-084)
```

## 12. Projektikohtaiset säännöt

### 1. Yksi maailma, yksi renderöijä, yksi kamera

**Sääntö:** Zoom tarkentaa resoluutiota samassa näkymässä. Uutta näkymää, ikkunaa tai moottoria ei avata tason vaihtuessa.
**Miksi:** Tämä on pelin ydinlupaus GlobeCiv2:sta asti, ja overlay-malli (T-GC3-007…008) rikkoisi sen.
**Käytännössä:** Tuplaklikkaus lentää kameran alueelle. Tarkempi sisältö häivytetään esiin samassa Three.js-scenessä. Tasojen omat pelit (Settlersistä Nuclear Wariin) piirtyvät samaan sceneen.
**Kiellettyä:** Uusi `Phaser.Game`, iframe tai erillinen canvas pelimaailman tasolle. Poikkeuksen voi tehdä vain osion 13 päätöksellä.

### 2. GlobeCiv2 on lähde, ei kohde

**Sääntö:** GlobeCiv2:sta ja globe-civilisationista luetaan ja kopioidaan, niihin ei kirjoiteta.
**Miksi:** GlobeCiv2 on julkaistu GitHub Pagesiin, ja vahinkomuutos rikkoisi sen.
**Käytännössä:** Kopioitu tiedosto saa alkuunsa kommentin, jossa ovat lähdepolku ja lähteen commit (GlobeCiv2: `95a77d3`).
**Kiellettyä:** Tiedostomuutos, commit tai push GlobeCiv2:n tai globe-civilisationin kansiossa.

### 3. Generoitu data on funktio, pelaajan data on tila

**Sääntö:** Maasto ja muu generoitu sisältö lasketaan funktiosta f(seed, piste pallolla, taso). Tallennetaan vain pelaajan muuttama data.
**Miksi:** Muuten 17 tason maailma ei mahdu muistiin, eivätkä tasot ja naapuriruudut pysy yhtenevinä.
**Käytännössä:** Karkean tason tekseli on lasten keskiarvo: generoidulle datalle kaistarajattu kohina, pelaajan datalle aggregointi.
**Kiellettyä:** Koko maailman generointi taulukoksi etukäteen ja `Math.random()` generoinnissa.

### 4. Esikuvapeleistä lainataan vain mekaniikat

**Sääntö:** Esikuvapeleistä (Settlers, Civilization I, III ja V sekä Nuclear War) otetaan pelimekaniikat eli säännöt ja luvut, mutta ei nimiä, tekstejä, grafiikkaa, ääniä eikä muuta aineistoa.
**Miksi:** Pelimekaniikka ei ole tekijänoikeuden suojaamaa, mutta nimet, tekstit ja aineistot ovat, ja repo on julkinen GPL-projekti.
**Käytännössä:** Yksiköt, teknologiat ja rakennukset nimetään omilla nimillä. Jokaisen lainatun luvun lähde (Freeciv, Freeserf, Unciv) kirjataan koodikommenttiin tai tikettiin. Kun luku ei tule lähteestä, se merkitään koodikommenttiin omaksi säännöksi.
**Kiellettyä:** Esikuvapelien nimien käyttö pelissä (pelissä ei lue "Civilization", "Settlers" eikä "Nuclear War") sekä tekstien, kuvien tai äänien kopiointi.

### 5. Aikaan sidottu animaatio seuraa seinäkelloa

**Sääntö:** Animaatio, jolla on kesto (lento, häivytys), etenee todellisen kuluneen ajan mukaan. Framen aika-askelta ei rajata sille.
**Miksi:** 0,1 s:n dt-raja venytti 1 s:n lennon GitHubin GPU:ttomalla ajokoneella, ja CI oli kahdesti punainen (STORY-007).
**Käytännössä:** `rig.update((now - lastFrame) / 1000)`. Mahdollinen raja kuuluu simulaatiotikkiin, ei animaatioihin. Kestoa testataan hidastetuilla frameilla.
**Kiellettyä:** Ajastettu E2E-tarkistus kiinteällä odotuksella. Odota tilaa (waitForFunction) ja mittaa kesto sivun sisältä.

### 6. Roolit pitävät rajansa

**Sääntö:** Utu ei korjaa tuotantokoodia, vaan kirjaa löydöksen testitikettiin, ja Enki korjaa sen. Nisaba ei muuta koodia eikä pelisääntöjä, vaan kirjaa sen, mitä on päätetty. Anu toteuttaa itse vain, kun hänet on kutsuttu vaikeaan bugiin. Inanna ei lue koodia eikä suunnitelmia.
**Miksi:** Testaaja, joka korjaa itse, alkaa arvioida omaa työtään, ja pelitestaaja, joka tuntee suunnitelman, ei enää näe peliä uuden pelaajan silmin.
**Käytännössä:** Roolin ylittävä havainto kirjataan ja osoitetaan oikealle roolille (osio 5).
**Kiellettyä:** Testin korjaaminen tai tuotantokoodin muuttaminen testitiketin sisällä.

### 7. Tilamuutokset kulkevat komentoina

**Sääntö:** Pelaajan ja neuvonantajien teot ovat sarjallistettavia komentoja (esimerkiksi "perusta kaupunki tähän"), eivätkä suoria muutoksia storeen. Sama siemen ja samat komennot tuottavat saman pelin.
**Miksi:** Komentolokista saadaan uusinta, bugien toisto, hauskuuden mittarit ja myöhemmin moninpelin synkronointi ilman pelilogiikan uudelleenkirjoitusta.
**Käytännössä:** Koskee uutta koodia STORY-086:sta alkaen. Vanha koodi muutetaan, kun siihen muutenkin kosketaan.
**Kiellettyä:** Uusi pelitilaa muuttava toiminto, joka ohittaa komentokerroksen.

### 8. Tallennusmuoto on versioitu

**Sääntö:** Tallennuksen rakenteen rikkova muutos nostaa `SAVE_VERSION`ia (`src/game/save.ts`). Taaksepäin yhteensopiva lisäys täydentää puuttuvan kentän oletusarvolla, ja vanhan tallennuksen lataus on testattu.
**Miksi:** Pelaajan tallennukset ovat ainoa pysyvä data, eikä niitä voi korjata palvelimelta.
**Käytännössä:** Vanha tallennus joko muunnetaan tai hylätään hallitusti ilmoituksella. Tämä korvaa pohjan migraatiokäytännön, koska palvelintietokantaa ei ole.
**Kiellettyä:** Tallennuksen rakenteen muuttaminen ilman versiota tai latautumistestiä.

## 13. Päätökset

| Päivä | Päätös | Perustelu | Kuka |
|---|---|---|---|
| 2026-10-09 | Projekti alustettiin init-project-mallilla. Oletukset johdettiin koodista ja Samin aiemmista projekteista, ja Sami vahvisti ne alla olevilla päätöksillä. | Sami pyysi CLAUDE.md:n pelin pohjalta | Linssi |
| 2026-10-09 | Tämä backlog korvaa GlobeCiv2:n kansiossa olevat T-GC3-001…012-tiketit. Vastaavuus on muistiossa `docs/infinite-zoom-tutkimus.md`, kohdassa 5. | Overlay-malli on ristiriidassa saumattoman zoomin kanssa | Linssi |
| 2026-10-09 | Phaser-overlaysta luovutaan. Kaikki zoom-tasot renderöidään Three.js:llä yhdessä näkymässä, ja GlobeCiv2:sta siirretään vain simulaatiologiikka. STORY-004 voi silti nostaa asian uudelleen esiin, jos mittaus kumoaa ratkaisun. | Overlay rikkoo ydinlupauksen "zoom vain tarkentaa resoluutiota" | Sami |
| 2026-10-09 | Zoomin hierarkia on kuutiopallo ja quadtree. 362 heksaa säilyvät pelin alueina. | Ruutu jakautuu täsmälleen neljään lapseen, ja neliöruudut vastaavat GlobeCiv2:n ruutukarttaa | Sami |
| 2026-10-09 | MVP zoomaa tasolle noin 12 (kaupunki). Kasvot ja mieliala (tasot 15–17) tulevat MVP:n jälkeen, mutta kamera- ja tarkkuusratkaisun on kestettävä kaikki 17 tasoa. | Pitää MVP:n pienenä ilman, että myöhempi laajennus vaatii kamerauudistusta | Sami |
| 2026-10-09 | Suorituskykytavoite on 60 fps työpöydällä ja 30 fps keskitason puhelimessa | Kattaa molemmat pääalustat. STORY-004 mittaa toteutuvuuden. | Sami |
| 2026-10-09 | AI:n nimi on Linssi 🔍 | Tarkentaa resoluutiota vaihtamatta näkymää | Sami |
| 2026-10-09 | Vastausprotokolla on alkuotsikko (Call #N, Confidence), ei loppuun tulevaa traileria | Sama muoto kuin `C:\Projects\CLAUDE.md`:ssä, jolloin kaikki projektit toimivat samoin | Sami |
| 2026-10-09 | Lisenssi on GPL v3 | Sami valitsi sen oletuksena ehdotetun MIT:n sijaan. Riippuvuuksien on oltava GPL v3 -yhteensopivia. | Sami |
| 2026-10-09 | Repo `github.com/SamppaFIN/GlobeCiv3` luodaan julkisena | GitHub Pagesin ilmainen julkaisu vaatii julkisen repon, ja GPL v3 edellyttää lähdekoodin saatavuutta | Sami |
| 2026-10-09 | Kaikki GlobeCiv-projektien koodi on Samin ja tekoälyn tuottamaa alusta asti, eikä siinä ole ulkopuolista koodia. LICENSE-tiedoston tekijä on Sami. | Koodin saa siirtää GlobeCiv2:sta ja globe-civilisationista GPL v3 -projektiin ilman muiden lupaa | Sami |
| 2026-10-09 | Phaser poistettiin riippuvuuksista (`npm uninstall phaser`). Build ajettiin onnistuneesti ennen ja jälkeen, ja bundle pysyi samankokoisena (542,00 kB). | Mikään tiedosto ei tuonut Phaseria, ja overlayn kanssa sen tarve poistui | Sami |
| 2026-10-09 | PLAN-001 hyväksyttiin. Vitest asennetaan jo STORY-001:ssä, ja STORY-003 lisää Playwrightin ja CI:n. | Bugikorjaus alkaa testistä, eikä CI:tä voi tehdä ennen repoa (STORY-002) | Sami |
| 2026-10-09 | PLAN-002 hyväksyttiin. Lisenssitunniste on GPL-3.0-or-later, ja ensimmäinen commit pushattiin suoraan mainiin. | FSF:n vakiomuotoilu. Repo oli tyhjä, eikä haarasuojausta vielä ole. | Sami |
| 2026-10-09 | Kehitysvaiheessa Linssi saa mergetä omat työhaaransa mainiin kysymättä. Poikkeus: haara, jonka storyn hyväksymiskriteeri kieltää mergen (STORY-004:n prototyyppi). | Nopeus. CI ajaa testit jokaisessa pushissa, ja Pages-julkaisu tehdään vain, jos testit menevät läpi. | Sami |
| 2026-10-09 | STORY-004:n prototyyppi mergetään mainiin ja julkaistaan Pagesiin sivuna spike.html. Tämä kumoaa yllä olevan poikkeuksen ja muuttaa STORY-004:n kriteeriä. Koodi pysyy kansiossa src/spike, pääpeli ei käytä sitä, ja se poistetaan, kun tuotantoversiot korvaavat sen (STORY-008). | Sami testaa puhelimella Pagesista, mikä on helpompaa kuin lähiverkko | Sami |
| 2026-10-09 | STORY-004 hyväksyttiin. Mittaus vahvistaa päätöksen luopua Phaser-overlaysta: tasot 1–17 pysyvät 60 fps:ssä sekä Intel UHD:lla että Samsung S23 Ultralla, värinä on 0,035 px ja zoom kohti kursoria 0 px. Sami ei nähnyt puhelimella hyppyjä tasojen vaihdossa. | [Tulokset](docs/spikes/STORY-004-tulokset.md) | Sami |
| 2026-10-09 | Testipuhelin on Samin Samsung Galaxy S23 Ultra, ja suorituskykytavoite on 30 fps sillä. Keskitason puhelin mitataan, jos sellainen tulee käyttöön. | S23 Ultra on lippulaivamalli, mutta Sami katsoi sen riittäväksi | Sami |
| 2026-10-09 | Kehitysvaiheessa Linssillä on täydet oikeudet: se tekee tekniset ja prosessipäätökset, hyväksyy omat suunnitelmansa, merkitsee storyt valmiiksi (hyväksyjänä "Linssi (Samin valtuutuksella)") ja mergeää mainiin. Päätökset kirjataan tähän taulukkoon, ja Sami voi avata minkä tahansa storyn tai päätöksen uudelleen. Puhelintestit tekee Sami. | Nopeus. Sami seuraa tuloksia Pagesista. | Sami |
| 2026-10-09 | Dependabotin 9 PR:ää (#1–#9) yhdistettiin yhdeksi päivitykseksi: three 0.186.1 (ja @types/three 0.186.0), zustand 5.0.15, svelte 5.57.2, vite 8.3.3, @sveltejs/vite-plugin-svelte 7.3.1, checkout v7, setup-node v6, upload-pages-artifact v5 ja deploy-pages v5. Testit, build ja työpöydän bench pysyivät ennallaan (60 fps, taso 17, värinä 0,036 px). | Erillisinä PR:inä lukitustiedosto olisi mennyt ristiin. Actionsien rikkovat muutokset (Node 24 ja piilotiedostojen pois jättäminen) eivät koske projektia. | Sami |
| 2026-10-09 | Pelimekaniikkoina käytetään aluksi Civilization I:n perusmekaniikkoja. Omat pelimekaniikat ja säännöt suunnitellaan erikseen, kun perusmoottori (EPIC-001–003) on valmis. STORY-013 ja STORY-016 muutettiin tämän mukaisiksi. | Moottori tarvitsee toimivan pelin testattavaksi ennen omaa sääntösuunnittelua | Sami |
| 2026-10-09 | STORY-003 hyväksyttiin, ja EPIC-001 on valmis. Playwrightin savutestit ajetaan CI:ssä ennen julkaisua. Ensimmäinen ajo löysi puuttuvan favicon-linkin (404), joka korjattiin. | Työnkulku: suunnitelma, testi ja hyväksyntä | Linssi (Samin valtuutuksella) |
| 2026-10-09 | STORY-005 hyväksyttiin: oma kamerarigi korvaa OrbitControlsin. Zoom kohti kursoria pätee aina, kun kursori näkee pallon zoomin jälkeen. Ulos zoomatessa pallon reunalla pallo voi kutistua kursorin alta. Järjestys jatkossa: STORY-007, sitten STORY-008. STORY-006 (tarkkuus) todennetaan vasta, kun pintaruudut ovat pääpelissä. | Tarkkuutta ei voi todentaa pääpelissä ilman pintaa | Linssi (Samin valtuutuksella) |
| 2026-10-09 | STORY-007 hyväksyttiin: tuplaklikkaus lentää heksaan, ja overlayn jäänteet on poistettu. CI oli kahdesti punainen, koska lennon kesto riippui ruudunpäivityksestä. Korjattu, ja regressiotesti lisätty (sääntö 5). | Julkaisu pysyi edellisessä vihreässä versiossa koko ajan | Linssi (Samin valtuutuksella) |
| 2026-10-09 | STORY-008 hyväksyttiin: pääpelissä on kuutiopallon pinta tasoille 0–17, ja ruutuja on 5–300. CI renderöi selaintestit pikselisuhteella 0,5, koska SwiftShader ei jaksa pintaa täydellä resoluutiolla. Järjestys: STORY-009 (maasto), sitten STORY-012 (heksarajat kolmioiden tilalle). | Sami toivoi kolmiopallon tilalle oikeaa pintaa ja heksoja | Linssi (Samin valtuutuksella) |
| 2026-10-09 | STORY-012 tehtiin ennen STORY-009:ää ja hyväksyttiin. Heksarajat piirretään pinnan shaderissa pikseleittäin ruudun paikallisissa koordinaateissa, ja kolmioverkko poistettiin. CI ajaa E2E:n yhdellä workerilla. | Sami nosti kolmiot esiin, eivätkä rajat riipu maastosta | Linssi (Samin valtuutuksella) |
| 2026-10-09 | STORY-009 hyväksyttiin: maasto on f(siemen, piste, taso), ja hienot oktaavit lasketaan pikseleittäin shaderissa. Rannikot ovat tarkkoja kaikilla tasoilla, ja värimorfi poistui. | Porrastuneet rannikot olivat suurin visuaalinen puute | Linssi (Samin valtuutuksella) |
| 2026-10-09 | Aluehierarkia: 362 valtiota, joista kussakin 7 lääniä, ja kussakin läänissä 7 kaupunkialuetta. Alueet ovat tarkasti sisäkkäisiä, ja jokaisella kerroksella on omat toimintonsa. Pelaaja valloittaa valtion lääni kerrallaan, ja vallattu valtio avaa naapurinsa. Uudet STORY-019 (läänit ja kaupunkialueet) ja STORY-020 (kerroskohtaiset toiminnot), ja STORY-016 muutettiin. Suunnitelma: docs/design/aluehierarkia.md. | Samin visio. Määrät (7 ja 7) ovat Linssin ehdotus. | Sami |
| 2026-10-09 | STORY-019 hyväksyttiin: läänit ja kaupunkialueet ovat moottorissa. Pikselishaderin kustannus pidetään kurissa aluekohtaisilla väleillä, verteksien rajavihjeillä ja oktaavien varhaisella lopetuksella. Intel UHD 56–61 fps, kun tavoite on 60. | Mittaus ennen ja jälkeen kirjattu tikettiin TICKET-TEST-010 | Linssi (Samin valtuutuksella) |
| 2026-10-09 | Pelin kulku hyväksyttiin (docs/design/pelin-kulku.md): aloitusnäyttö → Uusi peli → lento arvottuun kaupunkialueeseen. Alin taso on geodeettinen heksaruudukko (noin 61 ruutua kaupunkialuetta kohden), jossa on Civ I -maastot ja -resurssit. Kartoittamaton on sumussa, ja zoom ulos aukeaa kartoituksen myötä. | Samin visio | Sami |
| 2026-10-09 | Yksiköt toimivat autonomisesti, ja jokaisella zoom-tasolla on omat toimintonsa. Aika kulkee reaaliajassa (noin 1,5 s per päivä), ja peliä voi tauottaa ja nopeuttaa. Seuraava taso aukeaa, kun 60 % alueesta on kartoitettu (säädettävä vakio). | Samin valinnat suunnittelukysymyksiin | Sami |
| 2026-10-09 | Grafiikat ensin: Claude Design tekee ilmeen ja kuvakkeet design-brief.md:n mukaan ennen EPIC-006:n toteutusta. Uusi EPIC-006 (STORY-021–028). Simulaatio-LOD-storyt 013–015 siirtyvät MVP:n jälkeen, ja STORY-020 sulautuu STORY-026:een. | Samin pyyntö. MVP pysyy rajattuna. | Sami |
| 2026-10-09 | Civ I -luvut (maastot, tuotot ja resurssit) tulevat Freecivin civ1-sääntösarjasta (data/civ1/terrain.ruleset, GPL). Nimet ovat omia, esimerkiksi tundran resurssi on Poro ja ruohomaan Hedelmällinen maa. | Sääntö 4 ja koodaussääntö 5 | Linssi (Samin valtuutuksella) |
| 2026-10-10 | Claude Designin Kartografi-suunta (aloitusnäytön 1a) on pelin ilme. Design-paketti on kansiossa `docs/Aloitusnäyttö design directions/design_handoff_globeciv3`. Tokenit (tokens.css) siirretään shaderiin ja HUDiin sellaisinaan, ja UI noudattaa Nocturne-tyylejä. Työpöydän 1440 px -näkymät ja lopulliset SVG-kuvakkeet puuttuvat vielä. | Samin valinta | Sami |
| 2026-10-10 | Tasonavigointi: napautus valitsee alueen ja toinen napautus (tai tuplaklikkaus) sukeltaa sen sisään, jolloin näkymän taso ja näytettävä heksatyyppi vaihtuvat: planeetalla valtiot, valtiossa läänit, läänissä kaupunkialueet ja kaupunkialueessa ruudut. Uusi STORY-029 tehdään ensin, koska aloituslento (STORY-021) ja tasonäkymät (STORY-026) käyttävät samoja tasoja. | Samin pyyntö | Sami |
| 2026-10-10 | Design-paketin tasomainen heksamalli (kaupunkialue on 61 ruudun heksa, ja lääni ja valtio ovat 7 + 7 superlaatoitusta) toteutetaan pallolla geodeettisena ruudukkona samalla ikosaedrilla kuin valtiot (f = 330 = 6 × 55). Kaupunkialue on niiden ruutujen joukko, joiden keskipiste kuuluu siihen, joten ruutumäärä vaihtelee noin 61:n ympärillä. Pallon pintaa ei voi laatoittaa tarkasti 61 ruudun heksoilla. | Sääntö 1: yksi maailma | Linssi (Samin valtuutuksella) |
| 2026-10-10 | Tasomatriisin tutkimukset ja rakennukset sekä detail-näkymät 6a–6f siirtyvät MVP:n jälkeen (STORY-030). MVP:ssä jokaisella tasolla on vähintään yksi toiminto (STORY-026). Resurssit 12–18 ovat Claude Designin ehdotuksia, eivät Civ I -lukuja, ja niiden arvot tarkistetaan ennen käyttöä. | MVP pysyy rajattuna. Sääntö 4. | Linssi (Samin valtuutuksella) |
| 2026-10-10 | STORY-029 hyväksyttiin: napautus valitsee alueen, toinen napautus sukeltaa sen sisään, ja murupolun takaisin-nappi palaa tason ylös. Rajojen esiin häivytys on suhteessa näytön kokoon, joten jokainen taso näyttää täsmälleen alemman tasonsa heksat. Inter-fontti paketoidaan (@fontsource/inter, OFL-1.1), eikä Google Fontsia ladata. | Fontti ja testit eivät riipu ulkoisesta palvelusta | Linssi (Samin valtuutuksella) |
| 2026-10-10 | STORY-022 hyväksyttiin: alin karttataso on geodeettinen heksaruudukko (F = 330, 1 089 002 ruutua). Läänit ja kaupunkialueet saavat kanonisen, pinta-aloiltaan tasatun asettelun, ja kaupunkialueessa on 54–68 ruutua (p10–p90). Ruutujen kaupunkialueet lasketaan kerran taulukoksi (noin 0,4 s työpöydällä), joka on ruutujäsenyyden ainoa lähde pelilogiikalle ja shaderille. Intel UHD 58–60 fps. | Mittaukset tiketeissä TICKET-TEST-012. Aluehaku pikseleittäin (19–30 fps) hylättiin mittauksen perusteella. | Linssi (Samin valtuutuksella) |
| 2026-10-10 | Assets-kansion maastoshaderit eivät mallinna planeettaa, mutta niitä voi käyttää ruutujen pintakuvioina esirenderöityinä tekstuureina. Merishaderi on johdettu Seascape-shaderista (CC BY-NC-SA 3.0), joten Assets-kansiota ei commitoida ennen kuin vesi on kirjoitettu uudelleen. Muistio: docs/spikes/assets-maastoshaderit.md. | GPL v3 -yhteensopivuus (osio 3) | Linssi (Samin valtuutuksella) |
| 2026-10-10 | STORY-021 hyväksyttiin: peli alkaa Kartografi-aloitusnäytöstä, Uusi peli lentää siemenestä valittuun kaupunkialueeseen (1 s kääntyminen ja 2 s laskeutuminen), ja zoom ulos lukitaan kaupunkialuetasolle. Valo tulee näkymän vasemmasta yläkulmasta, joten näkyvä maailma on aina valaistu (kartta, ei yö- ja päiväpuolta). Kehitystila ?free ohittaa aloituksen ja lukon. | Design 1a ja 2a. Laskeutumispaikka oli ensin yöpuolella. | Linssi (Samin valtuutuksella) |
| 2026-10-10 | STORY-023 hyväksyttiin: ruudun maasto (11 tyyppiä) on ruudun keskipisteen funktio, resurssi on 22 %:ssa ruuduista, ja tuotot ovat Freecivin civ1-sääntösarjasta. Tyypit lasketaan laiskasti kaupunkialue kerrallaan. Kaupunkialuetasolla ruudut piirretään tokenväreillä, merkeillä, resurssimerkeillä ja musteisella rantaviivalla. | Mittaukset tiketissä TICKET-TEST-014 | Linssi (Samin valtuutuksella) |
| 2026-10-10 | STORY-024 hyväksyttiin: sumu on Kartografi-tyylinen kaikilla tasoilla. Ruututasolla sumun reuna on tarkka heksa ja kaukana kuution tahkojen sumukartan pehmeä reuna. Rajat piirretään sumun päälle kuten designissa. Aloitusnäytön pallo on designin siluetti. | Design 1a, 2a ja 2b | Linssi (Samin valtuutuksella) |
| 2026-10-10 | STORY-025 hyväksyttiin: päiväkello, autonomiset yksiköt (tiedustelijoiden moodit ja lippu, uudisasukkaan kaupunkipaikka) ja designin 2b HUD. Kaupunkialueen kehys täyttää puhelimen leveyden (vaakanäytöllä 75 % korkeudesta). Pelin kaupunkialuetasolla ei himmennetä kontekstin ulkopuolta, koska sumu kertoo jo tuntemattoman. | Design 2b | Linssi (Samin valtuutuksella) |
| 2026-10-10 | STORY-026 hyväksyttiin: tasot avautuvat kartoituksella (60 % kotiläänistä avaa läänitason, 60 % kotivaltiosta valtiotason), avautumisesta kertoo kortti 5a, ja zoom-raja kasvaa. Läänitasolla on kaupunkialueiden sirut, painotus Tutki/Asuta/Ohita ja retkikunta (6a), ja valtiotasolla läänien sirut, valtion linja ja tavoitelääni (7a). Nimet tulevat ilmansuunnasta emoalueen keskeltä ja vallitsevasta maisemasta. Pelissä pohjoinen on ylhäällä. Pystynäytöllä valtio ja lääni täyttävät leveyden, jotta 96 px:n sirut mahtuvat. | Design 5a, 6a ja 7a. Sirut menivät puhelimessa päällekkäin FILL-kehyksellä (testi toistaa). | Linssi (Samin valtuutuksella) |
| 2026-10-10 | Aikaan sidottu E2E-tarkistus mitataan sivun sisällä tapahtumien (esimerkiksi päivänvaihtojen) framejen välillä, ei kiinteästä ikkunasta. Hitaat framet eivät silloin vääristä tulosta. | Kellotesti oli punainen GitHubissa kahdesti, vaikka peli toimi (sääntö 5) | Linssi (Samin valtuutuksella) |
| 2026-10-10 | STORY-027 hyväksyttiin: noin joka 60. maaruutu on löytö (pelin siemenestä). Kun tiedustelija kartoittaa sen, peli pysähtyy löydön päivään, ja kortti 4a tarjoaa kaksi omaa löytöä: +2 ruokaa, tuotantoa tai kauppaa ruudulle, uusi tiedustelija tai näköalapaikka. Vain tiedustelijan liike tuottaa löytöjä, joten kortit eivät ketjuunnu. | Design 4a, sääntö 4 | Linssi (Samin valtuutuksella) |
| 2026-10-10 | STORY-028 hyväksyttiin, ja EPIC-006:n MVP-storyt ovat valmiit (STORY-030 on MVP:n jälkeen). Uudisasukas perustaa kaupungin merkittyyn ruutuun. Kaupunki työstää keskustaa ja yhtä ruutua asukasta kohden kahden renkaan säteeltä, ja luvut tulevat Freecivin civ1-säännöistä: asukas syö 2 ruokaa, varasto on 20 + 10 per lisäasukas, keskusta on kasteltu, Soturi maksaa 10 ja Uudisasukas 40 tuotantoa ja asukkaan. Kortti 8a avautuu myös HUDin kaupunkinapista. Yksiköiden ylläpito puuttuu vielä. | Design 8a, sääntö 4 ja koodaussääntö 5 | Linssi (Samin valtuutuksella) |
| 2026-10-10 | Yksiköiden ylläpito lisättiin Freecivin civ1-sääntöjen mukaan (despotismi on aloitushallinto): kaupunki maksaa rakentamistaan yksiköistä kolmen ilmaisen jälkeen 1 tuotannon kustakin ja uudisasukkaasta 1 ruoan, ja yksikkö, jota se ei pysty maksamaan, lähtee ennen kuin kaupunki näkee nälkää. Aloitusyksiköillä ei ole kotikaupunkia. | TICKET-TEST-019:n tunnettu puute, sääntö 4 | Linssi (Samin valtuutuksella) |
| 2026-10-10 | Aloitusnäytön planeetta on pyöritettävissä: vedettäessä tartuttu pinnan kohta pysyy osoittimen alla (kuten pelin vedossa), ja nuolinäppäimet kääntävät sitä. Hidas pyöriminen jatkuu irrotuksen jälkeen, ja tähdet pysyvät paikallaan. | Samin pyyntö | Sami |
| 2026-10-10 | Ruuduilla on pintakuviot kaupunkialuetasolla: oma vesi (merikarttojen aallonharjat) sekä Assets-shadereista siirretyt pelto, metsä ja korkokuva. Värit tulevat tokeneista, ja kuvio antaa vain valoa ja varjoa, ja jokaisessa ruudussa on oma otteensa. Kuviot lasketaan Web Workerissa, koska shaderin käännös olisi pysäyttänyt pääsäikeen noin 1,8 s:ksi. Kustannus on noin 6 % (A/B samassa istunnossa). | Sami: jos lisenssi estää, tehdään oma, kunhan jotain on. Seascape (CC BY-NC-SA) ei sovi GPL v3:een. | Sami |
| 2026-10-10 | STORY-031 hyväksyttiin (aloitusnäytön pyöritys, pintakuviot ja viimeistely: kuvioiden pehmeä esiintulo, README ja käyttämätön icons.svg pois). src/spike poistetaan vasta STORY-006:n jälkeen eikä STORY-008:n, kuten aiemmin päätettiin, koska bench-skripti ja tarkkuusmittaus käyttävät sitä. | TICKET-TEST-020 | Linssi (Samin valtuutuksella) |
| 2026-10-11 | STORY-006 hyväksyttiin, ja EPIC-002 on valmis. Pääpelin tarkkuus on mitattu tasoilla 1–17: kamerasuhteellinen projektiovirhe on enintään 0,06 px, far/near enintään 913, ja syvimmällä tasolla kaksi peräkkäistä kuvaa ovat identtiset. Logaritmista syvyyspuskuria ei tarvita. Spike, spike.html ja bench-skripti poistettiin, ja mittari on nyt tiedostossa src/globe/precision.ts. | TICKET-TEST-021 | Linssi (Samin valtuutuksella) |
| 2026-10-11 | STORY-032 hyväksyttiin: tiedustelija ehdottaa kaupunkia hyvälle paikalle (maan pistemäärän yläneljännes eli vähintään 75, paras kahden renkaan säteellä, neljän renkaan väli, enintään yksi ehdotus kymmenessä päivässä). Valinta lähettää vapaan uudisasukkaan tai pyytää pääkaupunkia rakentamaan sellaisen. Kaupungeilla on nimilaput kartalla, ja HUD kertoo kasvusta ja valmistuneista yksiköistä. | Samin palaute: pelkkä tutkiminen on tylsää, kaupunki jää taka-alalle eikä sitä löydä. Samin toive: hyvästä paikasta ehdotus. | Sami |
| 2026-10-11 | STORY-033 hyväksyttiin: uudisasukkaalla on tehtävä Asuta tai Kehitä. Kehitä-tilassa se kastelee, kaivaa ja rakentaa teitä itse kaupungin työstämille ruuduille ja kahdelle seuraavalle Freecivin civ1-luvuin (kastelu +1 ruoka 5–10 pv, kaivos +1 tai +3 tuotantoa 5–10 pv, tie +1 kauppa 2 pv). Tiet eivät vielä nopeuta liikettä. Kaupunki rakentaa soturin jälkeen uudisasukkaita (oma sääntö: Freecivissä rakennus toistuu, ja yksin jätetty kaupunki rakensi sotureita, kunnes ylläpito vei kaiken tuotannon). | Samin palaute: kaupungin rakentaminen jää taka-alalle. Sami antoi jatkon Linssin valittavaksi. | Linssi (Samin valtuutuksella) |
| 2026-10-11 | STORY-034 hyväksyttiin: rosvot. Päivästä 60 alkaen rosvoja nousee 5–8 ruudun päässä kaupungista keskimäärin kerran 30 päivässä kaupunkia kohden (Freecivin barbaarisäännöt), ja ne marssivat kaupunkiin. Ensimmäinen havainto pysäyttää pelin kortilla (Rakenna soturi / Luota puolustukseen). Taistelu käydään civ1-luvuin: rosvon voima 2 vastaan soturin 1 × maasto × 1,5, ja yksi kierros ratkaisee. Omat yksinkertaistukset: yksi 1–2 rosvon joukko kerrallaan (Freecivissä 2–4 ja johtaja), vain soturit puolustavat, ja ilman puolustajaa rosvot ryöstävät kaupungin (varastot ja asukas yli koon 1) eivätkä valtaa sitä. | Sotureilla ei ollut tehtävää, eikä pelissä ollut panoksia. Linssin ehdotus, Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-12 | Pelin tuntuma: Kartografi-kartta säilyy, ja Samin shader-gallerian tunnelma tulee kosketukseen ja hetkiin (STORY-035, hyväksytty). Painallus aloitusnäytöllä tai pelissä avaruudessa luo painovoimakaivon, joka kiertää tähdet sisään ja kerää osoittimen alle hehkun. Uusi kaupunki, löytö, rosvot, taistelu, tason avautuminen ja maanparannus lähettävät ruudultaan hehkuvan pulssin. Vähennetyllä liikkeellä vain hehku näkyy. Shaderit ovat omia, sillä gallerian koodin alkuperä on tuntematon. | Sami: pelin pitää tuntua gallerialta joka kerta. Vaihtoehdoista (kosketus ja hetket, vain aloitusnäyttö tai koko ilme) Sami valitsi kosketuksen ja hetket. | Sami |
| 2026-10-12 | STORY-036 hyväksyttiin: peli tallentuu itsestään IndexedDB:hen (10 s välein, kun päivä on vaihtunut, ja aina kun sivu menee taustalle). Aloitusnäyttö tarjoaa Jatka-napin, ja Uusi peli kysyy ennen kuin korvaa tallennuksen. Tallennuspaikkoja on yksi. Tallennus tarkistetaan kenttä kentältä ennen käyttöä (tietoturvasääntö 5), eikä virheellistä tallennusta tarjota. | Puhelin sulkee taustalle jääneitä välilehtiä, ja peli katosi. Tallennus oli suunnitelmissa (osio 4, storage). | Linssi (Samin valtuutuksella) |
| 2026-10-12 | STORY-037 hyväksyttiin: löydöt eivät enää pysäytä peliä. Ne odottavat HUDin Löytö odottaa -pillerissä, ja kortti pysäyttää pelin vain avattuna (Myöhemmin säilyttää löydön). Tämä muuttaa STORY-027:n tapaa, jossa löytö pysäytti pelin heti. Kaupunkiehdotukset ja rosvot pysäyttävät pelin yhä. Kaupunkikortti näyttää rakennukset valintana hintoineen, tarkoituksineen ja valmistumisaikoineen, ja Vaihda-nappi poistui. | Samin pelitesti: monella tiedustelijalla löytö oli aina kesken eikä kaupunkia päässyt hoitamaan, ja oli epäselvää, mitä kaupunki voi rakentaa. | Sami |
| 2026-10-12 | STORY-038 hyväksyttiin: kauppa tulee kassaan kultana (oma: kaikki kauppa on kultaa, kunnes tiede tulee peliin), ja aloituskulta on 50. Kaupunki voi rakentaa viljavaraston, muurin ja torin Freecivin civ1-luvuin (hinta, ylläpito ja vaikutus) ja ostaa rakentamisen Freecivin hinnalla. Kun kulta loppuu, kallein rakennus myydään. Teknologioita ei vielä vaadita. Kasvu siirtää ruokalaatikon ylijäämän kuten Freecivissä. | Kaupungin rakentaminen jäi taka-alalle, ja kauppa ei tehnyt mitään. Linssin valinta, Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-12 | STORY-039 hyväksyttiin: kaupunkikortti selittää kasvun (ruoan kulku ja keinot) ja antaa painotuksen Ruoka/Tasapaino/Tuotanto. Kaupungin alue kasvaa koon mukana (1 rengas koossa 1, 2 koossa 2–4, 3 koosta 5, oma sääntö) ja näkyy rajana. Työstettyjen ruutujen tuotot näkyvät kartalla. Soturin tai rakennuksen jälkeen kaupunki tekee tuotannosta kultaa (Freecivin classic Coinage, "Kultaa"); tämä kumoaa STORY-033:n säännön "soturin jälkeen uudisasukas", joka teki kasvuansan. | Samin pelitesti: kaupunki ei kasvanut eikä keinoja ymmärtänyt; Sami halusi nähdä rajojen kasvavan ja mitä kansalaiset keräävät. | Linssi (Samin valtuutuksella) |
| 2026-10-12 | STORY-040 hyväksyttiin: tiede. Verokanta (30, 50 tai 70 %, alussa 50) jakaa kaupan kullaksi ja tieteeksi, ja tiede tuo Freecivin civ1-keksintöjä, joista pelissä on toistaiseksi ne, jotka avaavat jotain: Aakkoset, Pronssityö, Keramiikka, Muuraus, Rahatalous ja Kirjoitus. Hinta on 10 × (tunnetut + 1). Rakennukset vaativat keksintönsä, ja kirjasto (+50 % tiedettä) tuli peliin. Kaupungin keskusruudussa on tie kuten Freecivin civ1:ssä. Aloituskulta on edelleen Freecivin oletus 50, vaikka civ1-sääntöjoukon oma asetus on 0. | Pitkän aikavälin tavoitteet; kauppa ei tuottanut kuin kultaa. Linssin ehdotus, Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-12 | STORY-041 hyväksyttiin: kymmenen tavoitteen ketju ohjaa peliä yksi tavoite kerrallaan, ja jokainen saavutettu tavoite antaa kultaa (oma suunnittelu). Tavoite näkyy yläpaneelissa, ja napautus kertoo vihjeen. | Pelkkä tutkiminen tuntui tylsältä, eikä pelissä ollut suuntaa. Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-12 | STORY-042 hyväksyttiin: yläpaneelin luettelonappi avaa kaupunkien ja yksiköiden luettelon, josta pääsee kaupunkikorttiin ja yksikköön. Sami: pelaaminen vaatii myöhemmin isomman uudistuksen, mutta nyt toteutetaan peruspeli (avoin kysymys 11). | Samin palaute: rakennusten ja yksiköiden hallinta on hankalaa. | Sami |
| 2026-10-12 | STORY-043 hyväksyttiin: Pronssityö avaa Falangin (Freeciv civ1: 20 tuotantoa, puolustus 2). Rosvoja vastaan paras puolustaja taistelee ja kaatuu ensin. Lisäksi CI ohittaa pushit, jotka muuttavat vain kirjauksia (docs, CLAUDE.md, backlog.json). | Peruspeli: Pronssityölle oma hyöty ja parempi puolustus. Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-12 | STORY-044 hyväksyttiin: tyytyväisyys Freecivin civ1-luvuin. Despotismissa neljä asukasta on tyytyväisiä, temppeli (Hautajaisriitit) ja jokainen kaupungin sotilas rauhoittavat yhden, ja tyytymättömät pysäyttävät kaupungin (ei ylijäämää, kultaa eikä tiedettä). Ylellisyyttä ei vielä ole. | Peruspeli: Civ I:n kasvun raja. Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-12 | STORY-045 hyväksyttiin: ihmeet Kolossi, Riippuvat puutarhat ja Suuri muuri Freecivin civ1-luvuin, kukin kerran pelissä. Puutarhojen myötä onnellinen asukas painaa tyytymättömän. | Peruspeli: pitkän aikavälin rakennustavoitteet. Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-13 | STORY-046 hyväksyttiin: ylellisyys on kolmas kauppaosuus (0–30 %), ja se tekee asukkaista onnellisia Freecivin civ1-sääntöjen mukaan ennen temppeliä ja sotilaita. Tori antaa +50 %. | Peruspeli: isot kaupungit pysyvät tyytyväisinä. Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-13 | STORY-047 hyväksyttiin: hallitusmuodot Freecivin civ1-säännöin. Itsevaltiudessa ruudun yli 2:n tuotosta menee yksi, Monarkia-tutkimus avaa vallankumouksen (1–5 päivää anarkiaa, kaikki kauppa ylellisyyteen), ja Monarkiassa ruudut tuottavat täysin mutta yksiköt maksavat ylläpitoa alusta asti. Korruptio puuttuu vielä. | Peruspeli. Itsevaltius hidastaa alkukasvua, mikä on Samin pelitestissä tarkistettava. | Linssi (Samin valtuutuksella) |
| 2026-10-13 | STORY-048 hyväksyttiin: luettelon kolmas välilehti Talous kertoo kassan, tulot ja menot, ruoan, tuotannon, kaupan jaon, työstetyt erikoisresurssit ja jokaisen kaupungin päivän. Kaupunki- ja yksikkölista olivat jo luettelossa (STORY-042). | Samin pyyntö: kaupunkilista, ukkelilista ja ekonomiatilasto. | Linssi (Samin valtuutuksella) |
| 2026-10-13 | STORY-049 hyväksyttiin: jokaisella karttatasolla on oma neuvonantaja, joka hoitaa tason puolestasi, ja Oma ohjaus jättää sen pelaajalle. Kaupunkialuetasolla valitaan Kasvattaja, Kartoittaja tai Vartija; kaupunkitason "tutkiminen" on kartoitusta, ja tiede kuuluu valtion neuvonantajalle. Läänin (STORY-050) ja valtion (STORY-051) neuvonantajat seuraavat. | Samin pyyntö ja valinta (Kartoitus) | Sami |
| 2026-10-13 | STORY-050 hyväksyttiin: läänitasolla valitaan Asuttaja, Tutkimusmatkailija tai Vartija. Ylemmän tason neuvonantaja menee edelle: läänin rakennukset ja retkikunnat ennen kaupunkitason. | Samin valinta | Sami |
| 2026-10-13 | STORY-051 hyväksyttiin: valtiotasolla valitaan Laajentaja, Oppinut tai Kenraali, jotka hoitavat tieteen, verot, valtion linjan, vallankumouksen Monarkiaan, ylellisyyden ja tavoiteläänin. Neuvonantajat ovat nyt kaupunkialueella, läänissä ja valtiossa; planeettatasolla ei vielä ole toimintoja. | Samin pyyntö ja valinnat | Sami |
| 2026-10-13 | STORY-052 hyväksyttiin: rauniot ovat noin joka 180. maaruudulla ja antavat palkintonsa heti Freecivin majojen tapaan (kulta, keksintö, sotilas, harvoin tiedustelija), eikä pelaaja valitse. Löytökortti ja -pilleri poistuivat, mikä kumoaa STORY-027:n ja STORY-037:n valinnan. Tiede-pilleri näkyy aina, kun on kaupunki. | Samin pelitesti: liikaa raunioita ja hälinää, tiede-nappia ei löytynyt | Sami |
| 2026-10-13 | STORY-016 hyväksyttiin: lääni on hallussa, kun siinä on pelaajan kaupunki, ja valtio on vallattu, kun kaikki sen seitsemän lääniä ovat hallussa. Kotivaltion valtaus avaa planeettatason ja naapurivaltiot; muut valtiot ovat lukossa tiedustelijoilta, lipulta ja kaupunkipaikoilta. Avautuminen näkyy siruissa ja mittarissa tekstinä. | Samin valinta (kaupunki läänissä) | Sami |
| 2026-10-13 | STORY-053 hyväksyttiin: pelin planeettataso pysähtyy tasorajan yli niin, että avoimien valtioiden sirut mahtuvat, ja puhelimella päällekkäiset sirut levitetään kotivaltiosta poispäin. Avautumiskortti on sirujen päällä (sirut veivät sen napautukset puhelimella). | STORY-016:n tunnettu puute ja puhelinajossa löytynyt vika | Linssi (Samin valtuutuksella) |
| 2026-10-13 | STORY-054 hyväksyttiin: kaupunki ei kasva yli koon 10 ilman vesijohtoa (Freeciv civ1), ja Rakentaminen avaa vesijohdon ja areenan (kolme tyytyväiseksi). | Peruspeli: Civ I:n kasvun raja. Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-13 | STORY-055 hyväksyttiin: kaupunkialuetasolla heksan napautus avaa kortin siitä, mitä heksa sisältää (maasto, resurssi, tuotto, parannukset, kaupunki, yksiköt, kulku). Valittu uudisasukas valitsee yhä paikkansa napautuksella. | Samin pyyntö | Sami |
| 2026-10-13 | STORY-056 hyväksyttiin: tavoiteketju jatkuu kolmen kaupungin jälkeen kuudella tavoitteella kotivaltion valtaukseen asti (neuvonantaja, valtion kartoitus, monarkia, neljä lääniä, vesijohto, valtaus). | Pelissä ei ollut suuntaa kolmen kaupungin jälkeen. Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-13 | STORY-057 hyväksyttiin: planeettatasolla valitaan kohdevaltio, ja neuvonantajina ovat Valloittaja, Löytöretkeilijä ja Linnoittaja. Jokaisella karttatasolla on nyt oma neuvonantaja. | Samin pyyntö (STORY-049) | Linssi (Samin valtuutuksella) |
| 2026-10-13 | STORY-058 hyväksyttiin: lääni, jossa ei ole maata, lasketaan hallussa olevaksi. Mittauksessa kahdella siemenellä kahdestatoista kotivaltiossa oli merilääni, joka olisi estänyt valtauksen. Saarellinen lääni jää laivojen varaan. | Pelin pysäyttävä vika STORY-016:ssa | Linssi (Samin valtuutuksella) |
| 2026-10-13 | STORY-059 hyväksyttiin: Kartanteko antaa yksiköiden kulkea rannikkovesillä päivässä ruutu (Freeciv civ1 trireemin säännöin, mutta laivaa ei rakenneta), joten saaret ja veden takainen maa ovat saavutettavissa. | STORY-058:n avoin kysymys | Linssi (Samin valtuutuksella) |
| 2026-10-19 | STORY-060 hyväksyttiin: pitkä testipeli neuvonantajilla löysi viisi jumia (odottava paikka, maan kehitys, tiedustelijoiden ajautuminen, paikkatarjoukset, levottomuus) ja toistuvat kaupunkinimet; kaikki korjattiin, ja peli valtaa nyt kotivaltion noin 680 päivässä. Kaupunkimäärän kasvaessa levottomuus yleistyy (STORY-061). | Pitkän pelin löydökset. Sami: jatka. | Linssi (Samin valtuutuksella) |
| 2026-10-19 | STORY-061 hyväksyttiin: kaupungit ottavat päivittäin niin vähän viihdyttäjiä kuin levottomuuden välttämiseen tarvitaan (Freeciv civ1: 2 ylellisyyttä). Pitkässä pelissä levottomuuden kierre ja tyhjä kassa poistuivat. | STORY-060:n pitkän pelin löydös | Linssi (Samin valtuutuksella) |
| 2026-10-19 | STORY-062 hyväksyttiin: myöhäisen pelin frame ei enää pakota asettelua (sirut, laput ja paneelien reunat), ja pääsäie on 60 % joutilas, kun se oli 24 %. Planeettatason pudonneet framet ovat GPU-puolella ja mitataan oikealla GPU:lla (avoin kysymys 9). | Mittaus pitkästä pelistä (koodaussääntö 6) | Linssi (Samin valtuutuksella) |
| 2026-10-19 | Vastustajat (Sami): kaikki kolme lajia eli kaupunkivaltiot, paimentolaiset ja tekoälysivilisaatiot, ja hyökkäykset käynnistää vain neuvonantaja (valtiotasolla Kenraali, planeettatasolla Valloittaja). STORY-063 hyväksyttiin: kotivaltion ja vallattujen valtioiden naapurivaltioissa on 2–4 kaupunkivaltiota siemenestä (oma sääntö, Civ I:ssä niitä ei ole), ne näkyvät kartoitettuina, ja niiden viereen ei voi perustaa kaupunkia. Haku tehdään 3 ms:n paloissa framea kohden. Seuraavaksi hyökkäysyksiköt (STORY-064) ja sotaretket (STORY-065). | Sami: vastustajat, kaikki lajit, vain neuvonantaja, vain naapurivaltioissa | Sami |
| 2026-10-19 | STORY-064 hyväksyttiin: Kenraali valtaa kaupunkivaltioita. Ratsastus, Rautatyö, Pyörä ja Matematiikka avaavat Ratsumiehen, Miekkamiehen, Sotavaunut ja Katapultin (Freeciv civ1: Cavalry, Legion, Chariot ja Catapult). Taistelu on Freecivin yksi kierros A/(A+D). Kenraali etsii kohteen tiedustelijoilla, rakennuttaa ja ostaa kolmessa lähimmässä kaupungissa joukon, joka odotusarvoisesti riittää (enintään 10), marssittaa sen lähimpään kaupunkivaltioon avoimessa valtiossa ja valtaa sen. Vallattu kaupunki menettää asukkaan, ja koon 1 kaupunki tuhoutuu (Freeciv). Omat yksinkertaistukset: kaikki liikkuvat ruudun päivässä, ja kaatuneet puolustajat palaavat yksi kymmenessä päivässä. | Sami: hyökkäykset vain neuvonantajan kautta | Linssi (Samin valtuutuksella) |
| 2026-10-19 | STORY-065 hyväksyttiin: kaupunkia ei perusteta paikkaan, jossa keskus ja sen paras naapuri tuottavat alle 3 ruokaa (oma sääntö Freecivin kaupunginhallinnan ruoan ylijäämän 1 mukaan). Pitkässä pelissä kultavuoret nostivat ruoattoman vuoriston paikkapisteen rajan yli, ja kaupungit jäivät kokoon 1. Kaupunkivaltioiden paikat voivat muuttua, koska niitä ei tallenneta. | Pitkän pelin diagnostiikka | Linssi (Samin valtuutuksella) |
| 2026-10-19 | STORY-066 hyväksyttiin: kotivaltion ja vallattujen valtioiden naapurivaltioissa on kussakin paimentolaisheimo, jonka leiri siirtyy 40 päivän välein. Päivästä 120 heimo lähettää Freecivin barbaarien kokoisen joukon (2–4 ratsumiestä, päivästä 300 miekkamiehiä) lähimpään kaupunkiin 12 ruudun säteellä. Kenraali voi hajottaa heimon, joka maksaa 100 kultaa lunnaita (Freeciv). Samalla korjattiin STORY-064:n vika: riittävä joukko lähtee suoraan kohteeseen. | Sami: vastustajista kaikki kolme lajia | Linssi (Samin valtuutuksella) |
| 2026-10-20 | STORY-067 hyväksyttiin: resurssimerkit ovat tuottonsa värisiä (ruoka, tuotanto ja kauppa), ja kartan napautus avaa joka tasolla oman kortin: kaupunkialuetasolla heksan, läänitasolla kaupunkialueen, valtiotasolla läänin ja planeetalla valtion. Siru vain valitsee, ja toinen napautus sukeltaa. Samalla Sami valitsi tekoälysivilisaatioiksi kilpailijat kauempana: 2–3 tekoälyä aloittaa kahden valtion päästä ja kasvaa pelaajan säännöin, ja niiden Kenraali hyökkää rajojen kohdatessa (STORY-068 ja STORY-069). | Sami: resurssit värittömiä, ja popup joka tasolla (valinta: joka tasolla oma) | Sami |
| 2026-10-20 | STORY-068 hyväksyttiin: 2–3 kilpailijaa (Pohjola, Tapiola ja Ahtola) aloittaa kahden askeleen päässä kotivaltiosta olevista maavaltioista, ja niiden kaupungit kasvavat ja rakentavat pelaajan Freecivin säännöin oman yksinkertaisen tekoälyn ohjaamina (sotilas, uudisasukkaita enintään kahdeksaan kaupunkiin, sitten kultaa). Kilpailijat näkyvät kartoitettuina omissa väreissään, ja niiden kaupunkien väli pidetään pelaajan kaupunkeihin ja kaupunkivaltioihin. Seuraavaksi sodat (STORY-069). | Sami: kilpailijat kauempana | Linssi (Samin valtuutuksella) |
| 2026-10-20 | Uusi suunta (Sami, avoin kysymys 11): Settlers-testin (ystävän työ, lupa Samin mukaan) korkeuserot ja rakennukset ovat kaupunkitaso, ja pelaaja sijoittaa rakennukset. Uusi alku: kaupungin alkupaikaksi arvotaan monipuolinen maasto, jossa on yksi erikoisresurssi, rakennuksia on muutama, kaikki hoituu kuvernööreillä (nykyiset Kasvattaja, Kartoittaja ja Vartija), ja tiedustelija tai uudisasukas avaa seuraavan kartan. Kansa tutkii alkuresurssin ja näkee sen lajin kartalla, resursseja paljastuu läänitasolla, ja uuden resurssin asuttaminen antaa sen rakennuksen, joka avaa tutkimuksen, yksikön tai bonuksen. Suunnitelma: docs/design/kaupunkitaso.md. STORY-069 hyväksyttiin: lähellä kaupunkia sen kolme rengasta nousevat korkeuseroiksi (maa nousee 0,6 s:ssa) fasetoiduin pinnoin, valoin ja varjoin, puin, kivin, taloin ja rakennuksin. Toteutus on omaa koodia Settlersin tekniikalla. | Sami: kaupunkitaso, sijoitus, uusi alku, kuvernöörit ja resurssit | Sami |
| 2026-10-20 | STORY-070 hyväksyttiin: uusi peli lentää valmiiseen pääkaupunkiin kaupunkitasolle monipuoliseen alkupaikkaan, jossa on yksi erikoisresurssi. Ensin rakennetaan maaston rakennus (Kalastamo, Saha, Louhos tai Pelto; Samin valinta, omat säännöt: 30 tuotantoa, +1 ruoka tai tuotanto), sitten yksiköt avautuvat (Sami: aloitusyksiköt vasta ensimmäisen rakennuksen jälkeen), ja ensimmäinen tiedustelija tai uudisasukas avaa kaupunkialuetason. Kuvernööreinä ovat Kasvattaja, Kartoittaja ja Vartija. Vanha alku on kehitystilassa ?classic mekaniikan testejä varten. | Sami: alkuanimaatio kaupunkitasolle, aloitusyksiköt rakennuksen jälkeen, maaston rakennukset | Sami |
| 2026-10-20 | STORY-071 hyväksyttiin: kuvernööri sijoittaa jokaisen rakennuksen kaupungin kahden renkaan maaruudulle sen parhaaseen paikkaan, ja pelaaja siirtää rakennusta kaupunkitasolla ruudun kortin Siirrä-napista merkittyyn ruutuun. Korkeus antaa bonuksen (omat luvut): ylhäällä temppeli rauhoittaa yhden lisää ja kirjasto antaa +1 tiedettä, alhaalla pelto ja viljavarasto antavat +1 ruokaa ja tori +1 kauppaa, ja vuorella louhos +1 tuotantoa. Vuorelle ei rakenneta muuta kuin louhos. Samalla korjattiin STORY-070:n vika: ilman yksiköitä ruudun napautus ei avannut korttia. | Sami: korkeus antaa bonuksen, ylhäällä ja alhaalla, kuvernööri sijoittaa ja pelaaja siirtää | Sami |
| 2026-10-20 | STORY-072 hyväksyttiin: erikoisresurssin laji tulee tutkimuskohteeksi, kun se löytyy kartalta, ja tutkimus maksaa 10 tiedettä. Ennen tutkimusta resurssi on harmaa ?-merkki eikä tuota, ja tutkimus paljastaa sen kaikkialla (Samin valinta). Kansa tutkii itse: kun mitään ei ole valittu, kohteeksi tulee löydetty laji, ja jokainen kaupunki antaa sen tutkimukseen tieteen päivässä (oma). Resurssit avaavat keksintöjä (Samin valinta, omat parit): Hevoset Ratsastuksen ja Pyörän, Hiili Rautatyön, Kulta tai Jalokivet Rahatalouden ja Kala Kartanteon. Vanha alku ja aiemmat tallennukset tuntevat kaikki lajit. | Sami: resurssit avaavat keksintöjä, tuntematon merkki | Sami |
| 2026-11-19 | Uusi claude.ai-projekti "Globe Civ 3.0" alustettiin uudelleen haastattelulla. Mallit nimettiin anunnakki-teemalla: Anu ✴️ (Fable 5.2, arkkitehti), Enki 🌊 (Opus 5.5, pääkehittäjä), Utu ☀️ (Sonnet 5.5, testaaja), Nisaba 📜 (Haiku 5.5, kirjuri) ja Inanna 🦁 (Sonnet 5.5, sokea pelitestaaja, kutsutaan nimellä). Linssi jää eläkkeelle, ja sen nimellä tehdyt rivit jäävät historiaksi. | Sami: uudet nimet anunnakki-teemalla, jokaiselle mallille oma rooli, ja tekoälytestaaja, joka testaa, onko pelaaminen kivaa | Sami |
| 2026-11-19 | Organisaatio on Infinite, ja tekijärivi on "Copyright (C) 2026 Sami Räisänen / Infinite". Tämä korvaa 2026-10-09 päätöksen, jonka mukaan tekijänä on pelkkä Sami (avoin kysymys 4). | Sami: "mennään nyt Infinitellä". Rivi toimii, vaikka Infinite ei olisi rekisteröity yritys. | Sami |
| 2026-11-19 | GPL v3 pysyy, vaikka pohjan oletus organisaatiolle olisi Proprietary. | Kaikki versiot committiin 37767a6 asti on jo julkaistu GPL v3:lla, ja säännöt tulevat GPL-lisensoidusta Freecivistä | Sami |
| 2026-11-19 | Response Protocol: otsikkoriville vastaajan nimi ja ikoni, ja lohkon viimeiseksi riviksi 🃏 JOKERI. | Sami: jokeri on tärkeä palautekanava mallilta Samille. Viisi roolia, joten vastaajan pitää näkyä. | Sami |
| 2026-11-19 | Projektisääntöihin tulivat sääntö 6 (roolit pitävät rajansa) ja sääntö 7 (tilamuutokset kulkevat komentoina). Sääntö 4 laajeni kaikkiin esikuvapeleihin, ja omat luvut merkitään koodikommenttiin omiksi. Vaiheesta 12 tuli sääntö 8 (tallennusmuoto on versioitu). | Neljä mallia ja pelitestaaja; moninpelivalmius; IndexedDB-tallennukset | Sami |
| 2026-11-19 | **Pelattavuuden uudistus (avoin kysymys 11):** jokainen zoom-taso on oma pelinsä. Kaupunki on Settlers, kaupunkialue Civilization I, lääni Civilization III, valtio Civilization V ja planeetta Nuclear War. Pelaaja aloittaa alimmalta tasolta ja näkee nousunsa. Kun taso on pelattu, seuraava aukeaa, ja alempi taso jatkaa neuvonantajien varassa. Ylempi taso käsittelee alemman tason valmiita tuotoksia kokonaisuuksina (esimerkiksi asuttaa valmiita settlementtejä). Kukin järjestelmä kuuluu vain omalle tasolleen. | Sami: peli muuttuu heti liian nopeasti sekavaksi, ja pelaajan pitää nähdä nousu joka tasolla. Civ-versioiden jako välitasoille oli Enkin ehdotus, jonka Sami hyväksyi. | Sami |
| 2026-11-19 | Svelte poistetaan riippuvuuksista (STORY-080). | Asennettu, mutta .svelte-tiedostoja on 0. Käyttämätön riippuvuus tuottaa vain Dependabot-PR:iä. | Sami |
| 2026-11-19 | Moninpeli kavereita vastaan palvelimen kautta, ilman puhelinnumeroa, MVP:n jälkeen. Kokoluokka pysyy Pienenä. Pääsäikeen JS-ajalle tavoite enintään 8 ms framessa myöhäisessä pelissä. | Sami: alussa yksi pelaaja, myöhemmin kavereita vastaan palvelimen kautta. Puhelinnumero ei ole tarpeen. | Sami |
| 2026-11-19 | Tietoturva: `.env` ja `.env.*` lisätään `.gitignore`-tiedostoon, CI ajaa `npm audit --omit=dev --audit-level=high`, ja TypeScript 7 (major) saa oman storyn. Moninpelin tietoturva (anonyymi istunto ja kutsulinkki, palvelinpuolen validointi, GDPR ja haarasuojaus) käsitellään moninpeli-epicissä. | `.env` puuttui `.gitignore`-tiedostosta; Dependabotilla oli kuusi avointa haaraa | Sami |
| 2026-11-19 | Testaukseen tulivat autopilottitestit hauskuuden mittareineen ja Inannan pelitestaus. Ensimmäinen Inannan työ on lähtötason pelitesti nykyisestä pelistä ennen yhtään muutosta. | Sami: tarvitaan tekoälytestaaja, joka testaa, onko pelaaminen kivaa. Ensin mitataan, missä peli muuttuu sekavaksi, ja vasta sitten korjataan. | Sami |
| 2026-11-19 | MVP: pelaaja nousee kaupunkitasolta valtiotasolle (EPIC-007–011, 18 storya). Planeettataso ja moninpeli tulevat MVP:n jälkeen. STORY-014 ja STORY-017 siirtyivät EPIC-009:ään uudella sisällöllä. STORY-020 sulautui STORY-017:ään ja STORY-030 jäi uuden vision alle, joten molemmat poistettiin backlogista (skeemassa ei ole tilaa "peruttu"). STORY-010, 011, 013, 015 ja 018 jäävät MVP:n jälkeiseen backlogiin. | Uusi pelisuunta | Sami |
| 2026-11-19 | backlog.json sisältää jatkossa vain osat `_meta`, `project`, `epics` ja `stories`. Suunnitelmat ja tiketit ovat omina tiedostoinaan kansioissa `docs/plans` ja `docs/tickets` (63 + 63 + 63, tarkistettu samoiksi kuin backlogissa), ja storyjen `linked`-kentät viittaavat niihin. | Täysi tiedosto oli noin 600 kt, mikä on liian raskas project knowledgeen. Skeema sallii tämän (plans ja tiketit eivät ole pakollisia). | Enki (Sami vahvistaa) |
| 2026-11-19 | STORY-079 tehtiin alustuksen yhteydessä: storyt 073–078 kirjattiin backlogiin tilaan `review` commit-viestien ja suunnitelmien (`docs/design/kaupunkitaso.md` ja `diplomatia.md`) perusteella. Niiltä puuttuvat suunnitelmat, toteutus- ja testitiketit sekä Samin hyväksyntä. | Ilman tätä `_meta.git_commit` olisi väittänyt backlogin vastaavan HEADia, vaikka kuusi mergettyä storya puuttui | Enki |
| 2026-11-19 | Linssin kehitysvaiheen valtuutus (2026-10-09) siirtyy Enkille: Enki hyväksyy S- ja M-kokoisten chore-storyjen suunnitelmat itse ja mergeää omat haaransa mainiin. Storyn merkitsee `done`-tilaan kuitenkin vain Sami (osio 10, sääntö 5), joten Enkin valmiit storyt jäävät tilaan `review`. | Sami: "voitko suoraan aloittaa koodaamisen githubiin". Uusintahaastattelun testaussääntö kumoaa vanhan valtuutuksen kohdan "merkitsee storyt valmiiksi". | Enki (Sami vahvistaa) |
| 2026-11-19 | **Tasotikkaiden nousuehdot (STORY-087):** taso nousee alemman tason valmiilla tuotoksilla. Kaupunki avaa kaupunkialueen rakennuksella ja ensimmäisellä tiedustelijalla tai uudisasukkaalla, kaupunkialue läänin kolmella kaupungilla, lääni valtion neljällä kotivaltion läänillä ja valtio planeetan kaikilla seitsemällä. Kartoitus ei enää avaa tasoja. Tasotavoite korvaa 16 tavoitteen ketjun: yläpaneelissa on yksi tavoite ja sen laskuri, ja nousu antaa kultaa (30, 60, 80 ja 150) ja pysäyttää pelin kortilla, joka kertoo, mitä aukesi. Luvut ovat omia, ja ne kalibroidaan autopilotilla ja pelitestillä. | Enkin ehdotus, Sami valitsi molemmat suositellut vaihtoehdot. PLAYTEST-001:n korjaus 2: yksi tavoite kerrallaan. | Sami |
| 2026-11-19 | **Peli on neuvonantajien simulaatio (STORY-096):** pelaaja ohjaa neuvonantajia, ja kansa toteuttaa ja rakentaa. Uusi peli tervehtii tervetulokortilla, ja sen jälkeen tason kolme neuvonantajaa tulevat isoina kortteina ja lyhyt HUD-kierros. Oletuksena näkyvät vain tavoite, aika ja neuvonantaja. Ohjaan itse on neuvonantajakortin piilotettu neljäs valinta, ja se tuo kaikki valikot esiin. | Sami: kaikki valikot hyppäävät silmille, tarvitaan onboarding, 3 perusvalintaa joka kerrokselle. Vaihtoehdoista Sami valitsi tervetulon ja kierroksen molemmat, vain olennaisen ja piilotetun Ohjaan itse -valinnan. | Sami |
| 2026-11-19 | **Tasojen sisältö ja aikakaudet:** jokaisella tasolla on omat rakennukset, yksiköt, politiikka ja uskonto, jotka vaikuttavat juuri sen tason toimintoihin, ja jokainen aikakausi avaa tasoille eri toimintoja. Ydinaseet tulevat vasta pitkälle kehittyneessä pelissä, ja diplomatia tulee ennen niitä. Joka tasolle tulee paneeli, jossa ovat alueen nimi, pikatoiminnot ja laajennettava infografiikka, ja kaupunkilappuihin pienet tiedot ja pikatoiminnot. Ydinsotataso kokeillaan välissä testilinkistä. Järjestys on Enkin: STORY-096, STORY-099 (suunnitelma), STORY-098 ja STORY-097. | Samin visio 2026-11-19: "iso kokonaisuus, tee siinä järjestyksessä kuin parhaaksi näät" | Sami |
| 2026-11-19 | STORY-098 tehtiin (tila `review`): yläpaneelin mittaririvi kertoo tason ja alueen nimen, ja napautus tai näppäin i avaa infografiikan (asukkaat, tuotanto, kauppa ja tiede, aikakausi, tiedot ja pikatoiminnot). Kaupunkilapussa on lähellä pieni rivi, ensimmäinen napautus avaa pikapaneelin ja toinen kaupunkikortin. Ostaminen on komento. Aikakausi on oma sääntö: Rautatyö avaa rauta-ajan, kunnes Sami päättää aikakauden ehdon. | Oma rivi vei puhelimella 31 % näytöstä, kun STORY-025:n raja on 28 %. Kaksi napautusta on pelin tapa kartan alueissa. | Enki (Sami vahvistaa) |
| 2026-11-19 | Peli tarvitsee englanninkielisen version: kielivalinta suomi/englanti (STORY-100, EPIC-005) MVP:n jälkeen. | Sami: "tarvitaan myös englanninkielinen versio". Tekstit muuttuvat vielä tasotikkaiden mukana, joten kääntäminen nyt tekisi työn kahdesti. | Sami |
| 2026-11-19 | **Ydinsotakokeilu (STORY-097, tila `review`):** testilinkki `?planet` avaa johtajien sodan pallolla. Päivä kuluu pelin kellolla, jokainen johtaja tekee yhden teon neljän päivän välein, ja maailman jännite avaa ohjukset ja torjunnan rajalla 60. Viisi keksittyä johtajaa kuuden valtion valtakuntineen; kaikki säännöt ja luvut ovat omia. | Sami valitsi päiväkellon, yhden teon kerrallaan, jännitemittarin ja näkymän pallolla. Autopilotilla ohjukset aukeavat päivänä 66 (siemen 42). | Sami |
| 2026-11-20 | **Peli alkaa vain alimmalta tasolta (STORY-017, osa 1):** uusi peli näyttää vain kaupunkitason (kaupungin kolme rengasta), ja kun tiedustelija on rakennettu, kaupunkialue avautuu ja kartoitetaan. Kaupunkitason tavoite on rakennus ja tiedustelija. Kaupunkialueen järjestelmät (kaupunkipaikat, rosvot, paimentolaiset ja uudisasukas) odottavat sitä. Tämä muuttaa STORY-070:n ja STORY-087:n sääntöä, jonka mukaan ensimmäinen tiedustelija tai uudisasukas avasi kaupunkialueen. | Sami: alussa näkyy kaksi alinta tasoa, ja niiden viestit menevät sekaisin. | Sami |
| 2026-11-20 | **Tuotantoketjut (STORY-088, tila `review`):** uuden pelin pääkaupunki rakentaa kaupunkitason rakennukset lankuista ja kivestä työmaalla. Metsuri, saha ja louhos tehdään ensin aloitusvarastosta (Freeserf: 7 lankkua ja 2 kiveä), ja sitten pelto, mylly ja leipomo sekä kalastamo. Leipä ja kala ruokkivat asukkaita. Ketjut ovat vain uuden pelin pääkaupungilla, ja muut kaupungit, vanha alku ja vanhat tallennukset jatkavat entisin säännöin. Kantajat siirtyivät omaan storyynsä STORY-101. | Samin valinnat: puu ja vilja, kantajat näkyvät, materiaalit korvaavat. Anu ei ollut käytettävissä, joten Utu katselmoi suunnitelman (kyllä muutoksin: kytkin, työmaan tallennus, jumiutumissuoja ja jako kahteen). | Sami |
| 2026-11-20 | **Myöhemmät kaupunkipaikat (PLAYTEST-002):** ensimmäinen kaupunkipaikka pysäyttää pelin kortilla. Myöhemmät neuvonantaja asuttaa itse, ja Oma ohjaus saa kortin joka kerta. Tämä muuttaa STORY-017:n osan 2 sääntöä, jossa myöhemmät paikat olivat pelkkiä ilmoituksia. Uudisasukas, joka odottaa kaupungin kasvua, kertoo sen kaikkialla ("vaatii koon 2, ei kasva"). | PLAYTEST-002: ilmoituksesta ei löytänyt paikkaa, uudisasukas odotti ja söi kaupunkinsa ruoan, eikä kolmatta kaupunkia syntynyt yhdelläkään persoonalla. | Enki (Sami vahvistaa) |
| 2026-11-21 | **Hahmot ja tarinat (EPIC-013):** jokaisella hahmolla on nimi, ja joka tasolla on kolmen neuvonantajan muotokuvanapit. Roolit pysyvät, mutta jokainen aikakausi tuo uuden nimetyn henkilön omine muotokuvineen ja bonuksineen. Muotokuvat ovat omia SVG-kuvia. Kaupungeilla on tapahtumista kasvava kertomus, ja tekstit ovat värikkäitä ja linkitettyjä kaupunkeihin, yksiköihin ja Tietokirjaan. Storyt: 102 (nimet), 105 (kasvot ja kaupunkitason oma kolmikko Rakentaja, Ruokkija ja Retkeilijä), 103 (värit, kaupunki- ja yksikkölinkit; muut viitteet linkittyvät Tietokirjaan), 106 (kaupungin kertomus, aikakauden ääni) ja 107 (henkilöiden bonukset tason omiin kohteisiin) tilassa `review`, sitten 104. Epic ei ole MVP-listassa, mutta se tehdään ennen kantajia (STORY-101). Suunnitelma: docs/design/hahmot-ja-tarinat.md. | Sami 2026-11-21 valitsi kolme kuvanappia, uuden henkilön ja bonuksen aikakaudella, omat SVG-muotokuvat ja kertomuksen. Utu katselmoi suunnitelman (kyllä muutoksin: 105 jaettiin kahtia, segmenteistä rakentuva teksti ilman innerHTML:ää ja kaupunkitason kolmikon migraatio). | Sami |
| 2026-11-21 | **Tietokirjan lähteet ja järjestys:** Tietokirjan (STORY-104) sivuilla ei näytetä lähdettä. Lähteet pysyvät koodikommenteissa ja tiketeissä (sääntö 4), ja STORY-104:n ensimmäinen kriteeri muutettiin tämän mukaiseksi. Kantajat (STORY-101) tehdään ennen Tietokirjaa. | Sami valitsi vaihtoehdoista "ei lähdettä sivuilla" ja "kantajat ensin". Avoin kysymys 20 ratkesi. | Sami |
| 2026-11-22 | **Rosvojen puolustus näkyy (STORY-108, PLAYTEST-002):** rosvokortti kertoo todennäköisyyden, jolla kaupunki kestää koko joukon, ei yhden taistelun, sekä sen, ehtiikö sotilas valmiiksi, ja tarjoaa oston, kun ei ehdi. Vartija ostaa sotilaan, kun se ei muuten ehdi ja hinta on enintään puolet kassasta (oma sääntö). Ryöstöilmoitus kertoo, mikä olisi auttanut. Ensimmäisen jälkeen perustettu kaupunki ei avaa korttiaan, vaan ilmoitus kertoo siitä. Rosvojen luvut pysyivät Freecivin civ1-lukuina. | Kortin 43 % koski yhtä taistelua, mutta kahta rosvoa vastaan yksi soturi pitää kaupungin 18 %:n todennäköisyydellä, ja toisen kaupungin kortti peitti näkymän. Tasapainon muutos on Samin päätös. | Enki (Sami vahvistaa) |
| 2026-11-22 | **Valmis settlementti avaa kaupunkialueen (STORY-089, tila `review`):** kaupunkitason tavoite on valmis settlementti eli perusta (metsuri, saha ja louhos), ruokaketju (pelto, mylly ja leipomo tai kalastamo) ja kolme asukasta. Kun se täyttyy, kaupunkialue avautuu, ja pääkaupungista lähtee tiedustelija, Retkeilijällä kaksi. Kaupunkitaso ei rakenna yksiköitä, vaan ne odottavat kaupunkialuetta. Rakentaja painottaa tuotantoa vasta valmiissa settlementissä. Säännöt ja luvut ovat omia. Tämä muuttaa STORY-017:n ja STORY-087:n sääntöä, jonka mukaan rakennus ja tiedustelija avasivat kaupunkialueen. | Sami valitsi vaihtoehdoista "Valmis settlementti avaa". Tuotantopainotuksella Rakentajan pääkaupunki jäi kokoon 2 (siemen 42). Nousuun kuluu siemenellä 42 neuvonantajasta riippuen 26–85 päivää, ja koko 3 kalibroidaan autopilotilla. | Sami |
| 2026-11-22 | **Kaupunkialueella perustettu kaupunki alkaa settlementtinä (STORY-091, tila `review`):** pääkaupungin jälkeen perustettu kaupunki saa heti ketjut, perustan ja ensimmäisen ruokaketjun, jolle on maata (leipä ennen kalaa), kuvernöörin sijoittamina koossa 1 kuten Freecivissä. Kaupunkitason neuvonantaja hoitaa sen ketjut, ja se on valmis settlementti koossa 3. Vallatut kaupungit, vanha alku ja vanhat tallennukset jatkavat entisin säännöin. STORY-091:n ensimmäinen kriteeri tarkentui tämän mukaiseksi. | Sami valitsi vaihtoehdoista "Rakennukset valmiina, koko 1": Freecivin kasvu ja uudisasukkaan hinta pysyvät. | Sami |
| 2026-11-22 | **Tiedepuu (STORY-109, tila `review`):** yläpaneelissa on oma Tiedepuu-nappi, kun pelaajalla on kaupunki. Sivulla ovat kaikki keksinnöt sarakkeissa vaatimusten mukaan viivoineen, ja valitusta keksinnöstä näkyvät oma SVG-kuva, selitys, pelivaikutus Tietokirjan linkkeineen ja aito historiallinen lausahdus tekijöineen ja teoksineen. Tutkittavissa olevan keksinnön voi valita sivulta. Lausahdukset ovat tekijänoikeudesta vapaista teoksista Enkin omina suomennoksina, ja lähteet ovat tiedostossa advanceLore.ts; esikuvapelien lainauksia ei käytetä (sääntö 4). Puhelimella päivä siirtyi yläpaneelin kulmaan välilehdeksi, jotta nappi mahtuu ylärivin. Story kuuluu EPIC-013:een eikä kasvata MVP:tä. | Sami 2026-11-22: tieteelle oma nappi ja sivu koko puusta, jokaisessa tieteessä kuva, selitys ja historiallinen lausahdus. Ylärivi oli puhelimella 415 px, kun tilaa on 358 px. | Enki (Sami vahvistaa) |
| 2026-11-22 | **Kaupunkialue nousee kolmella valmiilla settlementillä (STORY-092, tila `review`):** kaupunkialueen tavoite on kolme valmista settlementtiä. Ketjukaupunki lasketaan, kun sillä on perusta, ruokaketju ja kolme asukasta, ja vanhojen sääntöjen kaupunki (vallattu, vanha alku tai vanha tallennus) sellaisenaan. Vihje kertoo jokaisen kasvavan kaupungin puutteen. Kriteerin "kaupungit ja kartoitus" tilalle tuli tämä, eikä kartoitus palannut nousuehdoksi. Siemenellä 42 lääni aukeaa neuvonantajien varassa päivinä 98–107, kun kolmella kaupungilla se aukesi päivinä 60–77. | Sami valitsi vaihtoehdoista "Kolme valmista settlementtiä". | Sami |
| 2026-11-22 | **Planeettataso pysyy (STORY-094):** kotivaltion valtaus avaa planeettatason kuten ennen (kohdevaltio, Valloittaja ja naapurivaltioiden valloitus, STORY-057), ja lukittuna näkyy vain ydinsota merkinnällä "tulossa myöhemmin". STORY-094:n toinen kriteeri tarkentui tämän mukaiseksi. Muuten STORY-094 (tila `review`): kaupunkivaltiot, paimentolaiset ja kilpailijat näkyvät ja toimivat vasta valtiotasolla, ja sen avautuessa naapureiden kaupunkivaltiot ja leirit paljastuvat ja kortti kertoo vastustajista. Rosvot jäävät kaupunkialueelle. | Sami valitsi vaihtoehdoista "Nykyinen pysyy, ydinsota lukittuna". PLAYTEST-002: Valloittaja ei nähnyt vastustajia, eikä peli kertonut, milloin ne tulevat. | Sami |
| 2026-11-22 | **Läänitaso: kulttuurirajat, yhdistetyt resurssit ja työläiset (STORY-093, tila `review`):** kaupunki kerää kulttuuria rakennuksistaan Freeciv civ2civ3:n History-luvuin (pääkaupunki, temppeli ja kirjasto 1, areena, Kolossi ja Riippuvat puutarhat 2, Suuri muuri 3), ja raja on civ2civ3:n radius_sq 5 + koko, johon kulttuuri lisää yhden 20 pistettä kohden (oma; Freecivissä kulttuuri ei siirrä rajoja), enintään viisi rengasta. Lääni on hallussa myös, kun raja kattaa siitä vähintään 10 maaruutua. Hevoset, hiili ja öljy rajojen sisällä ja tiellä kaupunkiin yhdistettyinä antavat jokaiselle läänin kaupungille lajin rakennuksen tuoton (+1, +2 tai +3 tuotantoa), ja resurssirakennukset pysyvät ennallaan. Työläinen (civ2civ3 Workers: 20 tuotantoa, ei asukasta) rakentaa tiet, ja läänin neuvonantaja rakennuttaa yhden lääniä kohden. Kaikki näkyy ja toimii vasta läänitasolla. Maaherran hovi ja hukka siirtyivät omaan storyynsä STORY-110 MVP:n jälkeen. Anu ei ollut käytettävissä, joten Utu katselmoi suunnitelman (kyllä muutoksin). | Sami valitsi kaikki neljä suositusta: kriteerin tarkennus, läänin oma tuotto, hallinta rajoilla ja hovi MVP:n jälkeen. Freeciv on GPL-2.0-or-later, ja avoimen kysymyksen 15 civ2civ3-osa ratkesi. | Sami |
| 2026-11-22 | **Läänin neuvonantajat tähtäävät läänitason tavoitteeseen (STORY-111, tila `review`):** kun lääni on ylin auki oleva taso, lähin kotivaltion lääni, jota ei vielä pidetä, on tavoite (komento `target`). Asuttaja lähettää tiedustelijat sinne ja merkitsee sen parhaan kartoitetun alueen asutettavaksi, Tutkimusmatkailija kartoittaa sen kotiläänin jälkeen, ja Vartija päästää tiedustelijat hallussa oleviin lääneihin ja tavoitteeseen. Kaupunkipaikka tarjotaan tavoitteen suunnasta kuten valtiotason valloituksessa (provinceSite). Lääni, johon ei pääse maata pitkin, ohitetaan, kunnes hallussa olevat läänit muuttuvat. | Autopilotti (TICKET-TEST-090) löysi jumin: neuvonantajat toimivat vain kotiläänissä, joten laajeneminen uuteen lääniin jäi sattuman varaan, ja mainilla kaksi neljästä ajosta ei noussut valtiotasolle. Sami valitsi vaihtoehdon "kaikki kolme omalla tavallaan". | Sami |
| 2026-11-22 | **Simulaation ydin irti selaimesta (STORY-095, PLAN-092 hyväksytty):** päivän laskenta siirtyy vaiheittain src/simiin, ja jokainen vaihe verrataan tavuun vanhan koodin kultaiseen tilaan (siemen 42, kolme neuvonantajayhdistelmää). Kaupunkivaltioiden haku tehdään ennen muita vaiheita: se valmistuu ennen päivää, jota se koskee, eikä sen tulos riipu valmistumishetkestä. Simulaatio saa käyttää Three.js:n Vector3-matematiikkaa maailmamallin kautta, mutta ei DOMia eikä renderöintiä, ja rajaa valvoo importtitesti (kriteeri 1 tarkentui). Pelaajan teot komennoiksi siirtyivät omaan storyynsä STORY-112 (M, EPIC-009), joka on MVP:ssä, ja STORY-095:n uusinta todennetaan neuvonantajien pelillä. | Anu ei ollut käytettävissä, joten Utu katselmoi suunnitelman (kyllä muutoksin: haku ensin, kultainen tila, käyttöliittymän tila pois simulaatiosta, komennot omaan storyyn ja odottavat päätökset pelaajan mukaan). Sami valitsi Vector3:n sallimisen ja STORY-112:n MVP:hen. | Sami |
| 2026-11-22 | **Simulaatio irti selaimesta (STORY-095, tila `review`):** päivän laskenta on tiedostossa src/sim/game.ts (noin 2100 riviä siirrettiin main.ts:stä sellaisenaan), ja selain piirtää sen tapahtumat (src/sim/events.ts). Node ajaa saman pelin (src/sim/run.ts): siemen 42 tulee kolmella neuvonantajayhdistelmällä samaan tilaan kuin selaimessa päivinä 50, 100 ja 200, ja tallennuksen komentolokista uusittu peli on päivänä 200 sama, komentoja myöten. Korttien vastaukset ovat komentoja (site, raid ja treaty), odottava tarjous tallentuu, ja kaupunkivaltioiden haku valmistuu ennen päivää. Uuden tason neuvonantajat kysytään heti tason kortin jälkeen, kun ennen väliin kului päivä. Simulaatiossa on yksi peli kerrallaan, joten moninpelin palvelin tarvitsee sen instanssiksi. | PLAN-092. Kultainen vertailuajo todensi jokaisen vaiheen, ja kirjatut muutokset näkyvät TICKET-IMPL-092:ssa. Ensimmäinen päivä odottaa hakua enintään 200 ms (headless Chromium, 2 vCPU). | Enki (Sami vahvistaa) |
| 2026-11-23 | **Pelaajan teot komennoiksi (STORY-112, tila `review`):** jokainen HUDin, korttien ja paneelien teko, joka muuttaa peliä, on komento: yksikön moodi ja tehtävä, kaupunkipaikan valinta ja ohitus, lippu ja retkikunta, kaupungin painotus, vero ja ylellisyys, vallankumous, alueen painotus, valtion linja, tavoitelääni ja kohdevaltio, sota, rauha ja liitot sekä kauppa. Diplomatian ja kaupan säännöt siirtyivät näkymästä simulaatioon. Teko, joka ei muuta mitään (hylätty ehdotus tai vaihto), ei mene lokiin. Vartijatesti estää uudet suorat teot näkymässä, ja Node uusii pelaajan oman pelin tallennuksen komentolokista samaan tilaan. Tallennuksen rakenne ei muuttunut. | PLAN-093 (Enki hyväksyi, M-kokoinen chore). Haku löysi 26 suoraa muutosta, jotka vastasivat storyn listaa. | Enki (Sami vahvistaa) |
| 2026-11-23 | **Autopilotti (STORY-085, tila `review`):** Vitest pelaa siemenen 42 Nodessa neuvonantajien varassa kolmella tavalla kuin kultaiset ajot ja raportoi viisi mittaria: aika ensimmäiseen päätökseen, päätöksiä pelipäivää kohden, pisin tyhjä jakso, sekavuusindeksi ja aika jokaiseen nousuun. Määritelmät ovat omia: päätös on kortti, johon pelaaja vastaa, tyhjä jakso päiviä, joina peli ei kerro mitään, ja sekavuusindeksi uusia järjestelmiä minuutissa 1×-nopeudella (oma 19 järjestelmän lista). Punainen vain, jos MVP:n nousu ei tapahdu 900 päivässä, ajo pysähtyy tai invariantti rikkoutuu. Raportti katselmoinnin jälkeen: valtiotaso aukeaa päivinä 189–260, päätöksiä on 4–5, ja pisin jakso ilman päätöstä on 99–125 päivää. | PLAN-094 (Enki hyväksyi, M-kokoinen chore). | Enki (Sami vahvistaa) |
| 2026-11-23 | **Odottavan paikan uudisasukas (STORY-113, bugi, tila `review`):** autopilotti löysi jumin: puolustavilla neuvonantajilla pääkaupunki jäi kokoon 1 ja rakensi odottavan paikan uudisasukasta loputtomiin, eikä valtiotaso auennut 900 päivässä. Nyt uudisasukkaan rakentaa pääkaupunki kuten ennen, kun se voi antaa asukkaan, muuten paikkaa lähin kaupunki, joka voi (oma sääntö). Paikka odottaa ylimääräistä uudisasukasta, kun toinen kävelee paikalleen, ja uusi tilataan vain, kun ylimääräistä ei ole; rakentaja palaa kultaan (Utun katselmointi: ensimmäinen korjaus kasasi 29 uudisasukasta, ja katselmoinnin "ei yhtään" esti pelaajan oman valinnan "Rakenna uudisasukas tänne", mikä korjattiin site-card.e2e:n jälkeen). | Testi toistaa jumin päivänä 75. Kultaiset ajot muuttuvat päivästä 100. Valtio aukeaa autopilotissa päivinä 184–288. | Enki (Sami vahvistaa) |
| 2026-11-23 | **Työjärjestys ja tasojen toiminnot (Sami):** ensin tehdään kaikki keskeneräiset tiketit, myös MVP:n jälkeiset, sitten hiotaan jokaisen tason pelattavuutta, ja grafiikkaa parannetaan, kun perustoiminnot ovat valmiit. Jokainen taso simuloi valtion eri kerrosta omine toimintoineen. Samin pyyntö valtiotason näkymästä (kaikki yksiköt ja kaupungit näkyviin ja ohjattaviksi) jaettiin kolmeen: STORY-114 (kaupungit läänin sirussa ja kortissa, lappujen karsinta) ja STORY-115 (yksiköt merkkeinä ja luettelona) tehdään nyt, ja STORY-116 (rakennus, osto ja yksikön ohjaus ylemmältä tasolta, EPIC-005) päätetään hiontavaiheessa. Aamun valinnat (kaikki tasot kaikkialla, neuvonantaja saa kumota teon, vain lääni ja valtio) ovat STORY-116:n lähtökohta. | Sami valitsi vaihtoehdot "a ja b nyt, c ja d hiontaan" ja "myös MVP:n jälkeiset". Utu katselmoi luonnoksen Anun sijasta (kyllä muutoksin, jako neljään). | Sami |
| 2026-11-23 | **Valtiotason näkymä selväksi (STORY-114, tila `review`):** hallussa olevan läänin siru kertoo kaupunkiensa määrän ("3 kaupunkia", ilman kaupunkia "Hallussa"), ja läänin kortti luettelee kaikki kaupungit linkkeinä, jotka avaavat pikapaneelin lentämättä. Valtiotasolla on lappu pääkaupungille ja jokaisen läänin suurimmalle kaupungille, läänitasolla läänin kaupungeille. Lappu seisoo kaupungin kohdalla, lapun korkeuden verran ylempänä tai alempana tai puolen leveytensä sivussa, ja jos vapaata paikkaa ei ole, se jää pois. Puhelimen valtiotasolla sirut vievät tilan, joten siemenellä 42 näkyy vain pääkaupungin lappu. Avoimen pikapaneelin lappu pysyy paneelin kanssa. | Pidempi teksti "Hallussa · 3 kaupunkia" levensi siruja niin, että ne menivät puhelimessa päällekkäin. Kaupunki pitää lääninsä (STORY-016), joten määrä kertoo hallinnan. | Enki (Sami vahvistaa) |
| 2026-11-23 | **Yksiköt näkyvät ylemmillä tasoilla (STORY-115, tila `review`):** lääni- ja valtiotasolla jokainen pelaajan yksikkö on 14 px:n merkki 44 px:n kosketusalueessa, ja merkit, joiden kosketusalueet osuisivat toisiinsa, yhdistyvät lukumäärän kertovaksi merkiksi. Merkki väistää sirut ja kaupunkilaput 24 tai 40 px:n päähän paneelien välissä, ja kun vapaata kohtaa ei ole, se liittyy lähimpään merkkiin. Napautus valitsee yksikön ja kääntää kameran sen kohdalle laskeutumatta, ja yhdistetty merkki antaa yksikkönsä vuorotellen järjestyksessä (omat säännöt; Utun katselmointi löysi vuoron, joka kulki kahden välillä). Luettelo aukeaa lääni- ja valtiotasolla myös neuvonantajan hoitaessa tasoa, yksiköt on ryhmitelty lääneittäin, ja kaupunkirivi avaa siellä pikapaneelin. | Samin valinnat "Molemmat" (merkit ja luettelo) ja "a ja b nyt"; Enki tarkensi toteutuksen (PLAN-097). Merkkien oma JS-aika on mediaanina 0,1 ms framessa (headless, 2 vCPU). | Enki (Sami vahvistaa) |
| 2026-11-23 | **Alempi taso ja nykiminen (STORY-014 jaettiin, STORY-117):** myöhäinen peli nykii, koska päivä lasketaan yhdessä framessa (Nodessa mediaani 20–71 ms, ja 70 % siitä on tiedustelijoiden hakua). Ensin tehdään STORY-117: naapurit tyypitettynä vierekkäisyytenä, tiedustelijan tyhjän haun muisti ja päivä generaattorina usealle framelle, niin että tulos on sama kuin ennen ja komennot ja tallennus osuvat päivän rajalle. Raja 8 ms mitataan p95:nä ja suurimpana framena. Sen jälkeen STORY-014: alempi taso etenee tiivistettynä, ja tiivistys riippuu pelin tilasta (avoin taso ja ohjat) eikä kamerasta, jotta sama siemen ja samat komennot tuottavat saman pelin (sääntö 7). Ota ohjat on käyntikerran mittainen, ja neuvonantaja jatkaa, kun pelaaja nousee tason yläpuolelle. | Sami valitsi tiivistyksen nyt, päivän frameille, ohjat käyntikerraksi ja suorituskyvyn ensin. Utu katselmoi suunnitelman Anun sijasta (Fable vaati krediittejä). Tiivistyksen riippuvuus kamerasta rikkoisi säännön 7, joten se sidotaan pelin tilaan. | Sami |
| 2026-11-23 | **Myöhäinen päivä usealle framelle (STORY-117, tila `review`):** naapurit ovat tyypitettynä vierekkäisyytenä, tiedustelijan haku merkitsee nähdyt ruudut taulukkoon ja renkaat muistetaan, ja päivä on generaattori, jota selain laskee enintään 3 ms framessa (4 ms:stä, koska päivän osa vie enintään noin 5 ms). Pelaajan komento ja tallennus laskevat kesken olevan päivän ensin loppuun, joten tila on sama kuin ennen (kultaiset tilat ennallaan, ja osissa laskettu päivä on sama kuin kerralla). Nodessa myöhäisen päivän mediaani putosi Rakentaja-tavalla 71 ms:stä 16 ms:iin. Selaimessa myöhäisen päivän palat: mediaani 4,2 ms, p95 6,5 ms ja suurin 8,4 ms (headless ilman GPU:ta, 2 vCPU; arvio, oikeat laitteet Samin hyväksynnässä). Suunnitelman tyhjän haun muistin sijaan itse haku halpeni, koska muisti olisi pitänyt mitätöidä jokaisesta sumun, maaston ja rajojen muutoksesta. Utun katselmoinnin jälkeen taso nousee vasta päivän viimeisessä osassa, automaattitallennus odottaa päivän rajaa, kellon päivät jonottavat (enintään kaksi, oma sääntö: hidas laite pelaa hitaammin eikä nyi) ja kellon päivä on aloitettu päivä, joten komento ja tallennus saavat pelin päivän. | PLAN-098, TICKET-IMPL-098 | Enki (Sami vahvistaa) |
| 2026-11-23 | **Tiede ja aikakaudet (EPIC-014):** keksintö pysäyttää pelin kortilla, joka kertoo vaikutukset luvuin ja kysyy seuraavan tutkimuksen, myös neuvonantajan hoitaessa tiedettä (sen ehdotus valmiina). Kun keksintö avaa rakennuksen, kortissa on kolme valintaa: kaikki kaupungit ensin, pääkaupunki ensin tai neuvonantaja päättää, ja valinta on komento. Tiedepuuhun tulevat Freecivin civ1-säännöistä kaikki 67 keksintöä seitsemällä aikakaudella, ja aikakausi vaihtuu avainkeksinnöstä. Ydinsota avautuu. Storyt 118–123, suunnitelma docs/design/tiede-ja-aikakaudet.md. Enkin oletukset odottavat Samia, koska kysymys keskeytyi: laivoille ja lentokoneille oma maavaikutus, ydinsota aloitusnäytöstä heti ja atomiajasta planeettatasolle, 75 uutta henkilöä, avaimet Ruuti, Metallurgia, Teräs, Auto ja Ydinfissio (ketju, joten mikään aikakausi ei jää väliin), järjestys STORY-117, tämä epic ja sitten STORY-014, eikä epic ole MVP:ssä. | Sami 2026-11-23: "kun uusi tiede keksitään, tulee ikkuna, joka kertoo vaikutukset … selkeät vaikutukset joka teknologiasta" ja "haluan kaikki aikakaudet, ja avata sen ydinsota moodin". Sami valitsi pysähdyksen aina, avainkeksinnöt ja kolme priorisointivalintaa. | Sami |
| 2026-11-23 | **Keksintökortti (STORY-118, tila `review`):** saatu keksintö (tutkimus, rauniot, kauppa tai resurssirakennuksen palkinto) pysäyttää pelin kortilla, joka kertoo keksinnön kuvan ja vaikutukset luvuin (rakennuksen tarkoitus, hinta, ylläpito ja puolustus, liike, hallitus, aikakausi ja johtaa-rivi), ja peli odottaa, kunnes seuraava tutkimus on valittu. Valtion neuvonantajan valinta on valmiina, omalla ohjauksella mitään ei ole valittu. Kun keksintö avaa rakennuksen, kortissa voi valita kaikki kaupungit ensin, pääkaupunki ensin (ihme vain pääkaupunkiin) tai neuvonantaja päättää. Valinta on komento learned, ja neuvonantajat rakentavat priorisoidun rakennuksen ennen omaa valintaansa (sotaretken jälkeen, ei rosvojen uhkaaman kaupungin sotilaan yli), kunnes se on valmis (omat säännöt). Samat vaikutusrivit näkyvät tiedepuussa ja Tietokirjassa. Odottava kortti tallentuu, ja vanha tallennus latautuu ilman sitä. Utun katselmoinnin jälkeen kortti ei vaihda rosvojen uhkaaman kaupungin sotilasta eikä odottavan paikan uudisasukasta, ihme priorisoidaan vain pääkaupunkiin, Kaikki kaupungit ensin näkyy, kun ainakin kaksi kaupunkia voi rakentaa, ja pelaajan oma rakennusvalinta päättää priorisoinnin. Priorisointi koskee vastaushetken kaupunkeja (myöhemmin perustettu ei saa sitä), ja resurssilajin tutkimus ei pysäytä peliä (omat säännöt). | PLAN-099 (Samin valinnat 2026-11-23), TICKET-IMPL-099 | Enki (Sami vahvistaa) |
| 2026-11-23 | **Ydinsota aloitusnäytöstä (STORY-119, tila `review`):** aloitusnäytön toimintojen alla on hillitympi nappi "Ydinsota · kokeilu", joka avaa ydinsotakokeilun (?planet) siemenen säilyttäen, ja kokeilun paneelissa on takaisin-nappi aloitusnäyttöön. Kokeilu ei koske tallennettuun peliin. Tämä on Enkin tulkinta Samin viestistä "avata sen ydinsota moodin" (kysymys keskeytyi): nappi nyt, ja atomiaika liittää ydinsodan peliin STORY-123:ssa. | PLAN-100, TICKET-IMPL-100 | Enki (Sami vahvistaa) |
| 2026-11-24 | **Aikakaudet ja oletukset (PLAN-101 hyväksytty):** aikakausien avaimet Ruuti, Metallurgia, Teräs, Auto ja Ydinfissio tulevat peliin keksintöineen storyissa 121–123, joten STORY-120 tuo seitsemän aikakauden rungon, 75 uutta henkilöä muotokuvineen, kertomuksen äänet ja Tietokirjan sivut, ja pelissä tavataan sen jälkeen varhaisaika ja rauta-aika. STORY-120:n ensimmäinen kriteeri tarkentui tämän mukaiseksi. Keskeytyneen kysymyksen oletukset vahvistuivat: jokainen uusi aikakausi tuo 15 henkilöä, laivan tai lentokoneen avaava keksintö saa oman maavaikutuksen (STORY-122 ja 123), ja EPIC-014 tehdään ennen STORY-014:ää eikä se ole MVP:ssä. Saastuminen päätetään STORY-122:n suunnitelmassa. | Sami valitsi kaikki neljä suositusta. Utu katselmoi suunnitelman Anun sijasta (hyväksytty muutoksin: avaintaulu parametrina testiä varten, keksintöjen aikakaudet, rauta-ajan erikoistapaukset tauluiksi, bonusten rajat ja kortin tila puhelimella). | Sami |
| 2026-11-24 | **Seitsemän aikakautta (STORY-120, tila `review`):** aikakausi on myöhäisin, jonka avainkeksintö tunnetaan (eras.ts), ja avain kirjataan vasta, kun sen keksintö on pelissä: nyt Rautatyö. Kauppa tai resurssirakennuksen palkinto voi antaa myöhemmän avaimen ennen aiempaa, jolloin väliin jäänyt aikakausi jää kokematta (oma sääntö). Jokainen uusi aikakausi tuo 15 roolille henkilön, ja bonuksen määrä ei laske roolin sisällä: tuotot, kulta, tiede ja leipä enintään 5, puolustus enintään ×2 ja uudisasukkaan alennus enintään 30 (omat luvut, kalibroidaan 121–123:ssa). Muotokuvat saavat kankaan ja päähineen aikakaudesta, kertomus äänen (kronikka, painettu historia, sanomalehti, uutiset ja arkisto), ja Tietokirjassa on seitsemän aikakausisivua. Keksintökortti kertoo uuden aikakauden ja näkymän tason kolme uutta neuvonantajaa, avautuu otsikostaan ja pitää Jatka-napin näkyvissä puhelimella. Utun katselmoinnin jälkeen henkilön rivistä avautuva Tietokirja peittää kortin, ja sulkeminen palauttaa fokuksen riville, ja nimetön perustaja on kaikissa kertomuksen äänissä 'eräs uudisasukas' (oli monikko yksikön lauseissa). | PLAN-101, TICKET-IMPL-101 | Enki (Sami vahvistaa) |
| 2026-11-24 | **STORY-121:n jako ja omat vaikutukset:** STORY-121 (varhais- ja rauta-aika) jaetaan kolmeen: STORY-121 Mystiikka, Lukutaito, Tähtitiede, Kaupankäynti, Filosofia ja Siltojenrakennus, kolme ihmettä ja karavaani; uusi STORY-125 Tasavalta civ1:n säännöin (senaatti päätetään sen suunnitelmassa); uusi STORY-124 keskiaika ja Ruuti. Filosofia antaa ilmaisen keksinnön ensimmäiselle, jota yksikään kilpailija ei vielä tunne, Siltojenrakennus puolittaa teiden rakennusajan (omat), ja karavaani vie tuotantonsa vain ihmeisiin. Utun löydökset ovat PLAN-102:ssa, joka odottaa Nuclear War -uusintaa. | Sami valitsi suositukset. Utu katselmoi PLAN-102:n Anun sijasta (hyväksytty muutoksin: Tasavalta ja tiet liikkeen nopeuttajina ovat isompia kuin suunnitelma kertoi). | Sami |
| 2026-11-24 | **Nuclear War -uusinta (Samin prioriteetti 1):** ydinsotakokeilu tehdään vanhan Amiga-pelin Nuclear Warin mekaniikoin (STORY-126) rekonstruktiosta NuclearWar-ReNuked-Web (commit 691fa2b). Repolla ei ole lisenssiä, ja se sisältää alkuperäisen pelin kuvat, äänet ja tekstit, joten siitä otetaan vain säännöt ja luvut (sääntö 4). Peli etenee kierroksin kuten alkuperäinen, sota näkyy pallolla (sääntö 1), jokainen valtakunta on omalla värisuodattimellaan, ja maan napautus avaa sille tehtävät teot. Omat syntetisoidut äänet tulevat STORY-127:ssä. Sami toivoi karikatyyrejä nykyjohtajista; Enki ei tee oikeista ihmisistä hahmoja, jotka laukaisevat ydinaseita ja puhuvat keksittyjä repliikkejä, joten johtajat ovat kymmenen keksittyä karikatyyriä. | Sami: "tee siitä oikeasti tämä hauska amiga peli", "prio 1" ja "haluan nähdä kartalla eri värisellä filtterillä toisen maat, ja niistä voi lähettää ohjuksia klikkaamalla maata". Sami valitsi kierrokset, pallon ja omat äänet. Utu katselmoi PLAN-103:n Anun sijasta (hyväksytty muutoksin: taulut ja omat säännöt kirjattu, kierrosraja 100). | Sami |
| 2026-11-24 | **Ydinsota kierroksin (STORY-126, tila `review`):** viisi johtajaa ja viisi kaupunkia kullakin. Jokainen antaa kierroksella yhden käskyn: rakenna, propaganda, lataa ohjus tai pommikone, laukaise tai pommita, tai torjunta. Tekoäly suunnittelee rekonstruktion tauluin. Propagandalla on hassut sattumat (lehmä, ufo, paino, maanjäristys, laskeuma ja loikkarit), iskussa heitetään kahta noppaa, ja kukistunut iskee takaisin. Omat säännöt: tekoälyn aseet mahtumistarkistuksin, torjunta vain itseen suunnattua iskua vastaan, propaganda kukistuneeseen ei tee mitään, kierrosraja 100 ja oma satunnaisgeneraattori. Pallolla ohjukset lentävät kaarina savuvanoineen, pommikoneet vanoineen, ja osuma nostaa sienipilven. Puhekuplat, kasvot ja mielialat ovat omia. | PLAN-103, TICKET-IMPL-103. Autopelit siemenillä 1–40 päättyivät 37–78 kierroksessa. Utu katselmoi toteutuksen (hyväksytty muutoksin) ja tarkisti grepillä, ettei yksikään nimi tai repliikki tule rekonstruktiosta. | Enki (Sami vahvistaa) |
| 2026-11-24 | **Ydinsodan äänet (STORY-127, tila `review`):** kaikki äänet syntetisoidaan Web Audiolla ilman äänitiedostoja: laukaisu, pommikone, räjähdys kärjen koon mukaan, ilmaräjähdys, propagandatorvi, kirjoituskone puhekuplaan, tehdas, lehmä, paino, maanjäristys, ufo, kukistuminen ja voitto. Äänet alkavat vasta ensimmäisestä napautuksesta ja vaikenevat taustalla, ja Mykistä-napin valinta säilyy. | PLAN-104 (Sami hyväksyi 2026-11-24), TICKET-IMPL-104. Äänten sointi tarkistetaan korvin Pagesista, koska headless-ajo ei kuule. | Enki (Sami vahvistaa) |
| 2026-11-24 | **Tauko pysäyttää päivät (STORY-117:n korjaus):** kun peli tauotetaan kesken päivän, kesken oleva päivä lasketaan loppuun, mutta uutta päivää ei ala. Ennen jono jatkui tauon yli enintään kaksi päivää, joten hitaalla laitteella tauon jälkeen kului vielä 1–3 päivää. Päivien jono on nyt funktio frameDays (src/game/dayQueue.ts), ja kuusi E2E-testiä tauottaa pelin tilan eikä napin tekstin mukaan, koska teksti päivittyy framen viiveellä. | CI:n war.e2e aikakatkaistiin (ajo 45400505033): tauon jälkeen peli kulki, ja testi odotti Jatka-nappia 3,5 minuuttia. Vitest toistaa vian. | Enki (Sami vahvistaa) |
| 2026-11-26 | **PLAN-102 hyväksytty (STORY-121):** kuusi keksintöä Freecivin civ1-säännöin (Mystiikka, Lukutaito, Kaupankäynti, Filosofia, Tähtitiede ja Siltojenrakennus), Ennustajan temppeli (temppeli rauhoittaa civ1:n mukaan 1, Mystiikan tai Ennustajan kanssa 2 ja molempien kanssa 4; suunnitelman "1–4" korjattiin lähteestä), Suuri kirjasto (kahden kilpailijan tuntema keksintö), tähtitorni (+100 % tiedettä ja kirjaston kanssa +50 % lisää) ja karavaani (+50 tuotantoa keskeneräiseen ihmeeseen, valtion neuvonantaja rakennuttaa ja lähettää). Omat: Filosofia antaa ilmaisen keksinnön ensimmäiselle ja Siltojenrakennus puolittaa tien rakennusajan. Autopilotin nousu valtiotasolle saa hidastua enintään noin 20 %. | Sami hyväksyi suosituksen. Utu katselmoi suunnitelman Anun sijasta. | Sami |
| 2026-11-26 | **Tiedepuu vierii puhelimella (STORY-109):** STORY-121 nosti puun neljään sarakkeeseen, eikä se mahdu puhelimen leveyteen. Koko civ1-puussa on 16 saraketta. Puhelimella puu vierii sivuttain omassa laatikossaan ja avautuu valitun keksinnön kohdalta. Solmut pysyvät 96 px:n levyisinä, ja kohteet ovat vähintään 44 px. STORY-109:n kolmas kriteeri muuttui tämän mukaiseksi. | Sami valitsi vaihtoehdoista "Sivuvieritys". Kapeammat solmut olisivat riittäneet vain STORY-124:ään asti. | Sami |
| 2026-11-26 | **Rauta-ajan keksinnöt (STORY-121, tila `review`):** kuusi keksintöä, temppelin 1/2/2/4, Suuri kirjasto, tähtitorni ja karavaani toimivat PLAN-102:n mukaan, ja omat säännöt (Filosofia ja Siltojenrakennus) on merkitty koodiin omiksi. Karavaani, jonka kohdekaupunki luopuu ihmeestä, odottaa kaupungissa, mutta sen voi lähettää toiseen ihmeeseen, ja valtion neuvonantaja lähettää sen pääkaupunkiin. Karavaani ei maksa ylläpitoa, eikä sitä hajoteta tuotantovajeessa. Suuren kirjaston arvonta vastaa Freecivin koodia. Kultainen tila roam päivä 200 kirjoitettiin uudelleen, ja autopilotti nousee valtiotasolle päivinä 189, 184 ja 288 (ennallaan). Samin päätettäväksi jäävät: karavaanin ylijäämä hukataan hinnan yli (suunnitelman oma raja, Freecivissä ylijäämä jää varastoon). | PLAN-102, TICKET-IMPL-102. Utu katselmoi toteutuksen (hyväksytty muutoksin: karavaanin jumi, ylläpitoleikkuri, kuvausten luvut ja Galilein lainauksen merkintä). | Enki (Sami vahvistaa) |
| 2026-11-26 | **PLAN-105 hyväksytty (STORY-125, Tasavalta):** Tasavalta (Lakikokoelma ja Lukutaito) Freecivin civ1-säännöin: +1 kauppa ruutuun, jolla on kauppaa, uudisasukas syö 2 ruokaa, ei ilmaisia yksiköitä eikä sotilaiden rauhoitusta, valtakunnan koon raja 13, ja jokainen hyökkäyskykyinen yksikkö kaupungin ulkopuolella tekee kotikaupunkiinsa yhden tyytymättömän (civ1:ssä rajat ovat pois päältä). Senaattia ei ole. Vallankumous on mahdollinen myös Monarkiasta, ja komento kertoo kohteen. Laajentaja ja Oppinut valitsevat Tasavallan, ja Kenraali Monarkian eikä palaa Tasavallasta. Korruptio ja juhlinta jäävät pois kaikilta hallitusmuodoilta. STORY-125:n ensimmäinen kriteeri muuttui tämän mukaiseksi. | Sami valitsi "Ei senaattia", civ1:n säännön sotilaille (storyssa luki "kotivaltion ulkopuolella") ja hyväksyi suunnitelman. Utu katselmoi suunnitelman Anun sijasta. | Sami |
| 2026-11-26 | **Hyökkääjät palaavat ja neuvonantajat odottavat Tasavaltaa (PLAN-105, Utun katselmointi):** kun sotaretkeä ei ole (ei kohdetta tai valtion neuvonantaja ei ole Kenraali), kentällä olevat hyökkääjät kävelevät lähimpään omaan kaupunkiin, johon pääsevät, kaikissa hallitusmuodoissa (oma sääntö). Laajentaja ja Oppinut odottavat Tasavaltaa eivätkä tee vallankumousta Monarkiaan, ja niiden tutkimusjärjestyksissä Kirjoitus, Lukutaito ja Tasavalta tulevat Monarkian paikalle. Vallankumous on mahdollinen myös Tasavallasta takaisin Monarkiaan. | Utu löysi, että sotaretken jälkeen hyökkääjät jäivät kentälle ja tekisivät Tasavallassa pysyvän tyytymättömän. Sami valitsi "Palaavat aina" ja "Odota Tasavaltaa". | Sami |
| 2026-11-27 | **Tasavalta (STORY-125, tila `review`):** Tasavalta toimii PLAN-105:n mukaan Freecivin civ1-säännöin, ja tiedekortissa on vallankumousnappi jokaiselle mahdolliselle kohteelle. Kohde kulkee komennossa ja tallennuksessa, ja vanha komento ja vanha anarkiassa tehty tallennus päättyvät Monarkiaan. Oppinut päätyy siemenellä 42 Tasavaltaan, ja autopilotin nousu valtiotasolle on Oppineella päivänä 296 (ennen 288). Löydös Samille: Kenraalin ja Laajentajan valtakunnat oppivat siemenellä 42 tuskin mitään, koska ketjukaupungit tekevät tuskin kauppaa ja Kenraalin vero 70 % ja ylellisyys 30 % jättävät tieteelle 0 %; ne eivät ehdi 500 päivässä Monarkiaan eivätkä Tasavaltaan (sama mainilla ennen tätä storya). | PLAN-105, TICKET-IMPL-105. Utu katselmoi toteutuksen (hyväksytty muutoksin: Laajentajan testi, hyökkääjien paluu sotaretken jälkeen ja lähimmästä tavoitettavasta kaupungista, tekstit ja testiaukot). | Enki (Sami vahvistaa) |
| 2026-12-21 | **Ihmeet eivät vanhene (PLAN-106 hyväksytty, STORY-124, tila `review`):** ihmeen vaikutus ja kulttuuri säilyvät koko pelin, vaikka Freecivissä ne vanhenevat (oma sääntö). Muuten suositukset: muskettisoturi ja ritari korvaavat vanhat yksiköt ja jo rakennetut pysyvät, Feodalismi, Insinööritaito ja Keksiminen johtavat vain eteenpäin, kasarmia ja oikeustaloa ei ole, Bachin katedraali vaikuttaa kaikissa kaupungeissa, ja Michelangelon kappeli antaa +3 jokaiseen kaupunkiin, jossa on katedraali. | Sami: "muuten kaikki suositusten mukaan, mutta ihme ei vanhene". | Sami |
| 2026-12-21 | **Neuvonantaja ehdottaa kaupungille suuntaa (STORY-128, tila `review`):** kun kaupunki on kasvanut ja sen rakennustyöt ovat valmiit, neuvonantaja pysäyttää pelin kortilla: Kasva, Tuota, Laajene tai Jatka ennallaan. Paljon ruokaa → Kasva, paljon tuotantoa → Tuota, molempia → Laajene. Omat luvut: koko 4, ruokaa yli 3, tuotantoa 5, ja kortti enintään 40 päivän välein (PLAN-107). | Sami pyysi ominaisuuden ja antoi suositussäännöt. Luvut ovat Enkin. | Sami (luvut Enki, Sami vahvistaa) |
| 2026-12-22 | **Resurssin keksintö avautuu myös kilpailijalta (STORY-129, tila `review`):** Ratsastus, Pyörä, Rautatyö, Rahatalous ja Kartanteko ovat tutkittavissa myös, kun jokin kilpailija tuntee ne (oma sääntö). | Siemenellä 42 hevosia ei löytynyt, ja tutkimus loppui 25 keksintöön. Sami hyväksyi säännön hevosille; Enki ulotti sen kaikkiin viiteen, koska Ruuti vaatii myös Rahatalouden ja Rautatyön. | Sami (laajennus Enki, Sami vahvistaa) |
| 2026-12-22 | **Kenraalin valtakunta tutkii (STORY-130, tila `review`):** vero laskee 70 prosentista 30:een, kun kassassa on 500 kultaa, ja ylimenevä kulta palkkaa oppineita (4 kultaa ja 1 tiede päivässä, enintään yksi kaupunkia kohden; omat säännöt). Hyväksyntäkierroksen tarkistuslista on Claude-dokumentti "GlobeCiv3: hyväksyntäkierros". | Vero ja ylellisyys jättivät tieteelle nollan, ja metsäinen maa ei tee kauppaa. | Enki (Sami vahvistaa luvut) |
| 2026-12-22 | **Ei saastumista (STORY-122):** uuden ajan ja teollisen ajan keksinnöt, tehtaat ja voimalat tulevat peliin ilman saastumista ja siivousta. | Sami: "ei saastumista". Se vaatisi oman siivousjärjestelmän. | Sami |
| 2026-12-22 | **STORY-122 yhtenä storyna ja oikeat laivat:** 17 keksintöä tehdään kerralla. Laivat ovat yksiköitä, jotka kuljettavat ja taistelevat, joten oletus omasta maavaikutuksesta (2026-11-24) ei enää päde laivoihin. Demokratiassa poissa oleva sotilas tekee kaksi tyytymätöntä, ja pitkä levottomuus kaataa hallituksen anarkiaan. | Sami valitsi kortilta (PLAN-110). Enki ehdotti jakoa kahtia. | Sami |
| 2026-12-22 | **PLAN-110 hyväksytty:** kilpailijat eivät purjehdi vielä (oma story myöhemmin), ja työläinen parantaa tien rautatieksi, jolloin ruudun tuotto kasvaa puolella alaspäin pyöristäen. | Enkin suositukset | Sami |
| 2026-12-22 | **Uusi aika ja teollinen aika (STORY-122, tila `review`):** omat säännöt toteutuksessa: Demokratiassa enintään puolet asukkaista viihdyttäjinä, Äänioikeus vähentää yhden tyytymättömän poissa olevaa sotilasta kohden (Freeciv), neuvonantajat perustavat satamakaupungin ja lähettävät laivan tutkimaan, eivätkä itse vaihda Demokratiaan tai Kommunismiin. | Ilman ensimmäistä hallitus ei voisi kaatua, ja ilman satamaa laivoja ei syntyisi. Odottaa Samin hyväksyntää. | Enki |
| 2026-12-22 | **Pelimerkit 3D:nä (STORY-131, tila `review`):** jokaisen merkin 3D-versio leikataan sen 2D-piirroksesta, joka on myös tekstuuri, joten uusi merkki ei tarvitse omaa mallia. Kytkin 2D/3D on yläpaneelin alla; valinta säilyy selaimessa eikä kuulu tallennukseen. Oletus on 2D. | Sami: 3D-versiot kytkimen taakse ja 2D-mallit tekstuureiksi | Sami |
| 2026-12-23 | **CI kymmenessä osassa (STORY-132, tila `review`):** selaintestit ajetaan rinnakkain, ja julkaisu odottaa niitä kaikkia. Ajoittain epäonnistuvaa testiä ei hoideta uusintayrityksillä, vaan syy selvitetään: yksi niistä oli pelin vika, jossa nopea napautus hukkui pitkän ruudun aikana. | Ajo kesti yli 80 min | Sami |
| 2026-12-23 | **PLAN-113 hyväksytty:** keksinnöt ja ydinsota tehdään kahdessa osassa (STORY-123 ja STORY-133). Ydinsota käydään oikeilla kaupungeilla pelaajan ja jäljellä olevien kilpailijoiden kesken, tuhot jäävät kartalle, ja pelaaja aloittaa sen Manhattan-projektin jälkeen. Lentokoneet ovat yksiköitä, joiden koti on kaupunki. Avaruusalus ei ole vielä voittotapa. | Enkin suositukset | Sami |
| 2026-12-23 | **Moderni aika ja atomiaika (STORY-123, tila `review`):** kaikki civ1:n 67 keksintöä ovat pelissä. Omat säännöt: vesivoimala kukkuloiden tai vuorten lähelle, yksi voimala kaupunkiin, Kierrätys antaa tehdaskaupungille 2 tuotantoa ja Fuusiovoima kaksinkertaistaa voimalan. Pommikone iskee joka toinen päivä enintään 8 ruudun päähän Kenraalin käskystä. Manhattan-projekti ja ohjustorjunta tulevat STORY-133:ssa ja sukellusvene kilpailijoiden laivojen kanssa. | Asia, joka ei vielä tee mitään, ei kuulu peliin | Enki (Sami vahvistaa) |
| 2026-12-23 | **Jokainen kilpailija oppii (STORY-134, tila `review`):** kilpailijan kaupunki tuottaa kolmen asukkaan koosta alkaen ainakin yhden tieteen päivässä (oma sääntö). Kultaiset tilat kirjoitettiin uudelleen. | Kilpailija, jonka maa ei tuota kauppaa, ei oppinut mitään tuhannessa päivässä | Enki (Sami vahvistaa) |
| 2026-12-23 | **PLAN-115 hyväksytty ja ydinsota pelissä (STORY-133, tila `review`):** Manhattan-projekti avaa sodan planeettatasolla. Mukana ovat pelaajan ja elossa olevien kilpailijoiden viisi suurinta kaupunkia, asukas on 4 miljoonaa, ja tappiot jäävät kartalle. Voitto ei päätä peliä, uusi sota aikaisintaan 50 päivän päästä, oudot sattumukset jäävät. Ohjuskilpi (civ1 SDI Defense) antaa täystorjunnan. Tallennus pitää sodan alun ja käskyt. | Pitkän pelin huipennus oikeilla panoksilla; käskyistä uudelleen pelattu sota ei vaadi luottamusta tallennukseen | Sami, Enki |
| 2026-12-30 | **Toimettomien yksiköiden turhat haut pois (STORY-135, tila `review`):** toimeton uudisasukas ja työläinen kysyvät kaupunkien työstetyt ruudut muistista, joka lasketaan uudelleen vasta, kun kaupunki, parannus tai tunnettu laji muuttuu, ja lääneihinsä rajattu tiedustelija ei etsi, kun niissä ei ole kartoitettavaa. Peli ei muuttunut (21 tilan tiivistettä samat). Myöhäisen päivän mediaani Nodessa (siemen 42, päivät 601–700): Kasvattaja 34 → 13 ms, Rakentaja 18 → 5 ms, Kartoittaja ennallaan 18 ms. | Mittaus ennen STORY-014:n suunnitelmaa: 64 % ja 57 % myöhäisestä päivästä kului hakuihin, jotka eivät löytäneet mitään uutta. Utu katselmoi (hyväksytty; esitarkistus oli hänen ehdotuksensa). | Enki (Sami vahvistaa) |
| 2026-12-31 | **Ei tiivistystä, ja ohjat käyntikerraksi (PLAN-117 hyväksytty, STORY-014):** alemmat tasot jatkavat neuvonantajilla koko tarkkuudella, koska mittaus ei osoita tarvetta tiivistää, ja kriteeri 1 mittaa nyt myöhäisen päivän kustannuksen (mediaani enintään 20 ms Nodessa). Tämä kumoaa 2026-11-23 päätöksen tiivistää alempi taso. Ohjat otetaan Ohjaan itse -valinnasta tasolla, joka on ylimmän avoimen tason alapuolella, ne antavat tason omat ohjaimet, ja neuvonantaja palaa, kun näkymä nousee tason yläpuolelle (komento release). | Sami valitsi kaikki suositukset. Utu katselmoi suunnitelman Anun sijasta (ensimmäinen versio hylätty: lepo korvattiin esitarkistuksella, ja ohjat saivat ohjaimet ja oikeat palautusrajat). | Sami |
| 2026-12-31 | **Ohjat käyntikerraksi (STORY-014, tila `review`):** Ohjaan itse tasolla, joka on ylimmän avoimen tason alapuolella, ottaa sen ohjat, ja neuvonantaja jatkaa komennolla release, kun näkymä nousee tason yläpuolelle (kaupunkitason ohjat, kun näkymä loittonee kaupungista). Ohjat antavat tason omat ohjaimet: kaupunkitaso työmaat, kaupunkialue yksiköt, rakentamisen, painotuksen, oston ja luettelon, ja valtio tutkimuksen ja verot (tutkimuskortti aukeaa kaupunkialueella kuten ennen). Taso, joka jäi noustessa omaan ohjaukseen, saa samat ohjaimet. Ohjat tallentuvat. Kriteerin 1 raja 20 ms ylittyy niukasti Kartoittaja-tavalla (20,5 ms) hitaammalla Xeon-koneella, jolla Rakentaja on 10,1 ja Kasvattaja 16,3 ms (STORY-135:n kolmas commit); Sami päättää rajasta. | PLAN-117, TICKET-IMPL-117. Utu katselmoi toteutuksen (hyväksytty muutoksin: tason omat ohjaimet, omaan ohjaukseen jäänyt taso, palautuksen marginaali ja Jatka-laskeutuminen). | Enki (Sami vahvistaa) |

### Avoimet kysymykset

1. ~~**Testipuhelin.**~~ Ratkaistu 2026-10-09: Samsung Galaxy S23 Ultra (päätöstaulukko).
2. ~~**GPL v3 ja siirretty koodi.**~~ Ratkaistu 2026-10-09 (päätöstaulukko).
3. **Tuntematon tekstuuri.** `earth_texture.png` globe-civilisationista ei ole mukana, ennen kuin sen lähde ja lisenssi on selvitetty. Maasto generoidaan proseduraalisesti.
4. ~~**"Infinite" ylemmässä CLAUDE.md:ssä.**~~ Ratkaistu 2026-10-09: tekijänä on Sami. Muutettu 2026-11-19: organisaatio on Infinite, ja tekijärivi on "Sami Räisänen / Infinite" (päätöstaulukko).
5. ~~**Riippuvuuksien haavoittuvuudet.**~~ Ratkaistu 2026-10-09: `npm audit fix` ajettiin osana PLAN-002:ta, ja tulos on 0 haavoittuvuutta.
6. ~~**Dependabotin 9 PR:ää.**~~ Ratkaistu 2026-10-09: mergetty yhtenä päivityksenä (päätöstaulukko).
7. ~~**Haarasuojaus.**~~ Ratkaistu 2026-10-09: kehitysvaiheessa omat haarat mergetään mainiin kysymättä (päätöstaulukko). Haarasuojaus otetaan käyttöön moninpelin myötä (2026-11-19).
8. ~~**STORY-004:n lopullinen vahvistus.**~~ Ratkaistu 2026-10-09: STORY-004 hyväksyttiin, ja Phaser-päätös vahvistui (päätöstaulukko).
9. **Rajashaderin kustannus keskitason puhelimella.** Intel UHD:lla myöhäinen peli pyörii noin 52 fps:llä (2026-10-19, siemen 42, valtiotaso 0,37 R), ja ruutujen määrä vaihtelee jakamisen hystereesin takia (63–116). Puhelinta on mitattu vain STORY-004:n tyhjällä maailmalla. Ratkaisee mittaus puhelimella tai vapaalla GPU:lla. Yksityiskohdat ovat aiemmissa päätösriveissä ja testitiketeissä TICKET-TEST-010, 014 ja 017.
10. ~~**Assets-maastoshaderit.**~~ Ratkaistu 2026-10-10: vesi kirjoitettiin omana, ja pelto, metsä ja korkokuva näkyvät ruuduissa pintakuvioina (päätöstaulukko, muistion kohta 6).
11. ~~**Pelattavuuden uudistus.**~~ Ratkaistu 2026-11-19: jokainen taso on oma pelinsä Settlersistä Nuclear Wariin, ja alempi taso jatkaa neuvonantajilla (päätöstaulukko).
12. **Moninpeli.** Palvelin, kutsutapa (ehdotus: anonyymi istunto ja kutsulinkki) ja kellon malli: reaaliaikainen kello (noin 1,5 s per päivä) ei sovi suoraan yhteen moninpelin kanssa, joten joko palvelin ajaa kelloa tai peli etenee vuoroissa. Ratkaistaan moninpeli-epicin suunnitelmassa MVP:n jälkeen.
13. **Planeettataso (Nuclear War).** Mekaniikat ja lähteet. 2026-11-24: lähteeksi löytyi rekonstruktio NuclearWar-ReNuked-Web (commit 691fa2b, ei lisenssiä), josta ydinsotakokeilu (STORY-126) ottaa vain säännöt ja luvut. Ratkaistu 2026-12-23: ydinsota käydään oikeilla kaupungeilla Manhattan-projektin jälkeen (STORY-133). MVP:n jälkeen.
14. ~~**Tasojen nousuehtojen luvut.**~~ Ratkaistu 2026-11-19: 2 askelta, 3 kaupunkia, 4 lääniä ja 7 lääniä (päätöstaulukko, STORY-087). Kalibrointi autopilotilla (STORY-085) ja seuraavalla pelitestillä.
15. **Lähteiden lisenssit ja saatavuus.** Freeserf, Freeciv civ2civ3 ja Unciv tarkistetaan ennen ensimmäistä niistä lainattua lukua. Lainataan vain mekaniikat, mutta lähdeviite kirjataan. Freeserf tarkistettu 2026-11-20: GPL-3.0 (COPYING, github.com/freeserf/freeserf, commit f537310), ja luvut ovat tiedostoissa src/building.cc ja src/inventory.cc. Freeciv civ2civ3 tarkistettu 2026-11-22: GPL-2.0-or-later (github.com/freeciv/freeciv, commit fb460e6, data/civ2civ3 ja common/borders.c). Unciv odottaa omaa storyaan.
16. **Inannan malli.** Sonnet vai Opus: arvioidaan PLAYTEST-001:n jälkeen raporttien syvyyden perusteella. PLAYTEST-001 ajettiin Sonnetilla pilvessä 2026-11-19 (130 työkalukutsua, 12,6 min) ja PLAYTEST-002 2026-11-20 (92 työkalukutsua, 12,6 min); arvio odottaa Samia.
17. **STORY-086:n uusinta.** Komentokerros on valmis kaupungin perustamiselle, rakennuksille, yksiköiden tilauksille, tutkimukselle, neuvonantajille, ostolle ja tavoitteille, mutta uusintaa tallennuksen komentolokista ei voi ajaa, koska päivän laskenta on selaimessa (main.ts). 2026-11-22: neuvonantajien pelin uusinta todennetaan STORY-095:ssä (PLAN-092 hyväksytty), ja pelaajan omat teot (moodit, lippu, verot, vallankumous, painotukset, diplomatia ja korttien valinnat), jotka ovat yhä suoria muutoksia, tulevat komennoiksi STORY-112:ssa. STORY-095 todensi neuvonantajien pelin uusinnan Nodessa 2026-11-22 (tests/sim/run.test.ts). STORY-112 teki pelaajan teoistakin komentoja 2026-11-23, ja Node uusii pelaajan oman pelin tallennuksen komentolokista (tests/sim/acts.test.ts). STORY-086 on tilassa `in_progress`; Sami päättää, riittääkö tämä sen hyväksyntään.
18. **STORY-017:n uusi kriteeri.** Enki lisäsi PLAYTEST-001:n korjauksen 1: peli pysähtyy vain, kun jokin on oikeasti uutta, ja toistuvat ehdotukset ovat ilmoituksia ilman pysäytystä. Toteutettu 2026-11-20 (ensimmäinen kaupunkipaikka, ensimmäiset rosvot ja ensimmäinen paimentolaishyökkäys), kun Sami sanoi "jatka"; Sami vahvistaa tai muuttaa.
19. **MVP:n koko.** Uudet storyt 096, 098, 099, 101 (kantajat erotettiin STORY-088:sta Utun katselmoinnissa), 108 (PLAYTEST-002:n korjaukset), 111 (läänin jumi) 112 (pelaajan teot komennoiksi) 113 (autopilotin löytämä jumi), 114 ja 115 (valtiotason näkymä) sekä 117 (nykiminen, jaettiin STORY-014:stä) nostivat MVP:n 30 storyyn, kun raja ylisuunnittelulle on 20. Enkin ehdotus: tasojen sisältö (STORY-099) sulautetaan EPIC-010:n ja EPIC-011:n storyihin 088–094 eikä se tuo uusia, ja STORY-014 (alempi taso tiivistettynä) siirtyy MVP:n jälkeen, jos tahti vaatii. Sami päättää.

20. ~~**Lähteiden nimet pelissä.**~~ Ratkaistu 2026-11-21: Tietokirjan sivuilla ei näytetä lähdettä (päätöstaulukko).
21. ~~**Ruuti voi jäädä saavuttamatta.**~~ Ratkaistu 2026-12-22: keksintö avautuu myös kilpailijan tiedosta (päätöstaulukko, STORY-129).

### Ratkenneet kysymykset

- ~~Luovutaanko Phaser-overlaysta?~~ Ratkaistu 2026-10-09: kyllä (päätöstaulukko).
- ~~Kuutiopallo-quadtree vai jokin muu hierarkia?~~ Ratkaistu 2026-10-09: kuutiopallo ja quadtree.
- ~~Kuinka syvälle MVP zoomaa?~~ Ratkaistu 2026-10-09: tasolle noin 12.
- ~~Suorituskykytavoite?~~ Ratkaistu 2026-10-09: 60 fps työpöydällä ja 30 fps puhelimessa. Testipuhelin on yllä avoin.
- ~~AI:n nimi?~~ Ratkaistu 2026-10-09: Linssi.
- ~~Response Protocol?~~ Ratkaistu 2026-10-09: alkuotsikko.
- ~~Lisenssi?~~ Ratkaistu 2026-10-09: GPL v3.
- ~~Luodaanko repo julkisena?~~ Ratkaistu 2026-10-09: kyllä.
- ~~Phaser-riippuvuus?~~ Ratkaistu 2026-10-09: poistettu heti.
- ~~AI:n nimet uudessa projektissa?~~ Ratkaistu 2026-11-19: anunnakit Anu, Enki, Utu, Nisaba ja Inanna.
- ~~Organisaatio?~~ Ratkaistu 2026-11-19: Infinite.
- ~~MVP:n rajaus uudessa suunnassa?~~ Ratkaistu 2026-11-19: pelaaja nousee kaupunkitasolta valtiotasolle (EPIC-007–011).
