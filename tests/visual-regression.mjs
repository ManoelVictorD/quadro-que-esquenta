// Gate visual do quadro-que-esquenta: screenshot desktop, tablet e
// mobile contra baselines versionadas em tests/visual-baselines,
// regressao visual pixel a pixel, axe-core sem violacao critica ou
// seria, console silencioso, zero overflow e estados carregando,
// vazio, erro e sucesso exercitados de verdade no navegador.
// Uso: npm run gate-visual [-- --atualizar-baseline]
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const requireVisual = createRequire(join(raiz, "tools-visual", "package.json"));
const { chromium } = requireVisual("playwright-core");
const pixelmatch = requireVisual("pixelmatch").default;
const { PNG } = requireVisual("pngjs");
const caminhoAxe = requireVisual.resolve("axe-core/axe.min.js");
const atualizar = process.argv.includes("--atualizar-baseline");
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json; charset=utf-8", ".svg": "image/svg+xml" };
const servidor = createServer((req, res) => {
  const caminho = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
  const relativo = normalize(caminho === "/" ? "index.html" : caminho.slice(1));
  if (relativo.startsWith("..")) { res.writeHead(403).end(); return; }
  try { const corpo = readFileSync(join(raiz, relativo)); res.writeHead(200, { "content-type": TIPOS[extname(relativo)] || "application/octet-stream" }); res.end(corpo); }
  catch { res.writeHead(404).end("nao encontrado"); }
});
await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
const url = `http://127.0.0.1:${servidor.address().port}/`;
function acharNavegador() {
  const candidatos = [process.env.CHROMIUM_EXECUTABLE, process.env.CHROMIUM_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);
  const achado = candidatos.find((c) => existsSync(c));
  if (!achado) throw new Error("Chrome/Chromium nao encontrado: defina CHROMIUM_EXECUTABLE");
  return achado;
}
let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok" : "FALHA"} - ${msg}`); if (!cond) falhas += 1; };
const viewports = [["desktop", 1440, 900], ["tablet", 768, 1024], ["mobile", 390, 844]];
const navegador = await chromium.launch({ executablePath: acharNavegador(), args: ["--no-sandbox"] });
try {
  for (const [nome, largura, altura] of viewports) {
    // Carregando de verdade: sem o script, a pagina fica no estado
    // carregando com aria-busy; com o script, o vazio nomeado aparece.
    const paginaCarregando = await navegador.newPage({ viewport: { width: largura, height: altura } });
    await paginaCarregando.route("**/src/app.js", (rota) => rota.abort());
    await paginaCarregando.goto(url, { waitUntil: "load" });
    const carregando = await paginaCarregando.evaluate(() => {
      const el = document.getElementById("estado");
      return { estado: el.dataset.estado, busy: el.getAttribute("aria-busy"), texto: el.textContent,
        campos: document.querySelectorAll("#form input").length };
    });
    // Sem o script os campos ja estao no HTML (nada salta quando ele
    // chega) e o estado segue carregando com aria-busy ate ele ligar.
    ok(carregando.estado === "carregando" && carregando.busy === "true" && carregando.campos === 4,
      `${nome}: estado carregando com aria-busy e campos ja no HTML`);
    await paginaCarregando.close();

    const contexto = await navegador.newContext({ viewport: { width: largura, height: altura }, reducedMotion: "reduce", bypassCSP: true });
    const pagina = await contexto.newPage();
    const mensagens = [];
    pagina.on("console", (m) => mensagens.push(`${m.type()}: ${m.text()}`));
    pagina.on("pageerror", (e) => mensagens.push(`pageerror: ${e.message}`));
    await pagina.goto(url, { waitUntil: "networkidle" });
    const vazio = await pagina.evaluate(() => ({
      resultado: document.getElementById("resultado").dataset.estado,
      texto: document.getElementById("vazio")?.textContent || "",
    }));
    ok(vazio.resultado === "vazio" && /Nenhuma análise ainda/.test(vazio.texto), `${nome}: estado vazio com proxima acao`);
    await pagina.evaluate(() => window.scrollTo(0, 0));
    await pagina.waitForTimeout(120);
    const foto = await pagina.screenshot({ fullPage: false });
    const baselineCaminho = join(raiz, "tests", "visual-baselines", `${nome}.png`);
    if (atualizar || !existsSync(baselineCaminho)) {
      mkdirSync(dirname(baselineCaminho), { recursive: true });
      writeFileSync(baselineCaminho, foto);
      console.log(`ok - ${nome}: baseline visual ${atualizar ? "atualizada" : "criada"} (${largura}x${altura})`);
    } else {
      const atual = PNG.sync.read(foto); const base = PNG.sync.read(readFileSync(baselineCaminho));
      if (atual.width !== base.width || atual.height !== base.height) {
        ok(false, `${nome}: dimensao da baseline mudou de ${base.width}x${base.height} para ${atual.width}x${atual.height}`);
      } else {
        const diff = new PNG({ width: atual.width, height: atual.height });
        const diferentes = pixelmatch(base.data, atual.data, diff.data, atual.width, atual.height, { threshold: 0.2 });
        const razao = diferentes / (atual.width * atual.height);
        ok(razao <= 0.08, `${nome}: regressao visual ${(razao * 100).toFixed(2)}% de pixels diferentes, teto 8%`);
      }
    }
    // Sucesso: quadro no limite e quente vira risco com alivio.
    await pagina.fill("#f-corrente", "63"); await pagina.fill("#f-temperatura", "72");
    await pagina.click('button[type="submit"]');
    await pagina.waitForSelector('#resultado[data-estado="sucesso"]');
    const sucesso = await pagina.textContent("#resultado");
    ok(/Quadro em risco de cair/.test(sucesso) && /12\.6 A/.test(sucesso), `${nome}: sucesso de risco com alivio calculado`);
    // Erro com recuperacao: limite zero reprova e corrigir volta.
    await pagina.fill("#f-limite", "0");
    await pagina.click('button[type="submit"]');
    await pagina.waitForSelector('#resultado[data-estado="erro"]');
    const erroTexto = await pagina.textContent("#erro");
    ok(/limite do disjuntor/.test(erroTexto), `${nome}: estado erro nomeia o campo e a correcao`);
    await pagina.fill("#f-limite", "63");
    await pagina.click('button[type="submit"]');
    await pagina.waitForSelector('#resultado[data-estado="sucesso"]');
    // Vazio de novo ao limpar, sem historico escondido.
    await pagina.click("#limpar");
    const limpo = await pagina.evaluate(() => document.getElementById("resultado").dataset.estado);
    ok(limpo === "vazio", `${nome}: limpar volta ao estado vazio`);
    const overflow = await pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(overflow <= 0, `${nome}: zero overflow horizontal (${overflow}px)`);
    await pagina.addScriptTag({ path: caminhoAxe });
    const axe = await pagina.evaluate(async () => {
      const r = await window.axe.run(document, { resultTypes: ["violations"] });
      return r.violations.filter((v) => ["critical", "serious"].includes(v.impact)).map((v) => `${v.id} (${v.impact})`);
    });
    ok(axe.length === 0, `${nome}: axe sem violacao critica ou seria${axe.length ? " " + axe.join(", ") : ""}`);
    ok(mensagens.length === 0, `${nome}: console silencioso, zero mensagens${mensagens.length ? " " + mensagens.join(" | ") : ""}`);
    await contexto.close();
  }
} finally { await navegador.close(); servidor.close(); }
if (falhas) { console.error(`gate visual: ${falhas} falha(s)`); process.exit(1); }
console.log("gate visual verde: screenshot desktop tablet mobile, baselines, axe, console zero, estados carregando vazio erro sucesso");
