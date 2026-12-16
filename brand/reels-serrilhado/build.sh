#!/bin/bash
# Reels do Pablo Raez Serrilhado no estilo do vídeo de referência (macro no escuro, câmera andando, sem fala).
# Uso: bash build.sh <pasta com c1..c7.mp4 e ref.mp4>   (os brutos não vão pro GitHub)
# Áudio: o som do vídeo de referência (0–7,6 s, sem a vinheta do TikTok, a pedido do dono) + boom.mp3 (ElevenLabs) na tela final.
set -e
B=${1:-brutos}
GRADE="curves=master='0/0 0.14/0.01 0.30/0.13 0.45/0.36 0.56/0.62 0.66/0.86 0.74/0.96 1/1',colorbalance=rs=-0.03:bs=-0.025:rm=-0.025:bm=-0.02,eq=saturation=0.9,unsharp=5:5:0.6"
# tomada: arquivo início duração
# cortes casados com o som: cliques 0–2,2 · subida 3–3,9 · queda 4,0 · calmo até 6,2 · volta 6,25 · fim 7,6
TOMADAS="c1 0.4 2.2|c2 0.0 1.5|c3 1.3 1.1|c4 1.0 1.5|c6 1.2 1.5|c7 0.6 2.2"
rm -f lista.txt; i=0
IFS='|'; for t in $TOMADAS; do IFS=' ' read f ini dur <<< "$t"; i=$((i+1))
  ffmpeg -v error -y -ss $ini -t $dur -i "$B/$f.mp4" -an -vf "scale=1080:1920:flags=lanczos,setsar=1,fps=30,$GRADE" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p p$i.mp4
  echo "file 'p$i.mp4'" >> lista.txt; done; unset IFS
ffmpeg -v error -y -f concat -safe 0 -i lista.txt -c copy corte.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 corte.mp4)
FIM=7.75
ffmpeg -v error -y -i corte.mp4 -loop 1 -i txt-gancho.png -loop 1 -i txt-fim.png -filter_complex \
 "[1]format=rgba,fade=t=out:st=1.7:d=0.4:alpha=1[g];[2]format=rgba,fade=t=in:st=$FIM:d=0.5:alpha=1[f];[0][g]overlay=0:0:shortest=1[v1];[v1][f]overlay=0:0:shortest=1,format=yuv420p[v]" \
 -map "[v]" -c:v libx264 -crf 17 -preset medium -t $D video-mudo.mp4
ffmpeg -v error -y -i video-mudo.mp4 -t 7.65 -i "$B/ref.mp4" -i boom.mp3 -filter_complex \
 "[1:a]atrim=0:7.65,afade=t=out:st=7.3:d=0.35,aresample=48000[r];[2:a]adelay=7700|7700,volume=0.8,aresample=48000[b];[r][b]amix=inputs=2:normalize=0:duration=longest,apad,atrim=0:$D,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest reels-serrilhado.mp4
echo "duração $D · fim entra em $FIM"
