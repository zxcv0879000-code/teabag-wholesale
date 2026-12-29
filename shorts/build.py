# 목소리, 음악, 그림을 묶어 20초 영상 만들기: python3 build.py ep01-hobakpat
# 목소리는 voice/ 폴더에 있으면 다시 쓰고, 없을 때만 타입캐스트에 요청한다(사용량이 든다).
import json,os,subprocess as sp,sys
import numpy as np,soundfile as sf
import music
here=os.path.dirname(os.path.abspath(__file__));ep=os.path.join(here,sys.argv[1] if len(sys.argv)>1 else 'ep01-hobakpat')
E=json.load(open(ep+'/episode.json',encoding='utf-8'));V=ep+'/voice/';W=ep+'/work/'
for d in (V,W): os.makedirs(d,exist_ok=True)
def voice(i,l):
    f=f'{V}{i+1}.wav'
    if not os.path.exists(f):
        body={"voice_id":E["voice_id"],"text":l["say"],"model":"ssfm-v30","language":"kor","prompt":{"emotion_type":"preset","emotion_preset":l["emotion"],"emotion_intensity":l["strength"]},"output":{"audio_format":"wav","audio_tempo":1.05},"seed":42}
        cmd=["curl","-sS","-m","60","-w","%{http_code}","-o",f+'.part',"https://api.typecast.ai/v1/text-to-speech","-H","Content-Type: application/json","-d",json.dumps(body)]
        r=sp.run(cmd,capture_output=True,text=True)
        if r.stdout!='200': sys.exit(f'타입캐스트 오류 {r.stdout} {r.stderr}: '+open(f+'.part','rb').read(300).decode('utf-8','replace') if os.path.exists(f+'.part') else f'타입캐스트 오류 {r.stdout} {r.stderr}')
        os.replace(f+'.part',f)
    x,sr=sf.read(f);x=x if x.ndim==1 else x.mean(1);nz=np.where(abs(x)>.008)[0]
    x=x[max(0,nz[0]-800):nz[-1]+2000];sf.write(f'{W}t{i+1}.wav',x,sr);return len(x)/sr
d=[voice(i,l) for i,l in enumerate(E["lines"])]
tempo=max(1,sum(d)/18.6);d=[x/tempo for x in d];gap=(20-sum(d))/4
fr=[round((x+gap)*30) for x in d];fr[3]=600-sum(fr[:3]);st=[sum(fr[:i])/30 for i in range(4)]
print('컷 길이(초)',[round(f/30,2) for f in fr])
for i,n in enumerate(fr):
    sp.run(['ffmpeg','-v','error','-y','-i',f'{ep}/cuts/cut{i+1}.png','-vf',f"scale=3240:5760:flags=lanczos,zoompan=z='1+0.06*on/{n}':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)/2':d={n}:s=1080x1920:fps=30,format=yuv420p",'-frames:v',str(n),'-c:v','libx264','-crf','17','-preset','veryfast',f'{W}w{i+1}.mp4'],check=True)
open(W+'list.txt','w').write(''.join(f"file 'w{i}.mp4'\n" for i in (1,2,3,4)))
music.make(W+'bgm.wav',st)
v=''.join(f"[{i+2}]atempo={tempo},loudnorm=I=-16:TP=-2,aresample=44100,adelay={int(st[i]*1000+gap*400)}:all=1[a{i}];" for i in range(4))
mix=v+"[a0][a1][a2][a3]amix=4:normalize=0:duration=longest,aformat=channel_layouts=stereo,apad=whole_dur=20,asplit[v1][v2];[1]volume=0.45[m];[m][v2]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=350[md];[md][v1]amix=2:normalize=0,loudnorm=I=-15:TP=-1.5,aresample=44100[o]"
sp.run(['ffmpeg','-v','error','-y','-f','concat','-i',W+'list.txt','-i',W+'bgm.wav']+sum([['-i',f'{W}t{i}.wav'] for i in (1,2,3,4)],[])+['-filter_complex',mix,'-map','0:v','-map','[o]','-c:v','copy','-c:a','aac','-b:a','192k','-t','20','-movflags','+faststart',ep+'/final.mp4'],check=True)
print('완성',ep+'/final.mp4')
