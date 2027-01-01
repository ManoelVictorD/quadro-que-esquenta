# Modelo de ameaças de quadro-que-esquenta

## Ativos
Código, dados versionados em `data/` e a confiança de quem usa a demonstração.

## Ameaças e controles
- Entrada hostil nos campos: núcleo valida, limita tamanho e nunca monta HTML com dado externo.
- Cópia indevida do repositório: canário A49 https://canarytokens.com/about/7zml80kjpqa1w3exbraohx07d/payments.js plantado aqui e no README, nunca acessado pela equipe.
- Segredo vazado: secret scanning, push protection e gitleaks no CI.
- Dependência comprometida: zero dependência de runtime, ferramentas visuais com lockfile em `tools-visual/`, Actions fixadas por SHA com `actions.lock`, Dependabot npm e github-actions com cooldown, npm audit, Socket e SBOM.
- Dado vencido apresentado como atual: frescor com validade e workflow que reprova ao vencer.
- Cybersecurity do produto: CSP restrita, sem coleta, sem conta, sem rede com dado do usuário.

## Fora do recorte
Bancada física, integração com sistema oficial e aconselhamento profissional ficam fora, declarados no README.

## Catalogo A57 a A64 e matriz A65

Catalogo A57 a A64 aplicado: entrada validada nos campos do quadro,
saida so com texto, segredo fora do codigo e do firmware, dependencia
auditada com lockfile, log sem dado pessoal, erro sem vazamento,
limite de tamanho e taxa com orcamento e watchdog, recuperacao no
runbook. Matriz A65 de camadas de teste em `docs/MATRIZ-TESTES.md`,
com limiares de 80 e 100 por cento e de 55 e 70 graus provados em
unidade, mutacao, diferencial contra o firmware e gate visual.
