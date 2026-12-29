# enc.sh <slug> <frame for the still>: frames in /tmp/pf/<slug> become the looping film and the card picture of pameran/
s=$1; pf=$2; n=$(ls /tmp/pf/$s/*.jpg | wc -l); d=$(cd "$(dirname "$0")/../.." && pwd); mkdir -p $d/assets/video/pameran
python3 - $s $pf $d <<'P'
import sys,glob,os
from PIL import Image
s,pf,d=sys.argv[1],int(sys.argv[2]),sys.argv[3];f=sorted(glob.glob(f'/tmp/pf/{s}/*.jpg'));I=[Image.open(x).convert('RGB').resize((480,600),Image.LANCZOS) for x in f];k=8
o=f'/tmp/pf/{s}-o';os.makedirs(o,exist_ok=True)
for x in glob.glob(o+'/*'):os.remove(x)
body=I[k:len(I)-k]+[Image.blend(I[len(I)-k+i],I[i],(i+1)/(k+1)) for i in range(k)]
for i,x in enumerate(body):x.save(f'{o}/{i:03d}.png')
I[pf].save(f'{d}/assets/img/pameran/{s}-kartu.webp',quality=80,method=6)
P
ffmpeg -loglevel error -y -framerate 15 -i /tmp/pf/$s-o/%03d.png -an -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart -g 60 $d/assets/video/pameran/$s.mp4
