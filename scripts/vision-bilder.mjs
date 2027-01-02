// Nimmt die Bilder von Vision für Webseite und Doku neu auf. Nach jeder neuen Funktion laufen lassen, die man sieht.
//   node scripts/vision-bilder.mjs <Adresse> [--doku <Pfad zu StageCraft-Doku>] [name …]
// Adresse: https://vision.stagecraft.solutions oder ein lokaler Stand (npm run build && npx vite preview in vision).
// Webseite: public/assets/img/vision-<name>.webp. Doku: docs/assets/screens/vision-<name>.png.
// Neue Funktion: hier eine Zeile ergänzen und das Bild in Doku (docs/vision/) und, wenn es ein eigenes Werkzeug ist, in public/index.html einbauen.
// Braucht Playwright mit Chromium (`npm i -g playwright`), kein Teil der Webseite.
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2), at = args.indexOf("--doku"), doku = at < 0 ? null : args.splice(at, 2)[1];
const [url = "https://vision.stagecraft.solutions", ...only] = args;
let pw; try { pw = createRequire(import.meta.url)("playwright"); } catch { pw = createRequire(execSync("npm root -g").toString().trim() + "/")("playwright"); }

// start: Adresse ?start=…, tun: was vor der Aufnahme passiert, web: Ausschnitt für die Webseite [x, y, Breite, Höhe] im Verhältnis 16:10
const fit = (p) => p.getByRole("button", { name: "Alles zeigen" }).click();
const plans = async (p, page) => { await p.locator("#view-patch").click(); await p.locator(`#plans-${page}`).click(); };
const arrange = async (p, way) => { await p.locator("#arrange").click(); await p.locator(`#arrange-${way}`).click(); await p.waitForTimeout(500); };
// Das Hallenbild (Webseite vision-venue.webp, Doku vision-halle.png) ist ein Ausschnitt aus docs/bilder/venue-halle.png im Repo vision
const SHOTS = [
  { name: "start", start: "" },
  { name: "design", start: "buehne_l", web: [270, 290, 880, 550], tun: fit },
  { name: "live", start: "buehne_l", web: [270, 190, 880, 550], tun: async (p) => { await fit(p); await p.getByRole("button", { name: "Live-Ansicht" }).click(); await p.waitForTimeout(4000); } },
  { name: "teile", start: "buehne_l", tun: async (p) => { await p.getByRole("button", { name: "Teil hinzufügen" }).click(); await p.waitForTimeout(3000); } },
  { name: "traversen", start: "traversen-dach", web: [270, 275, 880, 550], tun: fit },
  { name: "geruest-delay", start: "beispiel_delay" },
  { name: "geruest", start: "geruest", tun: async (p) => { await p.locator("[data-preset=foh]").click(); } },
  { name: "line-array", start: "line-array-6", web: [320, 50, 1120, 700] },
  { name: "buehne", start: "buehne-mit-gelaender", web: [270, 150, 880, 550] },
  { name: "rack", start: "rack-side", web: [270, 120, 880, 550], tun: fit },
  { name: "rackblende", start: "rackblende-strom", web: [270, 190, 880, 550] },
  { name: "venue", start: "venue-saal", tun: fit },
  { name: "verkabeln", start: "rack-side", tun: async (p) => { await p.getByRole("button", { name: "Verkabeln", exact: true }).click(); } },
  { name: "patch", start: "buehne_l", tun: async (p) => { await plans(p, "patch"); await p.getByRole("button", { name: "Automatisch patchen" }).click(); await p.waitForTimeout(5000); } },
  // Pläne (Vision v0.17.0): Vorlagen, Bühnenbauplan im Editor, Line-Array auf schrägem Boden
  { name: "plaene", start: "buehne_l", tun: async (p) => { await plans(p, "docs"); await p.waitForTimeout(4000); } },
  { name: "dokument", start: "buehne_m", web: [330, 110, 1096, 685], tun: async (p) => { await plans(p, "docs"); await p.locator('[data-key="d:vorlage-buehne"]').click(); await p.locator("#doc-edit").click(); await p.waitForTimeout(2000); await p.locator('.doc-hit[title="Bühnenbauplan"]').click(); await p.mouse.move(5, 400); } },
  { name: "line-array-schraege", start: "line-array-6", tun: async (p) => { await p.locator(".arr-floor summary").click(); await p.locator("#floor-add").click(); await p.locator('[data-key="b-0-0"]').fill("12"); await p.keyboard.press("Enter"); await p.locator('[data-key="b-1-1"]').fill("3"); await p.keyboard.press("Enter"); } },
  { name: "effekte", start: "beispiel_effekte", tun: fit },
  // Anordnen (Vision v0.15.0): Scheinwerfer am Gurt, Bässe im Kreis, Podeste am gezeichneten Pfad
  { name: "anordnen", start: "buehne_m", tun: async (p) => { await p.mouse.click(720, 388); await arrange(p, "rail"); await p.mouse.move(700, 333); await p.mouse.click(700, 333); await p.waitForTimeout(500); } },
  { name: "anordnen-kreis", start: "buehne_m", tun: async (p) => { await p.mouse.click(533, 640); await arrange(p, "circle"); await p.mouse.move(470, 760); await p.mouse.click(470, 760); await p.mouse.move(590, 775, { steps: 4 }); await p.mouse.click(590, 775); await p.waitForTimeout(500); await p.mouse.move(700, 500); await p.mouse.wheel(0, 300); } },
  { name: "anordnen-pfad", start: "buehne", tun: async (p) => {
    await p.locator("#deck-w").fill("2"); await p.locator("#deck-d").fill("1"); await p.locator("#deck-fill").click(); await p.getByRole("button", { name: "Auswählen", exact: true }).click();
    const b = await p.locator("[data-deck]").first().boundingBox(); await p.mouse.click(b.x + 20, b.y + 20); await arrange(p, "path"); await p.mouse.move(710, 440); for (let k = 0; k < 6; k++) await p.mouse.wheel(0, 100);
    for (const [x, y] of [[330, 420], [700, 690], [1080, 420]]) await p.mouse.click(x, y); await p.getByRole("button", { name: "Kurve", exact: true }).click(); await p.locator("#trace-done").click(); const n = p.locator("#twin").getByLabel("Anzahl"); await n.fill("3"); await n.press("Enter"); } },
  // Baum (Vision v0.16.0): Räume, eine Ebene und eine Achse, zwei Scheinwerfer symmetrisch
  { name: "baum", start: "venue-saal", tun: async (p) => {
    const turn = (end) => p.locator(`.tree [data-node${end}] .pk-turn`).first().click();
    await p.locator("#left").getByText("Design", { exact: true }).click(); await p.locator("#plane-add").click(); await p.locator("#new-axis-y").click(); await p.waitForTimeout(300);
    await turn('^="r:"'); await turn('$=":licht"'); await turn('^="t:"'); const lamps = p.locator('.tree [data-node^="i:"] .tr-open');
    await lamps.first().click(); await lamps.last().click({ modifiers: ["Shift"] }); await arrange(p, "pair"); await p.locator('.tree [data-node^="p:"] .tr-open').last().click(); await p.getByRole("button", { name: "Nicht jetzt" }).click({ timeout: 2000 }).catch(() => {}); await p.mouse.move(560, 330); for (let k = 0; k < 4; k++) await p.mouse.wheel(0, -200); } },
  // Oval und Pfad (Vision v0.16.0): Bässe im Oval, Bässe an einem gezeichneten Pfad
  { name: "oval", start: "buehne_m", tun: async (p) => { await p.getByRole("button", { name: "Nicht jetzt" }).click({ timeout: 2000 }).catch(() => {}); await p.mouse.click(533, 640); await arrange(p, "oval"); await p.mouse.move(470, 760); await p.mouse.click(470, 760); await p.mouse.move(580, 772, { steps: 4 }); await p.mouse.click(580, 772); await p.waitForTimeout(500); await p.mouse.move(700, 500); for (let k = 0; k < 2; k++) await p.mouse.wheel(0, 200); } },
  { name: "pfad", start: "buehne_m", tun: async (p) => {
    await p.getByRole("button", { name: "Nicht jetzt" }).click({ timeout: 2000 }).catch(() => {}); await p.locator("#plane-add").click(); await p.locator("#new-path").click(); for (const [x, y] of [[340, 640], [430, 760], [700, 815], [960, 800]]) { await p.mouse.move(x, y); await p.waitForTimeout(100); await p.mouse.click(x, y); }
    await p.locator("#trace-done").click(); await p.locator("#path-smooth").check(); await p.mouse.click(533, 640); await arrange(p, "path"); await p.locator('[id^="arrange-at-"]').first().click(); await p.waitForTimeout(400); await p.locator("#path-edit").click(); await p.mouse.move(700, 500); await p.mouse.wheel(0, 200); } },
  // Griffe und Maße: gerade Strecken und angesetzte Bögen
  { name: "bogen", start: "buehne_m", tun: async (p) => {
    await p.getByRole("button", { name: "Nicht jetzt" }).click({ timeout: 2000 }).catch(() => {}); await p.locator("#plane-add").click(); await p.locator("#new-path").click(); const go = async (x, y) => { await p.mouse.move(x, y, { steps: 3 }); await p.waitForTimeout(150); await p.mouse.click(x, y); }, piece = (name) => p.getByRole("button", { name, exact: true }).click();
    await go(330, 640); await go(430, 760); await piece("Bogen"); await go(640, 810); await piece("Gerade"); await go(900, 790); await p.locator("#trace-done").click(); await p.mouse.move(700, 500); await p.mouse.wheel(0, 200); } },
  // Satz wählen und Menü (Vision v0.34.0): Doppelklick auf das linke Line-Array, dann Rechtsklick
  { name: "symmetrie", start: "buehne_l", tun: async (p) => { const at = [372, 410]; await p.mouse.dblclick(...at); await p.waitForTimeout(400); await p.mouse.click(...at, { button: "right" }); await p.waitForTimeout(300); } },
].filter((s) => !only.length || only.includes(s.name));

