---
name: repertorio-do-dono
description: Use antes de criar qualquer peça visual da LU.RICOS (post, carrossel, story, capa, anúncio, Reels) quando o pedido falar em "mais criativo", "mais estilo", "personalidade", "elegância", "com a minha cara", "lembra dos meus designs" ou "minha mente criativa". Resume o gosto visual do dono tirado das pastas do Pinterest dele (dez/2026): pôster de cinema, impresso retrô, colagem afetiva, tipografia gigante com o relógio dentro, e o que evitar.
metadata:
  version: 1.0.0
  origem: 4 gravações de tela do Pinterest do dono, enviadas em 11/12/2026 (pastas posters, wallpaper, Colagens, fontes, web design, anuncios, e a busca "watchs ads")
---

# Repertório visual do dono

> **Regra de fonte (15/12/2026, pedido do dono): nunca usar Bodoni Moda**, nem outra serifa fina de traço contrastado (didone). O dono acha feia e às vezes ilegível. Use **majoritariamente a fonte da logo, a Archivo**:
> - títulos em Archivo 700 a 900, larga (125%) ou normal, em caixa alta;
> - a palavra de destaque muda de **cor** (ouro, vermelho da marca), não de fonte;
> - rótulos em Martian Mono.
> Elegância vem de espaço, alinhamento, escala, foto boa e luz, não de serifa fina. Para peças mais elaboradas, pode montar no **Canva** (conector disponível).

> **Atualização (11/12/2026, depois do carrossel v3):** o dono rejeitou as peças gráficas ("gostei de nada"). Os motivos foram cara de montagem, fotos fracas, ideia e textos. Para post de produto ele escolheu **foto de cena**: o relógio fotografado num cenário real (manga do Papai Noel, caixa vermelha, pinheiro, redoma, pulso de terno), com **uma frase só** e a marca pequena. Então:
> - **Não fazer:** colagem de recortes, pôster gráfico ou um estilo diferente por slide, para anúncio de produto. Esse repertório gráfico serve de inspiração de clima, não de layout.
> - **Como fazer as cenas:** IA de edição com a **foto real como referência** (Nano Banana 3 na ElevenLabs, 9:16, 2K, thinking high), com prompt que descreve o relógio e manda preservar o mostrador. Confira o mostrador lado a lado com a foto real.
> - **Rótulo e prova:** marque "Imagem ilustrativa" e feche o carrossel com as fotos reais.
> - **Modelo:** `brand/natal-masculino/carrossel-cenas.html`.

O dono gosta de design **com narrativa e personalidade**. Um "clean" corporativo e vazio, com moldura branca e texto pequeno, fica aquém do gosto dele. Cada peça precisa de uma **ideia**: uma cena, uma referência, um objeto que conta história.

## O que tem nas pastas dele

| Pasta / busca | O que aparece | O que tirar dali |
| --- | --- | --- |
| **posters** (62) | Batman em preto e vermelho; pôsteres de Star Wars em duas cores; pôster de Superman em azul e vermelho com meio-tom; pôster "Jazz" de gato em vermelho e creme; Modern Family em colagem de molduras; F1 em desenho técnico; tabela de código Morse | **Pôster de cinema e impresso retrô:** duas ou três cores chapadas, meio-tom, papel envelhecido, título condensado enorme e bloco de créditos |
| **wallpaper** (58) | Lua gigante, espaço, stormtrooper de LEGO na lua; ilustrações azul-cobalto e creme com uma figura pequena numa paisagem enorme; cenas de cinema | **Escala épica:** o objeto pequeno num cenário enorme, ou o objeto gigante. Céu, horizonte, solidão bonita |
| **Colagens** | Polaroids, fita adesiva, ingresso, cupom, letras recortadas de revista ("My LOVE", "Favorite person"), escrita à mão em vermelho, setas e corações desenhados, filme fotográfico | **Colagem afetiva (scrapbook):** é o tom certo para o presente de casal |
| **fontes / coisas pra fzr** | Mistura de serifas de display, script e condensadas ("NEW POST", "Amazing", "Gorgeous") | Contraste de fontes: condensada pesada, serifa itálica e manuscrita |
| **watchs ads** | "FS 50P", com o relógio no lugar do zero; "OWN THE MOMENT" e "TIME, PERFECTED." em serifa clara sobre verde-escuro; "CONFIDENCE, WITHOUT SPECTACLE" com mão em preto e branco; redoma de vidro vermelha de Natal; caixa vermelha de luxo; relógio na neve | **O relógio vira parte da tipografia.** Frase curta em serifa com cara de slogan. Preto, cinza e verde com dourado; vermelho profundo no Natal |
| **web design** | Sites creme e marrom, limpos, de clínica | O creme quente como base clara, em vez do branco |
| Outros | Origami, Beatles em traço preto, decoração | Gosta de traço, de papel e do feito à mão |

