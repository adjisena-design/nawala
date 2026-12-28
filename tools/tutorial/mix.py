# python3 mix.py film.json out.m4a : narration at its times, music low beneath it, fades at both ends
import json,subprocess,sys
c=json.load(open('tut/'+sys.argv[1]));D=c['dur'];i=['-stream_loop','-1','-i',c.get('musik','/home/user/dial/assets/audio/nawala-umum.mp3')];f=[];m=''
for k,(n,t) in enumerate(c['suara'],1):
    i+=['-i',f'hf/{n}.mp3'];f.append(f'[{k}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(t*1000)}:all=1,apad=whole_dur={D}[n{k}]');m+=f'[n{k}]'
n=len(c['suara']);f.append(f'{m}amix=inputs={n}:normalize=0,volume=2.5dB,asplit[v][k]')
f.append(f'[0:a]aresample=48000,atrim=0:{D},volume=-9dB,afade=t=in:d=1.2,afade=t=out:st={D-2.5}:d=2.5[m];[m][k]sidechaincompress=threshold=0.02:ratio=5:attack=120:release=900[d];[d][v]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.9[o]')
subprocess.run(['ffmpeg','-y','-v','error',*i,'-filter_complex',';'.join(f),'-map','[o]','-t',str(D),'-c:a','aac','-b:a','128k',sys.argv[2]],check=True)
