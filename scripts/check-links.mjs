// Integridade de links da vitrine do quadro-que-esquenta: destino
// interno, ancora e imagem inexistentes reprovam; URL externa morta
// (404 ou 410 apos novas tentativas) reprova; externo fora do ar vira
// aviso explicito. URL de canario nunca e acessada, so reconhecida.
// Uso: node scripts/check-links.mjs [--offline] [--self-test]
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, normalize } from "node:path";
import https from "node:https";
import http from "node:http";

const IGNORAR = new Set([".git", "node_modules", "dist", "tools-visual", "tests"]);
function listar(dir, base = dir) {
  const saida = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORAR.has(e.name)) continue;
    const caminho = join(dir, e.name);
    if (e.isDirectory()) saida.push(...listar(caminho, base));
    else if (/\.(md|html)$/.test(e.name)) saida.push(caminho);
  }
  return saida;
}
function slug(titulo) {
  return titulo.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-");
}
function ancorasDe(caminho, cache) {
  if (cache.has(caminho)) return cache.get(caminho);
  const texto = existsSync(caminho) ? readFileSync(caminho, "utf8") : "";
  const conjunto = new Set();
  for (const m of texto.matchAll(/^#{1,6}\s+(.+)$/gm)) conjunto.add(slug(m[1]));
  for (const m of texto.matchAll(/\b(?:id|name)="([^"]+)"/g)) conjunto.add(m[1]);
  cache.set(caminho, conjunto);
  return conjunto;
}
function extrair(texto) {
  const semCodigo = texto.replace(/```[\s\S]*?```/g, " ").replace(/`[^`\n]*`/g, " ");
  const links = [];
  for (const m of semCodigo.matchAll(/!?\[[^\]]*\]\(\s*(<[^>]+>|[^\s)]+)/g)) links.push(m[1].replace(/^<|>$/g, ""));
  for (const m of semCodigo.matchAll(/\b(?:href|src)="([^"]+)"/g)) links.push(m[1]);
  for (const m of semCodigo.matchAll(/https?:\/\/[^\s)\]<>"]+/g)) links.push(m[0].replace(/[.,;]$/, ""));
  return [...new Set(links)];
}
export function conferirInternos(raiz) {
  const erros = []; const externos = new Set(); const cache = new Map(); let internos = 0;
  for (const arquivo of listar(raiz)) {
    const texto = readFileSync(arquivo, "utf8");
    for (const link of extrair(texto)) {
      if (/canarytokens\./i.test(link)) continue;
      if (/^(mailto:|tel:|data:|javascript:)/i.test(link)) continue;
      if (/^https?:\/\//i.test(link)) { externos.add(link); continue; }
      const [caminhoBruto, ancora] = link.split("#");
      const destino = caminhoBruto ? normalize(join(dirname(arquivo), decodeURIComponent(caminhoBruto))) : arquivo;
      internos += 1;
      if (!existsSync(destino)) { erros.push(`${arquivo}: destino interno inexistente ${link}`); continue; }
      if (ancora && /\.(md|html)$/.test(destino) && !ancorasDe(destino, cache).has(decodeURIComponent(ancora))) {
        erros.push(`${arquivo}: ancora inexistente ${link}`);
      }
    }
  }
  return { erros, externos: [...externos], internos };
}
function pedir(url, tentativas = 3) {
  return new Promise((resolve) => {
    const tentar = (restam) => {
      const lib = url.startsWith("https:") ? https : http;
      const req = lib.get(url, { headers: { "user-agent": "quadro-que-esquenta-check-links" }, timeout: 15000 }, (res) => {
        res.resume();
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
          resolve(pedir(new URL(res.headers.location, url).href, tentativas)); return;
        }
        resolve({ status: res.statusCode });
      });
      req.on("timeout", () => req.destroy(new Error("timeout")));
      req.on("error", (erro) => {
        if (restam > 1) setTimeout(() => tentar(restam - 1), 400);
        else resolve({ status: null, erro: String(erro.message || erro) });
      });
    };
    tentar(tentativas);
  });
}
async function principal() {
  if (process.argv.includes("--self-test")) {
    const raiz = mkdtempSync(join(tmpdir(), "quadro-links-"));
    mkdirSync(join(raiz, "docs"));
    writeFileSync(join(raiz, "README.md"), "# Quadro\n[ok](docs/guia.md#ligacao) [quebrado](docs/sumiu.md) [ancora](docs/guia.md#nada) ![img](falta.png)\n");
    writeFileSync(join(raiz, "docs/guia.md"), "# Guia\n## Ligacao\nTexto.\n");
    const { erros } = conferirInternos(raiz);
    if (erros.length !== 3) { console.error("FALHA self-test links: esperava 3 erros, veio " + erros.length + " " + erros.join(" | ")); process.exit(1); }
    console.log("self-test links OK: destino, ancora e imagem quebrados reprovam, link integro passa");
    return;
  }
  const offline = process.argv.includes("--offline");
  const { erros, externos, internos } = conferirInternos(".");
  for (const e of erros) console.error("FALHA link: " + e);
  let avisos = 0;
  if (!offline) {
    for (const url of externos) {
      const r = await pedir(url);
      if (r.status === 404 || r.status === 410) { console.error(`FALHA link externo morto ${r.status}: ${url}`); erros.push(url); }
      else if (r.status === null || r.status >= 400) { console.log(`aviso link externo nao confirmado (${r.status ?? r.erro}): ${url}`); avisos += 1; }
      else console.log(`ok link externo ${r.status}: ${url}`);
    }
  }
  if (erros.length) process.exit(1);
  console.log(`links integros OK: ${internos} internos conferidos, ${externos.length} externos ${offline ? "listados sem rede" : "conferidos"}, ${avisos} aviso(s), canario reconhecido sem acesso`);
}
if (process.argv[1] && import.meta.url.endsWith("check-links.mjs")) await principal();
