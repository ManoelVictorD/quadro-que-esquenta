import { test } from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validarFonte } from "../scripts/contrato-dados.mjs";
const fonte = JSON.parse(readFileSync("data/fonte.json", "utf8"));
test("contrato de dados aprova a fonte versionada", () => {
  assert.deepEqual(validarFonte(fonte, "quadro-que-esquenta"), []);
});
test("contrato de dados reprova adulteracao campo a campo", () => {
  assert.ok(validarFonte({ ...fonte, projeto: "outro" }, "quadro-que-esquenta").length >= 1);
  assert.ok(validarFonte({ ...fonte, atualizado_em: "2026-02-30" }, "quadro-que-esquenta").length >= 1);
  assert.ok(validarFonte({ ...fonte, valido_ate: fonte.atualizado_em }, "quadro-que-esquenta").length >= 1);
  assert.ok(validarFonte({ ...fonte, linha_panel: 0 }, "quadro-que-esquenta").length >= 1);
  const semDor = { ...fonte }; delete semDor.dor;
  assert.ok(validarFonte(semDor, "quadro-que-esquenta").length >= 1);
});
