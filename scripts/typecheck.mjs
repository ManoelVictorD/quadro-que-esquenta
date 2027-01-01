// Contrato de tipos do nucleo e da fonte do quadro, executavel sem
// dependencia: forma de analisar, CONFIG e data/fonte.json conferidas
// campo a campo. Tipo errado reprova com o campo nomeado.
import { readFileSync } from "node:fs";
import { CONFIG, analisar, nivelQuadro } from "../src/core.js";
let falhas = 0;
const ok = (cond, msg) => { console.log((cond ? "ok" : "FALHA") + " - " + msg); if (!cond) falhas++; };
for (const [nome, entrada] of [["risco", { corrente: 63, limite: 63, temperatura: 72, ar: 3 }],
  ["atencao", { corrente: 54, limite: 63, temperatura: 58, ar: 3 }],
  ["folgado", { corrente: 20, limite: 63, temperatura: 35, ar: 0 }],
  ["hostil", { corrente: "x", limite: null, temperatura: NaN, ar: -1 }]]) {
  const r = analisar(entrada);
  ok(typeof r.título === "string" && ["ok", "atenção", "risco"].includes(r.nível), nome + ": titulo e nivel tipados");
  ok(typeof r.resumo === "string" && Array.isArray(r.itens) && r.itens.every((i) => typeof i.rótulo === "string" && typeof i.valor === "string"), nome + ": itens rotulo e valor texto");
  ok(Array.isArray(r.ações) && r.ações.every((a) => typeof a === "string"), nome + ": acoes texto");
  ok(Array.isArray(r.série) && r.série.every((n) => typeof n === "number"), nome + ": serie numerica");
}
ok(["ok", "atenção", "risco"].includes(nivelQuadro(1, 63, 30)), "nivelQuadro devolve nivel conhecido");
ok(Array.isArray(CONFIG.campos) && CONFIG.campos.length === 4 && CONFIG.campos.every((c) => typeof c.id === "string" && typeof c.rótulo === "string" && c.tipo === "number" && typeof c.padrão === "number"), "CONFIG com 4 campos numericos tipados");
const fonte = JSON.parse(readFileSync("data/fonte.json", "utf8"));
ok(typeof fonte.projeto === "string" && typeof fonte.atualizado_em === "string" && typeof fonte.valido_ate === "string", "fonte com projeto e datas texto");
ok(Number.isInteger(fonte.linha_panel), "fonte com linha_panel inteira");
console.log(falhas ? `typecheck: ${falhas} falha(s)` : "typecheck: contrato do nucleo e da fonte verde");
process.exit(falhas ? 1 : 0);
