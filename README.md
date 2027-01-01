# Website

Landingpage von Stagecraft Solutions unter `stagecraft.solutions`.

**Stand:** Zwei Hauptwerkzeuge: Vision (mit Traversen, Line-Array, Bühne, Rack, Rackblende, Venue) und Plan (die Software StageCraft, so heißt sie im Code weiter). Darunter die Library als Datenbasis, die Rack Manufaktur, offene Daten, FAQ, Impressum und Datenschutz. Noch `noindex`.

**Bilder von Vision** für Webseite und Doku nimmt `node scripts/vision-bilder.mjs <Adresse> [--doku <Pfad zu StageCraft-Doku>]` neu auf. Kommt in Vision eine sichtbare Funktion dazu, laufen Bild, Doku und bei einem eigenen Werkzeug die Kachel hier in derselben Runde mit. Erst freigeben, wenn die passende Vision-Version online ist, die Kacheln verlinken direkt hinein (`?start=…`).

Lokal ansehen: `python3 -m http.server 8771 -d public`, dann <http://localhost:8771/>. Keine externen Quellen; Schriften (OFL 1.1) und Bilder liegen in `public/assets/`.

## Betrieb (Hermes)

- Adresse: `stagecraft.solutions` → DSM-Reverse-Proxy → `127.0.0.1:8752`
- Der Container läuft über die gemeinsame `docker-compose.yml` in `/volume1/docker/StagecraftSolutions` (Dienst `website`).
- Inhalt liegt in `public/` (statisch, nginx).
- Dokumentation unter `/doku/`: Quelle ist das private Repo `StageCraft-Doku` (MkDocs Material), ausgecheckt neben diesem Repo in `/volume1/docker/StagecraftSolutions/StageCraft-Doku` (`update.sh` holt es). Build-Kontext des Images ist deshalb der übergeordnete Ordner; das Image baut die Doku mit MkDocs und legt das HTML nach `/doku/`.
- Aktualisieren: dort `./update.sh website` (holt `main` per `git pull` und baut neu).
