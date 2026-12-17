# Reels "Descomplicando a relojoaria: qual relógio usar em cada ocasião" (17/12/2026)

- **Voz:** Lucio (clone do dono), `eleven_multilingual_v2`, em `voz/` com os tempos de cada palavra. Toca a 1,12×.
- **Cenas:** IA (Nano Banana 3, 9:16, 2K) a partir da foto real de cada relógio, em `cenas/`. Marcadas como "imagem ilustrativa" no vídeo.
- **Fotos reais:** retocadas com `scripts/realce-foto.py`, em `fotos/`.
- **Música:** ElevenLabs Music, instrumental (`musica.mp3`).
- **Montagem:**
  - `node render.cjs` grava o `video.mp4` a partir do `video.html`.
  - `python3 audio.py` gera o `mix.wav`.
  - O ffmpeg junta os dois em `reels-ocasiao.mp4`.

| Ocasião | Termo | Relógio |
|---|---|---|
| Casamento | Dress watch | Pablo Raez Romano |
| Trabalho | Luneta canelada | Pablo Raez Serrilhado |
| Jantar | Mostrador solar | Pablo Raez Presage |
| Rolê | Pulseira integrada | Pablo Raez Esmeralda |
| Fim de semana | Cronógrafo | Pablo Raez Cronógrafo |
| Ser lembrado | Formato barril | Pablo Raez Barril |

## Versão 2 (pedido do dono, 17/12): ritmo explicativo
O dono achou a v1 acelerada demais, com "whoosh" em todo corte e informação jogada sem explicar. A v2 segue o vídeo de referência que ele mandou, de um criador que explica relógio para cada ocasião:
- **Voz:** velocidade normal (`voz/narracao-v2.mp3`), roteiro explicando cada ocasião, ~86 s.
- **Tela:** título da seção fixo em cima, legenda uma palavra por vez, e a foto real do relógio entrando num cartão quando ele é citado.
- **Som:** **nenhum efeito sonoro**, só a voz e uma música calma (`musica-v2.mp3`) que abaixa sob a fala.
- **Montagem:** `node render2.cjs` grava o vídeo a partir do `video2.html`, depois a mixagem gera `reels-ocasiao-v2.mp4`.

## Versão 3 (17/12): voz animada e abertura dinâmica
O dono achou a fala da v2 lenta demais e pediu um começo mais dinâmico ("sempre lembre disso!").
- **Voz:** `eleven_v4` com `[excited]` e `[warmly]`, a 1,07× (`voz/narracao-v3.mp3`), ~77 s.
- **Abertura (0–7 s):** cortes a cada 0,7 s alternando cenas e fotos reais, com tranco de zoom. As duas primeiras frases ("Relógio certo muda o look INTEIRO!" e "Mas qual usar em cada ocasião?") entram em letras grandes, palavra por palavra.
- **Depois:** o ritmo explicativo da v2, ainda sem efeitos sonoros.
- **Arquivos:** `video3.html`, `render3.cjs`, `voz/tempos-v3.js` (seções calculadas a partir das palavras).
