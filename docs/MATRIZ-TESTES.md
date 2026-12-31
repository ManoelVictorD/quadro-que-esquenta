# Matriz de testes

| Camada | Evidência |
|---|---|
| Unidade do núcleo | `npm test`, suíte em tests/core.test.mjs |
| Fuzz e propriedades | `npm run fuzz`, 3000 entradas hostis |
| Lint e proibições | `npm run lint`, sem HTML montado com dado externo, sem travessão |
| Frescor | `npm run check:frescor` |
| Performance | `npm run perf-budget`, teto gzip declarado |
| Links | `npm run links` |
| Design | `npm run design-lint`, tokens e paleta conferidos |
| Mutação dirigida | `npm run mutation`, limiares cobertos pela suíte |
| CI ao vivo | workflows de qualidade, CodeQL, gitleaks, Scorecard, canário e Pages |
| Hardware físico | não aplicável ou roteiro documentado, conforme o tipo |
