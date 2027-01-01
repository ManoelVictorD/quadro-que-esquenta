# Matriz de testes do quadro-que-esquenta (A65)

Camadas com evidência executável ou N/A por superfície inexistente.
Menção não conta: cada linha nomeia a ferramenta e o comando.

| Camada | Ferramenta e comando | Estado |
|---|---|---|
| Unidade do núcleo | node:test, `npm test`, fronteiras de 80 e 100 por cento e de 55 e 70 graus | PASSA |
| Cobertura com threshold | `npm run coverage`, linhas 100, branches 89, funções 100 medidos em `src/core.js` | PASSA |
| Mutação dirigida | `npm run mutation`, 6 mutantes de limiar e alívio, break 100 | PASSA |
| Fuzz e propriedades | `npm run fuzz`, 3000 entradas hostis sem quebrar o contrato | PASSA |
| Antecipatórios | metamórfico, diferencial, combinatorial pairwise, proveniência e rollback em `tests/antecipatorios.test.mjs` | PASSA |
| Contrato de dados | `npm run contrato-dados` sobre `data/fonte.json`, com auto-teste que reprova fonte adulterada | PASSA |
| Contrato simulador e firmware | teste diferencial lê os limiares de `firmware/src/main.cpp` | PASSA |
| Tipos e lint | `npm run typecheck` e `npm run lint` | PASSA |
| Frescor | `npm run check:frescor` e workflow agendado | PASSA |
| Performance | `npm run perf-budget`, teto gzip declarado | PASSA |
| Links íntegros | `node scripts/check-links.mjs --self-test` e conferência completa no workflow | PASSA |
| Falha de rede | `npm run falha-rede`, latência, corte e timeout simulados na leitura da fonte | PASSA |
| Axe e acessibilidade | axe-core nos 3 viewports dentro de `npm run gate-visual` | PASSA |
| Regressão visual | baselines desktop, tablet e mobile em `tests/visual-baselines/` | PASSA |
| Console zero | `npm run console-check` e escuta de console e pageerror no gate visual | PASSA |
| Estados da UI | carregando, vazio, erro e sucesso exercitados no gate visual | PASSA |
| Firmware compilado | PlatformIO `pio run -e esp32dev` no CI, watchdog incluído | PASSA |
| Segurança | Gitleaks, TruffleHog, CodeQL c-cpp e javascript-typescript, ZAP, Socket, SBOM, npm audit | PASSA |
| HIL e bancada | N/A sem aparelho físico no ambiente; ligação documentada em `docs/ligacao.md` | N/A superfície |
| Carga e estresse | N/A sem servidor; página estática e leitura do aparelho em intervalo fixo | N/A superfície |
| Banco e migração | N/A sem banco de dados, superfície inexistente | N/A superfície |
| IA e prompt injection | N/A sem IA própria, superfície inexistente | N/A superfície |
