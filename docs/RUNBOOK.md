# Runbook do quadro-que-esquenta: corrente, calor e disjuntor

Este runbook é do quadro elétrico vigiado por ESP32: sensor de
corrente ACS712 no GPIO34, NTC de temperatura no GPIO35, LED de
atenção no GPIO25 e LED de risco no GPIO26. Atenção a 80 por cento
do limite ou 55 graus, risco a 100 por cento ou 70 graus. O simulador
público usa os mesmos limiares de `src/core.js`; divergência entre
tela e aparelho é defeito, não ajuste fino.

## Subida e publicação

Simulador: merge na main dispara `pages.yml`, que roda
`npm run build` e publica `dist/` com `.well-known/security.txt`.
Antes de subir, rode `npm test`, `npm run coverage`,
`npm run mutation`, `npm run contrato-dados` e
`CHROMIUM_EXECUTABLE=/usr/bin/google-chrome npm run gate-visual`
depois de `npm ci --ignore-scripts --prefix tools-visual`.
Firmware: `pio run -e esp32dev` dentro de `firmware/` compila com a
plataforma pinada; gravar no aparelho é por cabo, com o quadro
desenergizado e eletricista presente. Nunca ligue o ACS712 direto na
rede elétrica sem isolamento.

## Saúde acompanhada

Página: `uptime.yml` de hora em hora confere HTTP 200, o título e o
security.txt, e abre uma issue de alerta se falhar. Aparelho: o
serial imprime corrente, uso percentual e temperatura a cada segundo,
e o motivo do reinício na partida. Watchdog de 10 segundos
alimentado no loop: reinício repetido com motivo de watchdog indica
leitura travada ou alimentação fraca do ESP32, não quadro saudável.
Fonte vencida em `data/fonte.json` reprova o frescor até atualizar a
data ou retirar o texto do alerta de calor.

## Diagnóstico de sintomas do quadro

LED de risco aceso com corrente baixa: confira o NTC solto encostando
em barramento quente ou leitura de temperatura acima de 70 graus no
serial. LED de atenção piscando na borda de 80 por cento: carga
oscilando com ar-condicionado ligando e desligando; o alívio
calculado na tela diz quantos ampères tirar para voltar a 80 por
cento. Silêncio total com quadro quente: alimentação do ESP32,
cabo do sensor rompido ou watchdog reiniciando em ciclo; aparelho
mudo nunca significa quadro frio. Cheiro de queimado, disjuntor
caindo repetido ou fio esquentando é ocorrência elétrica real:
desligue cargas, não troque o disjuntor por um maior sem revisar a
fiação e chame eletricista.

## Rollback da página e do firmware

Página: reverta o commit na main e o `pages.yml` republica a versão
anterior; baselines visuais voltam junto com o commit revertido.
Firmware: grave por cabo a imagem anterior conhecida, conferindo os
limiares no serial antes de reenergizar o quadro. Dados: se
`data/fonte.json` foi atualizado errado, reverta o arquivo e rode
`npm run contrato-dados` e `npm run check:frescor`; nunca edite a
validade só para o gate passar.

## Escalação e relato que ajuda

Responsável: Manoel Victor Duarte. Relato útil traz corrente e
limite do disjuntor geral, temperatura medida no quadro, quantos
aparelhos de ar estavam ligados, o que o LED mostrava e a última
linha do serial. Segurança do repositório pelo canal privado do
`SECURITY.md`. Emergência elétrica é com a concessionária e o corpo
de bombeiros, não com este projeto.
