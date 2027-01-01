import { CONFIG, analisar } from "./core.js";
const $ = (s) => document.querySelector(s);
const form = $("#form"), resultado = $("#resultado"), estado = $("#estado"), erro = $("#erro");
function campo(c) {
  const wrap = document.createElement("div"); const lab = document.createElement("label");
  lab.htmlFor = "f-" + c.id; lab.textContent = c.rótulo; wrap.append(lab);
  const el = document.createElement("input"); el.type = c.tipo; el.id = "f-" + c.id; el.name = c.id;
  el.min = c.id === "limite" ? "1" : c.id === "temperatura" ? "-10" : "0";
  if (c.id === "temperatura") el.max = "150";
  el.step = "any"; el.inputMode = "decimal";
  if (c.padrão !== undefined) el.value = c.padrão;
  wrap.append(el); return wrap;
}
// Campos ja vem no HTML estatico (sem salto de layout na abertura);
// o script so monta se o formulario chegar vazio.
if (!form.children.length) {
  for (const c of CONFIG.campos) form.append(campo(c));
  const btn = document.createElement("button"); btn.type = "submit"; btn.textContent = "Analisar agora"; form.append(btn);
}
let último = null;
function definirEstado(nome, texto, ocupado = false) {
  estado.dataset.estado = nome; estado.setAttribute("aria-busy", String(ocupado)); estado.textContent = texto;
}
function mostrarVazio() {
  último = null; resultado.dataset.estado = "vazio"; resultado.className = "card";
  resultado.replaceChildren();
  const h = document.createElement("h2"); h.id = "titulo-resultado"; h.textContent = "Resultado";
  const p = document.createElement("p"); p.id = "vazio";
  p.textContent = "Nenhuma análise ainda. Informe corrente, limite do disjuntor, temperatura e aparelhos de ar ligados para ver o nível do quadro e o alívio necessário.";
  resultado.append(h, p);
}
function mostrarErro(mensagem, campoId) {
  resultado.dataset.estado = "erro"; erro.hidden = false; erro.textContent = mensagem;
  definirEstado("erro", "Erro nos dados do quadro. Corrija o campo indicado e analise de novo.");
  const el = document.getElementById("f-" + campoId); if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); }
}
function mostrar(r) {
  último = r; erro.hidden = true; resultado.dataset.estado = "sucesso";
  resultado.className = "card nível-" + r.nível; resultado.replaceChildren();
  const h = document.createElement("h2"); h.id = "titulo-resultado"; h.textContent = r.título;
  const p = document.createElement("p"); p.textContent = r.resumo; resultado.append(h, p);
  const tab = document.createElement("table");
  for (const i of r.itens) { const tr = document.createElement("tr"); const th = document.createElement("th"); th.textContent = i.rótulo; const td = document.createElement("td"); td.textContent = i.valor; tr.append(th, td); tab.append(tr); }
  resultado.append(tab);
  const ul = document.createElement("ul");
  for (const a of r.ações) { const li = document.createElement("li"); li.textContent = a; ul.append(li); }
  resultado.append(ul);
  if (r.série && r.série.length) {
    const cap = document.createElement("p"); cap.textContent = r.serieRotulo || "Série"; resultado.append(cap);
    const max = Math.max(...r.série.map((x) => Math.abs(x)), 1);
    const div = document.createElement("div"); div.className = "barras"; div.setAttribute("role", "img");
    div.setAttribute("aria-label", (r.serieRotulo || "Série") + ": " + r.série.join(", "));
    for (const v of r.série) { const b = document.createElement("div"); b.className = "barra"; b.style.height = Math.max(4, Math.abs(v) / max * 120) + "px"; const s = document.createElement("span"); s.textContent = String(Math.round(v * 10) / 10); b.append(s); div.append(b); }
    resultado.append(div);
  }
  definirEstado("sucesso", "Análise concluída: " + r.título);
}
function validar(v) {
  if (!Number.isFinite(v.corrente) || v.corrente < 0) return ["corrente", "Erro: a corrente atual precisa ser zero ou maior, em ampères."];
  if (!Number.isFinite(v.limite) || v.limite < 1) return ["limite", "Erro: o limite do disjuntor geral precisa ser pelo menos 1 ampère."];
  if (!Number.isFinite(v.temperatura) || v.temperatura < -10 || v.temperatura > 150) return ["temperatura", "Erro: a temperatura do quadro precisa ficar entre -10 e 150 graus para esta simulação."];
  if (!Number.isFinite(v.ar) || v.ar < 0) return ["ar", "Erro: o número de aparelhos de ar ligados não pode ser negativo."];
  return null;
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  for (const c of CONFIG.campos) document.getElementById("f-" + c.id).removeAttribute("aria-invalid");
  erro.hidden = true;
  definirEstado("carregando", "Carregando a análise do quadro. Conferindo corrente, limite e temperatura.", true);
  resultado.dataset.estado = "carregando"; resultado.setAttribute("aria-busy", "true");
  requestAnimationFrame(() => {
    resultado.removeAttribute("aria-busy");
    const v = {}; for (const c of CONFIG.campos) v[c.id] = Number(document.getElementById("f-" + c.id).value);
    const problema = validar(v);
    if (problema) { mostrarErro(problema[1], problema[0]); return; }
    try {
      mostrar(analisar(v));
      const hist = JSON.parse(localStorage.getItem("histórico") || "[]");
      hist.unshift({ quando: new Date().toISOString(), título: último.título });
      localStorage.setItem("histórico", JSON.stringify(hist.slice(0, 20)));
    } catch { mostrarErro("Erro ao analisar. Confira os campos e tente de novo.", "corrente"); }
  });
});
$("#exportar").addEventListener("click", () => {
  if (!último) { mostrarErro("Erro: analise o quadro antes de exportar o resultado.", "corrente"); return; }
  const blob = new Blob([JSON.stringify(último, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "resultado.json"; a.click(); URL.revokeObjectURL(a.href);
});
$("#limpar").addEventListener("click", () => {
  localStorage.removeItem("histórico"); erro.hidden = true; mostrarVazio();
  definirEstado("vazio", "Resultado e histórico local apagados. Nenhuma análise ainda.");
});
definirEstado("vazio", "Preencha e analise. Tudo roda no seu aparelho, sem enviar dado para servidor.");
