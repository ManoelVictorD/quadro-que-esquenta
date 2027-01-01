// Console silencioso do quadro: serve a pagina local, exercita a
// analise de risco e o erro de validacao, e reprova qualquer
// mensagem de console, pageerror ou requisicao falhada.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const requireVisual = createRequire(join(raiz, "tools-visual", "package.json"));
const { chromium } = requireVisual("playwright-core");
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json; charset=utf-8" };
const servidor = createServer((req, res) => {
  const caminho = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
  const relativo = normalize(caminho === "/" ? "index.html" : caminho.slice(1));
  if (relativo.startsWith("..")) { res.writeHead(403).end(); return; }
  try { const corpo = readFileSync(join(raiz, relativo)); res.writeHead(200, { "content-type": TIPOS[extname(relativo)] || "application/octet-stream" }); res.end(corpo); }
  catch { res.writeHead(404).end("nao encontrado"); }
});
await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
function acharNavegador() {
  const candidatos = [process.env.CHROMIUM_EXECUTABLE, process.env.CHROMIUM_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);
  const achado = candidatos.find((c) => existsSync(c));
  if (!achado) throw new Error("Chrome/Chromium nao encontrado: defina CHROMIUM_EXECUTABLE");
  return achado;
}
const navegador = await chromium.launch({ executablePath: acharNavegador(), args: ["--no-sandbox"] });
const mensagens = [];
try {
  const page = await navegador.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("console", (msg) => mensagens.push(`${msg.type()}: ${msg.text()}`));
  page.on("pageerror", (erro) => mensagens.push(`pageerror: ${erro.message}`));
  page.on("requestfailed", (req) => mensagens.push(`requestfailed: ${req.url()}`));
  await page.goto(`http://127.0.0.1:${servidor.address().port}/`, { waitUntil: "networkidle" });
  await page.fill("#f-corrente", "63"); await page.fill("#f-temperatura", "72");
  await page.click('button[type="submit"]');
  await page.waitForSelector('#resultado[data-estado="sucesso"]');
  await page.fill("#f-limite", "0");
  await page.click('button[type="submit"]');
  await page.waitForSelector('#resultado[data-estado="erro"]');
} finally { await navegador.close(); servidor.close(); }
if (mensagens.length) { console.error("Console nao silencioso:\n" + mensagens.join("\n")); process.exit(1); }
console.log("console-check: zero mensagens de console, pageerror e requisicao falhada no quadro");
