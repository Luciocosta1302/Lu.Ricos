#!/bin/bash
# Reels "Por dentro do formato · Nº 01" (linguagem de desenho técnico, voz do dono): ./build.sh
set -e
cd "$(dirname "$0")"
node -e "const { chromium } = require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+process.cwd()+'/video.html');await p.waitForTimeout(800);require('fs').writeFileSync('tempos.json',JSON.stringify(await p.evaluate(()=>({sfx:window.SFX,narra:window.NARRA,total:window.TOTAL}))));await b.close();})()"
node render.cjs > /dev/null
VOZDIR=../tanque-retangular/voz python3 audio.py
T=$(python3 -c "import json;print(json.load(open('tempos.json'))['total'])")
ffmpeg -v error -y -i video.mp4 -i voz.wav -i sfx.wav -i musica.mp3 -filter_complex "[3:a]volume=0.55,afade=t=in:d=1.2,afade=t=out:st=$(python3 -c "print($T-2.2)"):d=2.2[m];[1:a]asplit=2[v1][v2];[m][v2]sidechaincompress=threshold=0.04:ratio=4:attack=30:release=400[md];[v1][2:a][md]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t $T reels-por-dentro-do-formato.mp4
echo "pronto: reels-por-dentro-do-formato.mp4 ($T s)"
