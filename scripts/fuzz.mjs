import {analisar} from "../src/core.js";
let seed=42; const rnd=()=>{seed=(seed*1103515245+12345)%2147483648; return seed/2147483648;};
const lixo=["",null,undefined,0,-1,1e9,"x".repeat(500),"; rm -rf /","../../etc","2027-13-40",NaN];
for(let i=0;i<3000;i++){ const v={}; for(const k of ["cena","opção","placar","uf","final","valor","alíquota","fechamento","recebimento","clausula","feitos","clientes","prontos","nome","pasta","corrente","limite","temperatura","ar","host","porta","token","comandos","região","distribuidora","periodo","mês","cenario"]) v[k]=lixo[Math.floor(rnd()*lixo.length)];
 const r=analisar(v); if(!r||!r.título||!Array.isArray(r.itens)) { console.error("contrato quebrado",v); process.exit(1);} }
console.log("fuzz OK: 3000 entradas sem quebrar o contrato");
