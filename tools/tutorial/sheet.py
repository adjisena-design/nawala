import sys,glob
from PIL import Image
d,step=sys.argv[1],int(sys.argv[2]);f=sorted(glob.glob(d+'/*.jpg'))[::step];w=int(sys.argv[3]) if len(sys.argv)>3 else 195
im=[Image.open(x) for x in f];h=im[0].height*w//im[0].width;c=10;o=Image.new('RGB',(w*c,h*((len(f)+c-1)//c)))
for i,x in enumerate(im):o.paste(x.resize((w,h)),(i%c*w,i//c*h))
o.save('/tmp/s.jpg')
