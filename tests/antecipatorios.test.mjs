// Testes antecipatorios na superficie real do quadro: metamorfico,
// diferencial contra referencia independente e contra os limiares do
// firmware, combinatorial pairwise e proveniencia da fonte.
import { test } from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analisar, nivelQuadro } from "../src/core.js";
const ordem = { ok: 0, "atenção": 1, risco: 2 };
test("metamorfico: dobrar corrente e limite mantem o nivel", () => {
  for (const [c, l, t] of [[20, 63, 35], [54, 63, 40], [63, 63, 40], [10, 40, 58]]) {
    assert.equal(nivelQuadro(c * 2, l * 2, t), nivelQuadro(c, l, t));
  }
});
test("metamorfico: mais corrente ou mais calor nunca melhora o nivel", () => {
  for (let c = 0; c <= 80; c += 4) assert.ok(ordem[nivelQuadro(c + 4, 63, 40)] >= ordem[nivelQuadro(c, 63, 40)]);
  for (let t = 20; t <= 90; t += 5) assert.ok(ordem[nivelQuadro(20, 63, t + 5)] >= ordem[nivelQuadro(20, 63, t)]);
});
test("diferencial: referencia independente concorda na grade inteira", () => {
  const referencia = (c, l, t) => (c / l >= 1 || t >= 70) ? "risco" : (c / l >= 0.8 || t >= 55) ? "atenção" : "ok";
  for (const l of [25, 40, 63, 100]) for (let c = 0; c <= l * 1.3; c += l / 20) {
    for (const t of [25, 54, 55, 69, 70, 85]) assert.equal(nivelQuadro(c, l, t), referencia(c, l, t), `${c}/${l} ${t}C`);
  }
});
test("diferencial: limiares do firmware sao os do simulador", () => {
  const fw = readFileSync("firmware/src/main.cpp", "utf8");
  assert.match(fw, /uso >= 1\.0f \|\| t >= 70\.0f/);
  assert.match(fw, /uso >= 0\.8f \|\| t >= 55\.0f/);
  assert.match(fw, /esp_task_wdt_reset\(\)/);
});
test("combinatorial pairwise: corrente, temperatura e ar combinados", () => {
  const correntes = [0, 50.4, 63, 90], temperaturas = [25, 55, 70], ares = [0, 3];
  let casos = 0;
  for (const corrente of correntes) for (const temperatura of temperaturas) for (const ar of ares) {
    const r = analisar({ corrente, limite: 63, temperatura, ar }); casos += 1;
    assert.ok(["ok", "atenção", "risco"].includes(r.nível));
    assert.equal(r.itens.length, 5);
    if (corrente >= 63 || temperatura >= 70) assert.equal(r.nível, "risco");
  }
  assert.equal(casos, 24);
});
test("proveniencia: fonte datada, com recorte e sem numero inventado", () => {
  const fonte = JSON.parse(readFileSync("data/fonte.json", "utf8"));
  assert.equal(fonte.projeto, "quadro-que-esquenta");
  assert.match(fonte.recorte, /null|nao publicado/i);
  assert.ok(fonte.valido_ate > fonte.atualizado_em);
});
test("rollback de leitura: limpar a entrada volta ao nivel folgado", () => {
  assert.equal(analisar({ corrente: 90, limite: 63, temperatura: 80, ar: 4 }).nível, "risco");
  assert.equal(analisar({ corrente: 20, limite: 63, temperatura: 35, ar: 0 }).nível, "ok");
});
