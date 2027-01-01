# Auditoria especializada do quadro-que-esquenta

Revisão de 31/12/2026 sobre a árvore local corrigida, antes do push.
Cada auditor abaixo tem veredito e evidência conferível no repo.
Auditor que reprova corrige na mesma passada e re-verifica.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design e personalidade | PASSA | identidade própria de painel elétrico, fundo #1c1410, laranja #ff7a1a e amarelo #ffd23f em `src/styles.css`, tokens conferidos por `npm run design-lint`, sem paleta da consultoria e sem gêmeo de outro projeto |
| AUD-02 Layout visual | PASSA | screenshot desktop 1440x900, tablet 768x1024 e mobile 390x844 em `tests/visual-baselines/`, rubrica de overflow zero no gate `tests/visual-regression.mjs` |
| AUD-03 UX e navegação | PASSA | tarefa principal exercitada nos 3 viewports pelo gate visual, estados carregando, vazio, erro e sucesso, skip link, foco visível e botões de 48px |
| AUD-04 Acessibilidade e performance | PASSA | axe-core 0 critical e 0 serious nos 3 viewports, contraste dos tokens laranja sobre fundo escuro, budget gzip em `scripts/perf-budget.mjs`, forced-colors em `src/styles.css` |
| AUD-05 Front-end e código | PASSA | front sem HTML montado com dado externo, console zero com pageerror escutado em `scripts/console-check.mjs`, lint e typecheck reais, UI abaixo de 800 linhas |
| AUD-06 Back-end, firmware e segurança | PASSA | firmware ESP32 em `firmware/src/main.cpp` com watchdog `esp_task_wdt` de 10s alimentado no loop, CodeQL c-cpp e javascript-typescript, dados de `data/fonte.json` sob contrato executável, sem servidor e sem segredo |
| AUD-07 Full-stack e contratos | PASSA | contrato ponta a ponta entre simulador e firmware: limiares 80 e 100 por cento e 55 e 70 graus iguais em `src/core.js` e `firmware/src/main.cpp`, provado pelo teste diferencial em `tests/antecipatorios.test.mjs` |
| AUD-08 Arsenal aplicado | PASSA | cadeia referência, decisão e evidência em `docs/ARSENAL-APLICADO.md`, com home-assistant, nanopb e prometheus aplicados ao quadro |
| AUD-09 Cético independente | PASSA | segunda verificação tentou refutar: mutant de limiar sobrevivente, fonte adulterada, link quebrado, console com 404 de favicon e media query inválida foram reproduzidos e corrigidos, com regressão guardada na suíte |

Estados de UI provados no navegador: carregando com aria-busy sem o
script, vazio com próxima ação, erro de limite zero com recuperação
e sucesso de risco com alívio de 12,6 A.
