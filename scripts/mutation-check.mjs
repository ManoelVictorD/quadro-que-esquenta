// Mutacao dirigida do nucleo do quadro: cada mutant precisa ser
// morto pela suite. thresholds.break e 100: um mutant sobrevivente
// reprova. O arquivo original e sempre restaurado, mesmo em falha.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const thresholds = { break: 100 };
const caminho = new URL("../src/core.js", import.meta.url);
const original = readFileSync(caminho, "utf8");
const mutantes = [
  ["risco por corrente de 100 para 120 por cento", "if(uso>=1||temp>=70)", "if(uso>=1.2||temp>=70)"],
  ["risco por temperatura de 70 para 90 graus", "if(uso>=1||temp>=70)", "if(uso>=1||temp>=90)"],
  ["atencao de 80 para 95 por cento", "if(uso>=0.8||temp>=55)", "if(uso>=0.95||temp>=55)"],
  ["atencao por temperatura de 55 para 68 graus", "if(uso>=0.8||temp>=55)", "if(uso>=0.8||temp>=68)"],
  ["alivio calculado ate 50 em vez de 80 por cento", "corrente-limite*0.8", "corrente-limite*0.5"],
  ["uso percentual sem arredondar a fronteira", "const uso=Math.round(corrente/limite*100)", "const uso=Math.floor(corrente/limite*100)"],
];
let mortos = 0;
try {
  for (const [nome, de, para] of mutantes) {
    if (!original.includes(de)) { console.error(`mutant nao aplicavel, trecho sumiu: ${nome}`); process.exitCode = 1; continue; }
    writeFileSync(caminho, original.replace(de, para));
    try {
      execFileSync(process.execPath, ["--test", "tests/core.test.mjs", "tests/antecipatorios.test.mjs"], { stdio: "pipe" });
      console.error(`MUTANT SOBREVIVEU: ${nome}`); process.exitCode = 1;
    } catch { mortos += 1; console.log(`mutant morto: ${nome}`); }
    finally { writeFileSync(caminho, original); }
  }
} finally { writeFileSync(caminho, original); }
const score = Math.round((mortos / mutantes.length) * 100);
console.log(`mutacao: ${mortos}/${mutantes.length} mortos, score ${score}, break ${thresholds.break}`);
if (score < thresholds.break) process.exit(1);
