# Design de Quadro que esquenta

Identidade própria do tipo IoT, layout painel-elétrico, paleta #1c1410, #ff7a1a e #ffd23f, tipografia 'Arial Black', sans-serif. Sem paleta da consultoria, sem molde genérico, sem só recolorir o modelo do tipo: estrutura, cena e hierarquia nasceram da dor deste produto.

Decisões: uma ideia dominante por tela, texto grande e pouco, estados carregando com aria-busy, vazio com próxima ação, erro com recuperação e sucesso, exercitados no gate visual, foco visível, contraste conferido nos tokens, responsivo de 320 a 1920 px, movimento reduzido respeitado. Referências criativas avaliadas e rejeitadas como molde: bibliotecas de animação pesadas e grade genérica de cartões iguais, por pesarem sem ajudar a decisão de quem usa.

Arsenal aplicado: cadeia referência, decisão e evidência em docs/ARSENAL-APLICADO.md.

Forced-colors ativo em `src/styles.css` com Canvas, CanvasText, ButtonText e Highlight, para o modo de alto contraste do sistema. Baselines visuais versionadas em `tests/visual-baselines/` nos tamanhos desktop, tablet e mobile.
