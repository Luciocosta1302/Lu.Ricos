#!/bin/bash
# Gera o Reels "Esse relógio nasceu de um tanque de guerra" (voz do dono): ./build.sh
set -e
cd "$(dirname "$0")"
python3 mk_video.py
node -e "const { chromium } = require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+process.cwd()+'/video.html');await p.waitForTimeout(800);require('fs').writeFileSync('tempos.json',JSON.stringify(await p.evaluate(()=>({sfx:window.SFX,narra:window.NARRA,total:window.TOTAL}))));await b.close();})()"
node render.cjs > /dev/null
VOZDIR=voz python3 audio.py
T=$(python3 -c "import json;print(json.load(open('tempos.json'))['total'])")
ffmpeg -v error -y -i video.mp4 -i voz.wav -i sfx.wav -stream_loop -1 -i ../vira-relogio/musica.mp3 -filter_complex "[3:a]volume=0.30,afade=t=out:st=$(python3 -c "print($T-1.6)"):d=1.6[m];[1:a]asplit=2[v1][v2];[m][v2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[md];[v1][2:a][md]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t $T reels-tanque-retangular.mp4
echo "pronto: reels-tanque-retangular.mp4 ($T s)"
