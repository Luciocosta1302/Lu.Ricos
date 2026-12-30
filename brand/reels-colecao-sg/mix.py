"""Mistura música + efeitos e gera o MP4 final: python3 mix.py <v>"""
import subprocess, sys
v = sys.argv[1]
CFG = {
  '1': dict(dur=9.67, mus='../vira-relogio/musica.mp3', ini=0, ev=[('whoosh',0.0),('hit',0.05),('pop',0.9),('pop',2.85),('pop',4.85),('pop',6.35),('whoosh',7.6),('whoosh',7.9),('pop',7.95),('hit',8.2)]),
  '2': dict(dur=11.23, mus='../ia-vintage-amber/musica.mp3', ini=0, ev=[('hit',0.05),('hit',1.85),('pop',3.5),('pop',5.1),('whoosh',6.45),('hit',6.75),('whoosh',9.15),('hit',9.3)]),
}[v]
d = CFG['dur']
inp = ['-i', f'base/v{v}.mp4', '-framerate', '30', '-i', f'quadros-{v}/%04d.png', '-i', CFG['mus']]
fc = [f"[2:a]atrim={CFG['ini']}:{CFG['ini']+d},asetpts=PTS-STARTPTS,volume=0.55,afade=t=in:d=0.05,afade=t=out:st={d-0.7}:d=0.7[m]"]
labs = ['[m]']
for i, (n, t) in enumerate(CFG['ev']):
    inp += ['-i', f'sfx/{n}.wav']
    vol = {'whoosh': 0.5, 'pop': 0.55, 'hit': 0.8}[n]
    fc.append(f"[{3+i}:a]adelay={int(t*1000)}|{int(t*1000)},volume={vol}[s{i}]"); labs.append(f'[s{i}]')
fc.append(''.join(labs) + f"amix=inputs={len(labs)}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
fc.append('[0:v][1:v]overlay=format=auto,format=yuv420p[v]')
out = {'1': 'qual-voce-levaria.mp4', '2': 'mini-belle-gold.mp4'}[v]
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]',
  '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-profile:v', 'high', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', str(d), out], check=True)
print(out)
