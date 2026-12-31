
import {CONFIG, analisar} from "./core.js";
const $=(s)=>document.querySelector(s);
const form=$("#form"), resultado=$("#resultado"), estado=$("#estado");
function campo(c){ const wrap=document.createElement("div"); const lab=document.createElement("label"); lab.htmlFor="f-"+c.id; lab.textContent=c.rótulo; wrap.append(lab);
 let el; if(c.tipo==="select"){ el=document.createElement("select"); for(const [v,t] of c.opções){ const o=document.createElement("option"); o.value=v; o.textContent=t; el.append(o);} }
 else { el=document.createElement("input"); el.type=c.tipo; if(c.padrão!==undefined) el.value=c.padrão; }
 el.id="f-"+c.id; el.name=c.id; wrap.append(el); return wrap; }
for(const c of CONFIG.campos) form.append(campo(c));
const btn=document.createElement("button"); btn.type="submit"; btn.textContent="Analisar agora"; form.append(btn);
let último=null;
function mostrar(r){ último=r; resultado.className="card nível-"+r.nível; resultado.replaceChildren();
 const h=document.createElement("h2"); h.textContent=r.título; const p=document.createElement("p"); p.textContent=r.resumo; resultado.append(h,p);
 const tab=document.createElement("table"); for(const i of r.itens){ const tr=document.createElement("tr"); const th=document.createElement("th"); th.textContent=i.rótulo; const td=document.createElement("td"); td.textContent=i.valor; tr.append(th,td); tab.append(tr);} resultado.append(tab);
 const ul=document.createElement("ul"); for(const a of r.ações){ const li=document.createElement("li"); li.textContent=a; ul.append(li);} resultado.append(ul);
 if(r.série && r.série.length){ const cap=document.createElement("p"); cap.textContent=r.serieRotulo||"Série"; resultado.append(cap);
  const max=Math.max(...r.série.map(x=>Math.abs(x)),1); const div=document.createElement("div"); div.className="barras"; div.setAttribute("role","img"); div.setAttribute("aria-label",(r.serieRotulo||"Série")+": "+r.série.join(", "));
  for(const v of r.série){ const b=document.createElement("div"); b.className="barra"; b.style.height=Math.max(4,Math.abs(v)/max*120)+"px"; const s=document.createElement("span"); s.textContent=String(Math.round(v*10)/10); b.append(s); div.append(b);} resultado.append(div); }
 estado.textContent="Análise concluida: "+r.título; }
form.addEventListener("submit",(e)=>{ e.preventDefault(); estado.textContent="Analisando..."; const v={}; for(const c of CONFIG.campos){ const el=document.getElementById("f-"+c.id); v[c.id]=c.tipo==="number"?Number(el.value):el.value; }
 try{ mostrar(analisar(v)); const hist=JSON.parse(localStorage.getItem("histórico")||"[]"); hist.unshift({quando:new Date().toISOString(),título:último.título}); localStorage.setItem("histórico",JSON.stringify(hist.slice(0,20))); }
 catch(err){ estado.textContent="Erro ao analisar. Confira os campos e tente de novo."; } });
$("#exportar").addEventListener("click",()=>{ if(!último){ estado.textContent="Análise primeiro para exportar."; return; }
 const blob=new Blob([JSON.stringify(último,null,2)],{type:"application/json"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="resultado.json"; a.click(); URL.revokeObjectURL(a.href); });
$("#limpar").addEventListener("click",()=>{ localStorage.removeItem("histórico"); estado.textContent="Histórico local apagado."; });
