# Foto de produto que dá vontade de comprar — regras (dez/2026)

Pesquisa: guias de foto de produto e e-commerce (Adobe, Shopify, Amazon), foto de joia e relógio
(Shopify "reflective products", Fstoppers, B&H), foto de comida (Shopify, Manfrotto).
O princípio é o mesmo para comida e para relógio: **o produto é o herói, e é a coisa mais viva da foto.**

## As 8 regras
1. **Fundo neutro.** O branco tem que parecer branco, sem amarelo, verde ou azul. Cor errada no fundo deixa o metal com cor errada (ouro esverdeado, prata amarela).
2. **Luz suave e difusa.** Nada de sol duro nem lâmpada direta: isso faz faixa de sombra e estoura o reflexo. Use janela com luz indireta, ou uma lâmpada atrás de um pano ou papel manteiga.
3. **Metal reflete tudo.** Ponha a luz de lado ou por cima, nunca de frente para o vidro. Use papel branco dos lados (rebatedor) para o metal refletir branco e não o quarto, a mão ou o celular.
4. **Nitidez no mostrador.** Toque no mostrador para focar e apoie o celular (sem tremer). Não use zoom digital: chegue perto ou use a lente 2x.
5. **Produto é o ponto mais claro e mais contrastado.** O resto (fundo, caixa) fica calmo e limpo, sem escurecer as bordas.
6. **Uma estrela por foto.** Nada de outro relógio entrando pelo canto. Deixe espaço livre (respiro) em volta.
7. **Limpe antes.** Tire o plástico, o pó e a digital. Na foto ampliada, pó vira mancha.
8. **Catálogo igual.** Mesma luz, mesmo fundo e mesmo enquadramento em todas as fotos. A loja parece mais confiável.

## Retoque honesto (o que fazemos aqui)
`python3 scripts/realce-foto.py entrada.jpg saida.jpg` faz:
- **Balanço de branco** pela almofada e **exposição** (o fundo vira branco limpo).
- **Abre as sombras**, com mapeamento de tons local.
- **Contraste local** e **vibrance** leve (ouro, couro e ponteiro azul ganham vida).
- **Recorta o relógio** (rembg): nitidez só no produto e fundo liso, sem granulado. **Sem vinheta:** escurecer as bordas parece sujeira na foto (regra do dono, 15/12).

A foto continua real: nenhuma peça é redesenhada.
**Retoque com IA** (Nano Banana etc.) redesenha o produto: no teste, os elos da pulseira mudaram. Por isso:
- **no site**, nunca;
- **em post ou story**, só com o aviso "Imagem ilustrativa".

## O retoque não salva tudo
Foto tremida, sol duro em faixa ou relógio no plástico não têm conserto bom na edição. Quando der, refotografe
com a receita abaixo.

## Receita de refoto (celular, 10 minutos)
- **Luz:** perto de uma janela de dia, sem sol batendo direto (ou com uma cortina fina na frente).
- **Fundo:** a própria almofada creme, ou uma folha A3 branca curvada (fundo infinito).
- **Rebatedores:** duas folhas brancas em pé dos lados do relógio.
- **Câmera:** lente 1x ou 2x, a uns 20 cm. Toque no mostrador e baixe um pouco a exposição, para o branco não estourar.
- **Relógio:** sem plástico, limpo, com os ponteiros em 10h10.
- **Fotos:** 3 por relógio (frente, 3/4 e pulso). Todas com a mesma luz.
