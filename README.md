# OVERVLUCHT – Drone portfolio

Live op **https://overvlucht.nl**

Portfolio-website voor drone fotografie, video en landscanning.
Gemaakt met alleen HTML, CSS en JavaScript, dus je hoeft niets te installeren of te bouwen.

## Online zetten met GitHub Pages

1. Maak een account op [github.com](https://github.com) (als je die nog niet hebt).
2. Klik rechtsboven op **+** → **New repository**.
   - Wil je het adres `https://<gebruikersnaam>.github.io`? Noem de repository dan precies `<gebruikersnaam>.github.io`.
   - Elke andere naam geeft het adres `https://<gebruikersnaam>.github.io/<naam>`.
   - Zet hem op **Public**, en klik op **Create repository**.
3. Zet de bestanden erop met **GitHub Desktop** (gratis, [desktop.github.com](https://desktop.github.com)):
   kies *Clone repository*, kopieer **alle bestanden en mappen uit deze map** naar de gekloonde map
   (`index.html`, `styles.css`, `script.js`, `.nojekyll`, `images/`, `media/`) en klik op **Commit** en **Push**.
   - Waarom niet via de website? De video's zijn in hoge kwaliteit (tot ~90 MB per stuk). Via de GitHub-website
     mag een bestand maar 25 MB zijn; met GitHub Desktop is het maximum 100 MB.
   - Let op: `index.html` moet direct in de hoofdmap staan, niet in een submap.
   - `.nojekyll` is een verborgen bestand. Zie je hem niet, zet dan in Verkenner *Beeld → Verborgen items* aan.
4. Ga naar **Settings → Pages**. Kies bij *Source* **Deploy from a branch**, bij *Branch* **main** en map **/ (root)**, en klik op **Save**.
5. Na 1 à 2 minuten staat je site online op het adres dat GitHub daar laat zien.

Wil je later iets aanpassen? Upload het gewijzigde bestand opnieuw; de site wordt dan vanzelf bijgewerkt.

## Eigen foto's en video

- Zet je foto's in een map `images/` en verwijs ernaar in `index.html`, bijvoorbeeld
  `<img src="images/polder.jpg" ...>`. Vervang zo de voorbeeldlinks (`https://picsum.photos/...`).
- Zet je promotievideo in `media/` als `promo.mp4`.
- GitHub accepteert bestanden tot **100 MB** (via de website zelfs maar **25 MB** per bestand).
  Exporteer de video daarom compact (bijvoorbeeld 1080p, H.264), of zet hem op YouTube/Vimeo en embed hem.
- Maak foto's kleiner voor een snelle site: ongeveer 2000 px breed en minder dan 500 KB per foto.
- Let op hoofdletters: `Polder.JPG` en `polder.jpg` zijn op GitHub twee verschillende bestanden.

## Contactformulier

GitHub Pages kan zelf geen e-mail versturen. Daarom staan er bovenaan in `script.js` twee instellingen:

- `email`: je e-mailadres. Zonder verdere instelling opent het formulier het mailprogramma van de bezoeker.
- `formEndpoint`: maak gratis een formulier aan op [formspree.io](https://formspree.io) en plak de link hier,
  bijvoorbeeld `"https://formspree.io/f/abcdwxyz"`. Aanvragen komen dan direct in je mailbox.

## Eigen domeinnaam (optioneel)

Heb je een domein (bijvoorbeeld `jouwnaam.nl`)? Vul het in bij **Settings → Pages → Custom domain**
en volg de DNS-uitleg van GitHub bij je domeinprovider.
