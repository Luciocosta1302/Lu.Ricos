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
