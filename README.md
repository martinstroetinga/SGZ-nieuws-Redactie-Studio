# S.G.Z. Nieuws — Redactie Studio

Webapplicatie waarmee de redactie van **N.V.M. Stoomgroep Zuid** direct in de browser artikelen kan schrijven of **Word-documenten (`.docx`) van clubleden kan importeren**, foto's kan plaatsen, live een A4-voorbeeld kan bekijken en met één klik een verzendklare **A4-PDF** kan opslaan.

De vormgeving sluit 1-op-1 aan op de definitieve website **www.stoomgroepzuid.nl** (*Staalblauw `#24405E`*, *NS Geel `#E5A910`*, warm papier `#F9F8F5`, witte afgeronde kaarten met `#E3E7EE`-randen, categorie-pillen en *Source Serif 4 + Inter* typografie).

## Overzicht van de 4 tabbladen
1. **1. Editie:** editienummer, jaargang, uitgiftedatum, maandlabel, *Van de redactie* en backup/beheer.
2. **2. Artikelen:** artikelen schrijven of importeren vanuit Word (`.docx`), foto's plaatsen met cut-outs & bijschriften, **`✨ Slim indelen`** en de AI-schrijfhulp.
3. **3. Algemene info:** Google Agenda (automatisch de komende 5 bijeenkomsten), verenigingsgegevens, locaties, IBAN, archief en bestuurssamenstelling (Colofon).
4. **4. Word & AI:** het simpele Word-invultemplate downloaden, `.docx`-bestanden inslepen en optioneel je gratis Google Gemini API-sleutel instellen & testen.
- **Artikelen aanleveren via simpel Word-template (`.docx`):**
  - Geef clubleden het eenvoudige sjabloon `assets/SGZ_Artikel_Template.docx` (slechts 3 invulvakjes + schrijfplek + optioneel foto's eronder plakken, met bovenaan `redactie@stoomgroepzuid.nl`).
  - Klik in de studio op **`📥 Word importeren`** (of sleep 1 of meerdere `.docx`-bestanden in tabblad *4. Word & AI*): tekst, opmaak, links én alle ingeplakte foto's (incl. bijschriften) worden automatisch als nieuw artikel toegevoegd — 100% lokaal in de browser!
- **Automatische lay-out, AI `✨ Slim indelen`, begeleide voorstellen & klikbare `+`-fotovlakken:** klik rechts boven het voorbeeld op **`✨ Slim indelen`** — de studio deelt artikelen en foto's strak in zonder overloop (en schuift foto's automatisch onder de tekst of in de fotostrook waar ruimte is), plaatst klikbare grijze **`+`-fotovlakken** op lege plekken én opent een compact **AI Opmaak-voorstellen**-venster met concrete verbetervoorstellen (*tekst iets korter maken*, *tekst iets langer maken* of *foto uploaden*), elk met één klik door AI uit te voeren of ongedaan te maken. Heb je twee halflege pagina's die nét niet samen passen? Klik op **`✂️ AI: -1 pagina`**, altijd met **`↶ Terugzetten`** of de centrale **`↶ Ongedaan maken`**-knop bovenin.
- **Foto-plaatsing, 8 cut-outs & automatisch bijschrift:**
  - Kies per foto de plaatsing (*Automatisch*, *Boven tekst*, *Rechts/Links naast tekst*, *Onder tekst*, *Fotostrook*) en vorm (*Afgerond*, *Breedbeeld 16:9*, *Vierkant*, *Rond*, *Boog*, *Schuin kader*, *Fotokaart*, *Volledig voor flyers/QR*), met automatisch bewerkbaar bijschrift (offline én via Gemini Vision AI).
- **✨ Automatisch aanvullen / herschrijven:**
  - Herschrijf tekst vlotter, kort iets in bij overloop of vul automatisch aan tot de pagina mooi gevuld is — altijd met **↶ Ongedaan maken** (werkt offline én optioneel met een gratis Google Gemini API-sleutel).
- **Artikelen slepen tussen pagina's & pagina's op slot zetten (`🔓 / 🔒`):**
  - Sleep elk artikel (vanuit het live A4-voorbeeld óf vanuit de lijst links) naar een andere pagina (of naar de dropzone onderaan voor een nieuwe pagina). Past een artikel net niet op die pagina? Dan verschijnt er direct een **rood waarschuwingskader** om de pagina zodat je weet dat je de tekst of foto even kunt aanpassen.
  - Tevreden over een pagina? Klik rechtsboven op die pagina op **`🔓 Slot`** (`🔒 Op slot`): **`✨ Slim indelen`** en **`✂️ AI: -1 pagina`** laten vergrendelde pagina's voortaan volledig met rust!
- **Voorbeeld laden, Begin met leeg template, Opslaan & Importeren:**
  - **`📄 Voorbeeld`** laadt de complete voorbeeldeditie (*Editie 1 / 2026*) incl. foto's.
  - **`Begin met leeg template`** (in de bovenbalk) toont eerst een duidelijke waarschuwing en maakt daarna de nieuwsbrief helemaal leeg (clubinfo & bestuur blijven bewaard; met **`↶ Ongedaan maken`** haal je het desgewenst terug).
  - **`Sla lokaal op`** (gele hoofdknop) en **`Importeer nieuwsbrief`** (direct ernaast in de bovenbalk) bewaren en heropenen de hele conceptnieuwsbrief inclusief alle foto's als `.json`-bestand op je eigen computer.
- **Verstelbare schermverdeling:**
  - Sleep de verticale scheidingsbalk tussen het schrijfgedeelte en het live A4-voorbeeld naar links of rechts om zelf de gewenste breedte in te stellen (je voorkeur wordt onthouden).

## Online zetten op GitHub Pages (optioneel)
1. Upload de map `RedactieStudio` naar een GitHub-repository (inclusief `.github/workflows/update-agenda.yml`).
2. Kies onder **Settings → Pages**: **Deploy from a branch** → `main` → `/ (root)` → **Save**.
3. Start eenmalig **Actions → Ververs SGZ Google Agenda → Run workflow** zodat `agenda_cache.ics` elke ochtend automatisch de **komende 5 bijeenkomsten** uit Google Agenda ververst.
