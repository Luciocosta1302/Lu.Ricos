#!/bin/bash
# "Piora" uma imagem para a qualidade de foto de celular: tira o grão de filme, suaviza como a redução de ruído
# do celular, sobe um pouco contraste/saturação, aplica a nitidez exagerada típica e comprime em JPEG duas vezes.
# Uso: bash celular.sh entrada.jpg saida.jpg
set -e
convert "$1" -gravity center -crop 97%x97%+0+0 +repage \
  -resize 55% -statistic median 3x3 -blur 0x0.5 -resize 1200x1500! \
  -level 3%,96%,1.06 -modulate 103,115,100 -fill '#f0e090' -colorize 2% \
  -unsharp 0x1.2+1.3+0.02 -quality 74 /tmp/_cel.jpg
convert /tmp/_cel.jpg -quality 80 -sampling-factor 4:2:0 "$2"; rm -f /tmp/_cel.jpg
