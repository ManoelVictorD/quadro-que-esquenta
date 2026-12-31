# Quadro que esquenta

Simulador e firmware ESP32 que vigiam corrente e temperatura do quadro elétrico e avisam antes de o disjuntor cair, com plano de alívio de carga.

![CI](https://github.com/ManoelVictorD/quadro-que-esquenta/actions/workflows/ci.yml/badge.svg)

## Dor que resolve

Alerta vermelho de calor prorrogado em 27/12/2026 até 29/12 às 23h59 para 1.940 municípios e 98,2 milhões de pessoas, com ar-condicionado no máximo e quadro elétrico aquecendo sem aviso antes de o disjuntor cair (nota do painel).

## Como usar

Abra a demonstração em https://manoelvictord.github.io/quadro-que-esquenta/ ou rode localmente:

```bash
npm test
npm run build
```

Tipo do programa diário: IoT. Tudo roda localmente, sem conta e sem enviar dado pessoal para servidor. Ferramenta educativa: não substitui orientação profissional da área.

## Fonte, recorte e frescor

Fatos, fonte e data em `data/fonte.json`, atualizado em 31/12/2026 e válido até 30/01/2027. O script `npm run check:frescor` reprova depois do vencimento. O que a fonte não pública aparece como não publicado ou null, nunca como zero inventado.

## Segurança

Veja `SECURITY.md` e `THREAT-MODEL.md`. Canário de detecção A49 plantado neste repositório: https://canarytokens.com/about/7zml80kjpqa1w3exbraohx07d/payments.js (não acesse; é tripwire de detecção de cópia indevida).

## Licença

MIT.
