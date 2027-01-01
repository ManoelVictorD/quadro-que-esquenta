# Especialistas por disciplina: quadro-que-esquenta

Camada adicional aos auditores AUD-01 a AUD-09, revisão de 31/12/2026
sobre a árvore local. Departamento sem superfície é N/A justificado
por superfície inexistente, nunca por improbabilidade. Cadeia
referência, decisão e evidência do arsenal em
`docs/ARSENAL-APLICADO.md`.

| ID | Departamento | Veredito | Evidência no quadro |
|---|---|---|---|
| ESP-01 | Produto e requisitos | PASSA | dor do alerta de calor de 27 a 29/12/2026 em `data/fonte.json`, decisão de avisar a 80 por cento antes de o disjuntor cair, com alívio calculado |
| ESP-02 | Arquitetura | PASSA | núcleo puro em `src/core.js`, tela em `src/app.js`, firmware ESP32 sem biblioteca externa e sem servidor |
| ESP-03 | UX e design system | PASSA | tokens de painel elétrico em `src/styles.css`, estados carregando, vazio, erro e sucesso, gate visual nos 3 tamanhos |
| ESP-04 | Front-end | PASSA | texto apenas na renderização, CSP fechada, console zero provado, foco visível e forced-colors |
| ESP-05 | Back-end e API | N/A | sem servidor nem API pública, superfície inexistente; a decisão roda no navegador e no ESP32 |
| ESP-06 | Dados e BI | PASSA | `data/fonte.json` com frescor, validade e contrato de dados executável em `scripts/contrato-dados.mjs` |
| ESP-07 | Mobile | PASSA | responsivo provado em 390x844, manifest presente, alvos de toque de 48px; app de loja N/A por superfície inexistente |
| ESP-08 | Desktop | N/A | sem aplicativo desktop empacotado, superfície inexistente |
| ESP-09 | IoT e embarcado | PASSA | ESP32 com ACS712 no GPIO34, NTC no GPIO35, LEDs nos GPIO25 e GPIO26, watchdog de 10s alimentado no loop, limiares iguais aos do simulador, ligação em `docs/ligacao.md`; bancada HIL física nomeada como não executada sem hardware |
| ESP-10 | Cloud, DevOps e SRE | PASSA | Pages, uptime horário com issue de alerta, runbook do quadro, custo zero e rollback por reversão |
| ESP-11 | Segurança ofensiva | PASSA | fuzz de 3000 entradas hostis, mutação dos limiares, teste diferencial e entrada inválida com erro nomeado |
| ESP-12 | Segurança defensiva | PASSA | Gitleaks, TruffleHog com validade, CodeQL c-cpp e javascript-typescript, ZAP com fail_action, Socket, SBOM e canário A49 |
| ESP-13 | Privacidade e LGPD | PASSA | nenhum dado sai do aparelho, histórico só local e apagável, firmware sem rede e sem coleta |
| ESP-14 | QA todas as camadas | PASSA | matriz em `docs/MATRIZ-TESTES.md` com unidade, cobertura, mutação, axe, visual, console e firmware |
| ESP-15 | Performance | PASSA | orçamento gzip medido em `scripts/perf-budget.mjs`, página estática sem dependência de runtime |
| ESP-16 | Acessibilidade | PASSA | axe 0 critical e serious, skip link, aria-live no estado, aria-invalid no erro, forced-colors e movimento reduzido |
| ESP-17 | Código limpo | PASSA | lint e typecheck executáveis, arquivos de UI abaixo de 800 linhas, sem resíduo de modelo |
| ESP-18 | Documentação e DX | PASSA | README com uso e gates, ligação do firmware, metodologia, runbook e matriz de testes |
| ESP-19 | Release e supply chain | PASSA | Actions por SHA com `actions.lock`, Dependabot npm e github-actions com cooldown, SBOM CycloneDX e Socket |
| ESP-20 | Observabilidade e incidente | PASSA | uptime horário, serial do firmware com corrente, uso e temperatura, motivo do reinício registrado e runbook |
| ESP-21 | Dados, ML e IA | N/A | sem modelo de ML ou IA própria, superfície inexistente; limiares determinísticos e auditáveis |

Canário A49 presente em README.md e THREAT-MODEL.md, conferido por
leitura de arquivo; a URL nunca é acessada.
