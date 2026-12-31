import {test} from "node:test"; import assert from "node:assert/strict";

import {analisar,nivelQuadro} from "../src/core.js";
test("risco por corrente",()=>assert.equal(nivelQuadro(63,63,30),"risco"));
test("risco por temperatura",()=>assert.equal(nivelQuadro(10,63,70),"risco"));
test("atenção a 80 por cento",()=>assert.equal(nivelQuadro(51,63,30),"atenção"));
test("ok folgado",()=>assert.equal(nivelQuadro(20,63,35),"ok"));
test("alivio calculado",()=>assert.match(analisar({corrente:63,limite:63,temperatura:40,ar:2}).itens[4].valor,/12\.6/));
test("extremo não quebra",()=>assert.ok(analisar({corrente:-1,limite:0,temperatura:999}).título));
