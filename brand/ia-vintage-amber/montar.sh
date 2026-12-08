#!/bin/bash
# Monta o vídeo de apresentação do Vintage Amber (≈13 s): clipe de IA (órbita) → close real do mostrador
# → foto real da peça → cartão final LU.RICOS. Cartelas de texto: cartelas.html (PNG gerados com Playwright).
set -e
R=../../assets/img/relogios; D=../feed-femininos/detalhes
ffmpeg -v error -y \
 -i orbita-kling.mp4 -loop 1 -t 5.04 -i cartela-titulo.png \
 -loop 1 -t 2.8 -i $D/amber.jpg -loop 1 -t 2.8 -i cartela-detalhe.png \
 -loop 1 -t 2.6 -i $R/sg-vintage-amber-03.jpg -loop 1 -t 2.6 -i cartela-real.png \
 -loop 1 -t 3.6 -i cartela-fim.png -f lavfi -t 12.9 -i anullsrc=r=48000:cl=stereo \
 -filter_complex "\
[1:v]format=rgba,fade=t=in:st=2.6:d=0.6:alpha=1[t1];[0:v]fps=30,scale=1080:1920,setsar=1[v0];[v0][t1]overlay=0:0,format=yuv420p,setsar=1[a];\
[2:v]scale=-2:1920,crop=1080:1920,zoompan=z='1.0+0.0007*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,trim=duration=2.8,setsar=1[d0];[3:v]format=rgba,fade=t=in:st=0.3:d=0.4:alpha=1[t2];[d0][t2]overlay=0:0,format=yuv420p,setsar=1[b];\
[4:v]scale=1080:-2,crop=1080:1440,pad=1080:1920:0:240:color=0x0d0c0b,zoompan=z='1.0+0.0006*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,trim=duration=2.6,setsar=1[r0];[5:v]format=rgba[t3];[r0][t3]overlay=0:0,format=yuv420p,setsar=1[c];\
[6:v]fps=30,format=yuv420p,setsar=1,trim=duration=3.6[d];\
[a][b]xfade=transition=fade:duration=0.4:offset=4.64[ab];[ab][c]xfade=transition=slideleft:duration=0.35:offset=7.05[abc];[abc][d]xfade=transition=fade:duration=0.5:offset=9.3,format=yuv420p[v]" \
 -map "[v]" -map 7:a -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -shortest -movflags +faststart apresentacao-vintage-amber.mp4
# trilha própria (ElevenLabs Music: piano, cordas e celesta, 14 s), com fade no fim e volume de −14 LUFS
ffmpeg -v error -y -i apresentacao-vintage-amber.mp4 -i musica.mp3 -filter_complex "[1:a]aresample=48000,atrim=0:12.9,afade=t=in:d=0.3,afade=t=out:st=11.6:d=1.3,loudnorm=I=-14:TP=-1.5:LRA=9[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest apresentacao-vintage-amber-musica.mp4
