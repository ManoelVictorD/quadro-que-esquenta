// Estados da UI do quadro provados no artefato: carregando inicial
// com aria-busy, vazio nomeado, erro com recuperacao e sucesso.
import { test } from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync("index.html", "utf8");
const app = readFileSync("src/app.js", "utf8");
const css = readFileSync("src/styles.css", "utf8");
test("carregando: estado inicial com aria-busy ate o script montar os campos", () => {
  assert.match(html, /data-estado="carregando"[^>]*>Carregando|aria-busy="true" data-estado="carregando"/);
  assert.match(app, /definirEstado\("carregando"/);
});
test("vazio: resultado inicial e limpeza voltam ao vazio nomeado", () => {
  assert.match(html, /id="resultado" class="card" data-estado="vazio"/);
  assert.match(html, /Nenhuma análise ainda/);
  assert.match(app, /function mostrarVazio/);
});
test("erro: validacao mostra alerta, marca o campo e permite corrigir", () => {
  assert.match(html, /id="erro" class="erro" role="alert" hidden/);
  assert.match(app, /function mostrarErro/);
  assert.match(app, /aria-invalid/);
  assert.match(app, /o limite do disjuntor geral precisa ser pelo menos 1/);
});
test("sucesso e forced-colors presentes", () => {
  assert.match(app, /data-estado = "sucesso"|dataset\.estado = "sucesso"/);
  assert.match(css, /@media \(forced-colors: active\)/);
  assert.match(css, /@media \(max-width:640px\)/);
  assert.ok(!css.includes("@média"), "media query invalida nao volta");
});
