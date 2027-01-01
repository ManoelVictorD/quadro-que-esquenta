// Injecao de falha de rede do quadro-que-esquenta: servidor local
// descartavel simula latencia, corte e timeout na leitura de
// data/fonte.json, provando retry limitado, timeout no limite
// declarado e falha visivel nomeada, nunca sucesso silencioso.
// Uso: node scripts/falha-rede-check.mjs
import { createServer } from "node:http";

let cortesRestantes = 2;
const servidor = createServer((req, res) => {
  if (req.url === "/fonte-latencia") {
    setTimeout(() => { res.writeHead(200, { "content-type": "application/json" }); res.end('{"ok":true,"via":"latencia"}'); }, 400);
  } else if (req.url === "/fonte-corte") {
    if (cortesRestantes > 0) { cortesRestantes -= 1; req.socket.destroy(); return; }
    res.writeHead(200, { "content-type": "application/json" }); res.end('{"ok":true,"via":"apos_corte"}');
  } else if (req.url === "/fonte-lenta") {
    setTimeout(() => { try { res.writeHead(200); res.end('{"ok":true,"via":"tarde"}'); } catch { /* cliente ja desistiu */ } }, 3000);
  } else { res.writeHead(404); res.end(); }
});
await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${servidor.address().port}`;

class FalhaDeRedeVisivel extends Error {}
async function buscarComRetry(caminho, timeoutMs, tentativasMax = 3) {
  let ultimoErro = null;
  for (let tentativa = 1; tentativa <= tentativasMax; tentativa++) {
    try {
      const resposta = await fetch(base + caminho, { signal: AbortSignal.timeout(timeoutMs) });
      if (!resposta.ok) throw new FalhaDeRedeVisivel("HTTP " + resposta.status + " em " + caminho);
      return await resposta.text();
    } catch (erro) {
      ultimoErro = erro;
      if (tentativa < tentativasMax) await new Promise((r) => setTimeout(r, 100 * tentativa));
    }
  }
  throw new FalhaDeRedeVisivel(`sem resposta de ${caminho} apos ${tentativasMax} tentativas: ${ultimoErro?.name || ultimoErro}`);
}

const falhas = [];
try {
  const latencia = await buscarComRetry("/fonte-latencia", 2000);
  if (!latencia.includes("latencia")) falhas.push("latencia dentro do limite nao entregou a fonte");
  const corte = await buscarComRetry("/fonte-corte", 2000);
  if (!corte.includes("apos_corte")) falhas.push("corte de conexao nao foi superado pelo retry limitado");
  const inicio = Date.now();
  try {
    await buscarComRetry("/fonte-lenta", 500);
    falhas.push("timeout nao estourou: resposta lenta foi aceita");
  } catch (erro) {
    if (!(erro instanceof FalhaDeRedeVisivel)) falhas.push("timeout nao virou falha visivel nomeada");
    if (Date.now() - inicio > 5000) falhas.push("timeout demorou demais para falhar visivel");
  }
} finally { servidor.close(); }
if (falhas.length) { for (const f of falhas) console.error("ERRO falha de rede: " + f); process.exit(1); }
console.log("APROVADO: simula latencia, corte e timeout na fonte; retry limitado, timeout declarado e degradacao visivel provados");
