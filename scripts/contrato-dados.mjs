// Contrato de dados de data/fonte.json (data contract executavel):
// esquema fechado, tipos, datas reais e coerentes, projeto igual ao
// pacote e recorte honesto. O auto-teste interno prova que o validador
// reprova fonte adulterada, nao so aprova a fonte boa.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const CAMPOS = {
  projeto: "string", tipo: "string", dor: "string", atualizado_em: "string",
  valido_ate: "string", recorte: "string", linha_panel: "number",
};
function dataValida(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) return false;
  const d = new Date(s + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
export function validarFonte(fonte, nomePacote) {
  const erros = [];
  if (!fonte || typeof fonte !== "object" || Array.isArray(fonte)) return ["fonte nao e objeto"];
  for (const [campo, tipo] of Object.entries(CAMPOS)) {
    if (!(campo in fonte)) erros.push(`campo ausente: ${campo}`);
    else if (typeof fonte[campo] !== tipo) erros.push(`campo ${campo} deveria ser ${tipo}`);
    else if (tipo === "string" && !fonte[campo].trim()) erros.push(`campo ${campo} vazio`);
  }
  for (const campo of Object.keys(fonte)) if (!(campo in CAMPOS)) erros.push(`campo fora do contrato: ${campo}`);
  if (nomePacote && fonte.projeto !== nomePacote) erros.push(`projeto ${fonte.projeto} difere do pacote ${nomePacote}`);
  if (!dataValida(fonte.atualizado_em)) erros.push("atualizado_em nao e data real AAAA-MM-DD");
  if (!dataValida(fonte.valido_ate)) erros.push("valido_ate nao e data real AAAA-MM-DD");
  if (dataValida(fonte.atualizado_em) && dataValida(fonte.valido_ate) && fonte.valido_ate <= fonte.atualizado_em) {
    erros.push("valido_ate precisa ser posterior a atualizado_em");
  }
  if (!Number.isInteger(fonte.linha_panel) || fonte.linha_panel <= 0) erros.push("linha_panel precisa ser inteiro positivo");
  if (typeof fonte.dor === "string" && fonte.dor.length < 80) erros.push("dor curta demais para sustentar o recorte");
  if (typeof fonte.recorte === "string" && !/null|nao publicado|não publicado/i.test(fonte.recorte)) {
    erros.push("recorte precisa declarar o tratamento do nao publicado");
  }
  return erros;
}
function principal() {
  const fonte = JSON.parse(readFileSync("data/fonte.json", "utf8"));
  const pacote = JSON.parse(readFileSync("package.json", "utf8"));
  const erros = validarFonte(fonte, pacote.name);
  const adulterada = { ...fonte, valido_ate: "2020-01-01", linha_panel: "3981", extra: true };
  const errosAdulterada = validarFonte(adulterada, pacote.name);
  if (errosAdulterada.length < 3) erros.push("auto-teste falhou: fonte adulterada nao foi reprovada por inteiro");
  if (erros.length) { for (const e of erros) console.error("FALHA contrato de dados: " + e); process.exit(1); }
  console.log(`contrato de dados OK: data/fonte.json com ${Object.keys(CAMPOS).length} campos, validade ${fonte.atualizado_em} a ${fonte.valido_ate}, auto-teste reprova fonte adulterada (${errosAdulterada.length} erros)`);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) principal();