const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "localhost,127.0.0.1" } : undefined;
const browser = await pw.chromium.launch({ proxy, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
let failed = 0;
const take = async ({ name, start, tun, web }) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: "de-DE", colorScheme: "light", reducedMotion: "reduce" });
  try {
    await page.goto(`${url}/${start && `?start=${start}`}`);
    if (start) await page.waitForFunction(() => !document.body.classList.contains("home"), null, { timeout: 60_000 });
    await page.waitForTimeout(2500); await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => {});
    await tun?.(page); await page.waitForTimeout(3000);
    const png = await page.screenshot();
    if (doku) writeFileSync(`${doku}/docs/assets/screens/vision-${name}.png`, png);
    if (web) {
      const [x, y, width, height] = web, cut = (await page.screenshot({ clip: { x, y, width, height } })).toString("base64");
      const b64 = await page.evaluate(async (b) => { const i = new Image(); i.src = `data:image/png;base64,${b}`; await i.decode(); const c = document.createElement("canvas"); c.width = 1320; c.height = 825; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(i, 0, 0, 1320, 825); return c.toDataURL("image/webp", 0.84).split(",")[1]; }, cut);
      writeFileSync(new URL(`../public/assets/img/vision-${name}.webp`, import.meta.url), Buffer.from(b64, "base64"));
    }
    console.log("ok  ", name);
  } catch (e) { failed++; console.log("FEHLT", name, String(e).split("\n")[0]); }
  await page.close();
};
const queue = [...SHOTS];
await Promise.all([1, 2, 3, 4].map(async () => { for (let s; (s = queue.shift()); ) await take(s); }));
await browser.close();
process.exitCode = failed ? 1 : 0;
