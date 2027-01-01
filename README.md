# Quadro que esquenta

Simulador e firmware ESP32 que vigiam corrente e temperatura do quadro elétrico e avisam antes de o disjuntor cair, com plano de alívio de carga.

![CI](https://github.com/ManoelVictorD/quadro-que-esquenta/actions/workflows/ci.yml/badge.svg)

## Dor que resolve

Alerta vermelho de calor prorrogado em 27/12/2026 até 29/12 às 23h59 para 1.940 municípios e 98,2 milhões de pessoas, com ar-condicionado no máximo e quadro elétrico aquecendo sem aviso antes de o disjuntor cair (nota do painel).

## Como usar

Abra a demonstração em https://manoelvictord.github.io/quadro-que-esquenta/ ou rode localmente:

```bash
npm test
npm run coverage
npm run mutation
npm run build
```

Tipo do programa diário: IoT. Tudo roda localmente, sem conta e sem enviar dado pessoal para servidor. Ferramenta educativa: não substitui orientação profissional da área.

## Fonte, recorte e frescor

Fatos, fonte e data em `data/fonte.json`, atualizado em 31/12/2026 e válido até 30/01/2027. O script `npm run check:frescor` reprova depois do vencimento. O que a fonte não pública aparece como não publicado ou null, nunca como zero inventado.

## Segurança

Veja `SECURITY.md` e `THREAT-MODEL.md`. Canário de detecção A49 plantado neste repositório: https://canarytokens.com/about/7zml80kjpqa1w3exbraohx07d/payments.js (não acesse; é tripwire de detecção de cópia indevida).

## Licença

MIT.

## Catalogo A57 a A64 aplicado ao quadro

- A57 entrada validada: corrente, limite, temperatura e ar conferidos na tela e no nucleo, com erro nomeado e recuperacao.
- A58 saida codificada: resultado montado so com texto, sem HTML montado com dado externo.
- A59 segredo fora do codigo: firmware sem credencial, Gitleaks e TruffleHog no historico completo.
- A60 dependencia auditada: zero dependencia de runtime, ferramentas visuais com lockfile, npm audit, Socket e SBOM CycloneDX.
- A61 log sem dado pessoal: historico so no aparelho de quem usa, serial do firmware so com corrente, uso e temperatura.
- A62 erro sem vazamento: estado de erro nomeia o campo e a correcao, sem expor dado de outra pessoa.
- A63 limite de tamanho e taxa: orcamento de bytes da pagina, fuzz com entradas hostis e watchdog de 10 segundos no ESP32.
- A64 recuperacao documentada: runbook do quadro em `docs/RUNBOOK.md`, com subida, saude, diagnostico, rollback e escalacao.

## Matriz A65 de camadas de teste

A matriz de camadas de teste do quadro esta em `docs/MATRIZ-TESTES.md`:
unidade, cobertura com threshold, mutacao com break 100, fuzz,
antecipatorios, contrato de dados, axe, regressao visual nos tres
tamanhos, console silencioso, firmware compilado e HIL nomeado como
nao aplicavel sem bancada, nunca por improbabilidade.
