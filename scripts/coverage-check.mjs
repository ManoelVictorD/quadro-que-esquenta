// Cobertura do nucleo do quadro com threshold executado (node:test).
// thresholds: linhas, branches e funcoes so sobem (ratchet).
import { spawnSync } from "node:child_process";
const thresholds = { linhas: 100, branches: 89, funcoes: 100 };
const resultado = spawnSync(process.execPath,
  ["--experimental-test-coverage", "--test-coverage-include=src/core.js",
   "--test", "tests/core.test.mjs", "tests/antecipatorios.test.mjs"],
  { encoding: "utf8" });
process.stdout.write(resultado.stdout ?? "");
process.stderr.write(resultado.stderr ?? "");
if (resultado.status !== 0) process.exit(resultado.status ?? 1);
const saida = `${resultado.stdout}\n${resultado.stderr}`;
const linhaCore = saida.split("\n").find((l) => l.includes("core.js"));
if (!linhaCore) { console.error("FALHA: cobertura de src/core.js nao encontrada"); process.exit(1); }
const colunas = linhaCore.split("|").map((c) => c.trim());
const [linhas, branches, funcoes] = colunas.slice(1, 4).map(Number);
console.log(`cobertura src/core.js: linhas ${linhas}% branches ${branches}% funcoes ${funcoes}%`);
if (linhas < thresholds.linhas || branches < thresholds.branches || funcoes < thresholds.funcoes) {
  console.error(`FALHA: cobertura abaixo do threshold ${JSON.stringify(thresholds)}`);
  process.exit(1);
}
console.log("cobertura acima do threshold (ratchet: so sobe)");