## Regras para aplicar

1. **Uma referência por peça.** Exemplos: pôster de filme, capa de revista, colagem, anúncio de relojoaria de luxo. Não misture duas na mesma peça.
2. **Preto e vermelho é a cor dele.** O vermelho da marca (`#cc2744`, ou `#e01a3c` no escuro) sobre preto, com contraluz vermelha, já tem cara de pôster de filme.
3. **Textura de impresso:**
   - grão, meio-tom (pontos de 11 px em multiply, mais fortes nas bordas) e papel creme `#f1ebdd`;
   - nunca um fundo liso.
4. **Título com atitude:** Archivo 900 enorme (larga ou condensada), com a palavra de destaque em outra cor. Nunca Bodoni. No meio da colagem, a manuscrita Caveat em vermelho.
5. **Copy de cinema ou de slogan:** "Uma história sobre tempo.", "O presente", "25 · dezembro", "Lu.Ricos apresenta". Na colagem, frases de casal ("pro meu amor").
6. **O relógio é o ator:** recorte real, grande, com luz de contorno, ou dentro de uma polaroid.
7. **Continua valendo:**
   - foto real;
   - sem preço;
   - sem urgência falsa;
   - nada de logotipo nem personagem de filme de verdade (só a linguagem do pôster);
   - fatos só os do site.
8. **Stories do dia a dia (regra do dono, 15/12):**
   - foto real em tela cheia, de **lado (3/4)**, não de frente: compõe melhor e deixa espaço para o texto;
   - logo LU.RICOS grande em cima (cerca de 620 px de largura em 1080);
   - só uma ou duas frases curtas em Archivo condensada ("Disponível hoje!", "Bom dia!");
   - foto retocada com `scripts/realce-foto.py`, **sem vinheta** (ele acha que parece sujeira);
   - modelo pronto: `brand/stories-femininos/stories.html`.
9. **Fora dos designs por enquanto (regra do dono, 15/12):** o **Ciloa Deenkeen Rosé (LR-21)**. A foto atual não ficou boa, e ele vai tirar outra. Até lá, não use esse relógio em post, story, carrossel nem Reels.
10. **Carrossel "vitrine" (pedido do dono, 15/12):** referências de vitrine de luxo, como os nichos iluminados da Gucci, o painel da Rolex, a caixa com croqui da TAG e o balcão de vidro da Longines.
    - **Cenário:** feito por IA, com a cara da LU.RICOS (travertino creme, laca vermelha `#cc2744`, grafite e bronze).
    - **Relógio:** sempre o **recorte da foto real**, colado no cenário. Não deixe a IA redesenhar a peça. Marque "Cenário ilustrativo · relógios em foto real".
    - **Gancho:** cada slide puxa o próximo, como no roteiro de Reels.

## Modelos prontos

- `brand/natal-masculino/carrossel-v3-teste.html`
  - `?s=1`: capa em pôster de cinema. Romano recortado com contraluz vermelha, meio-tom, "O PRESENTE" condensado e bloco de créditos com os fatos reais.
  - `?s=2`: colagem "PRO meu AMOR". Polaroid com a foto real, fita, letras recortadas, seta e coração à mão, e ingresso "ADMIT ONE · Natal 25.12 · válido em Marabá".
- `brand/natal-masculino/carrossel-v2.html`: estilo revista, com um cenário por tipo de homem.

## Ideias guardadas (ainda não feitas)

- Relógio no lugar do zero de "2026" ou de "N0EL", como no anúncio "FS 50P".
- Ilustração azul-cobalto e creme com uma figura pequena: "o tempo é grande, o presente é pequeno".
- Story ou Reels com a lua cheia e o relógio na frente, na linguagem dos wallpapers.
