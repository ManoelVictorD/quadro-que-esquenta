import {readdirSync,readFileSync} from "node:fs"; import {join} from "node:path";
let erros=0; const proibidos=["inner"+"HTML","eval(","document."+"write","—"];
function anda(d){ for(const n of readdirSync(d)){ if(["node_modules","dist",".git"].includes(n)) continue; const p=join(d,n);
 let t=null; try{ t=readFileSync(p,"utf8"); }catch(e){ if(e.code==="EISDIR"){ anda(p); continue; } throw e; }
 if(/\.(js|mjs|html|md|css|json)$/.test(n) && !p.includes("scripts/lint")){ for(const x of proibidos){ if(t.includes(x)){ console.error("proibido "+JSON.stringify(x)+" em "+p); erros++; } } } } }
anda("."); if(erros) process.exit(1); console.log("lint OK: sem innerHTML, sem eval, sem travessao");
