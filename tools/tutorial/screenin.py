# puts a filmed page on the green phone screen: python3 screenin.py clip.mp4 quads.npy <rec dir> <start frame of rec> <out dir>
import cv2,numpy as np,sys,glob,os,shutil
clip,q,rec,s0,out=sys.argv[1:6];Q=np.load(q);R=sorted(glob.glob(rec+'/*.jpg'));shutil.rmtree(out,ignore_errors=True);os.makedirs(out);cap=cv2.VideoCapture(clip)
for i in range(len(Q)):
    f=cap.read()[1].astype(np.float32);s=cv2.imread(R[min(len(R)-1,int(s0)+i)]);h,w=s.shape[:2]
    H=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),Q[i].astype(np.float32))
    small=cv2.resize(s,(w//2,h//2),interpolation=cv2.INTER_AREA);H=H@np.diag([2.,2.,1.])
    W=cv2.warpPerspective(small,H,(f.shape[1],f.shape[0]),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    rb=np.maximum(f[...,0],f[...,2]);a=np.clip((f[...,1]-rb-8)/95,0,1)
    M=np.zeros(f.shape[:2],np.uint8);cv2.fillConvexPoly(M,cv2.convexHull(Q[i].astype(np.int32)),1);M=cv2.dilate(M,np.ones((9,9)));a*=M
    near=cv2.dilate(M,np.ones((61,61)));d=f.copy();g=np.minimum(f[...,1],rb*1.0+4);d[...,1]=np.where(near>0,g,f[...,1])   # no green light left on the hand
    rim=cv2.dilate((a>.02).astype(np.uint8),np.ones((9,9)))>0;d[...,1]=np.where(rim,np.minimum(d[...,1],(f[...,0]+f[...,2])*.5),d[...,1])   # the finger's edge
    a=cv2.dilate(a,np.ones((5,5)))
    a=cv2.GaussianBlur(np.clip(a*1.08,0,1),(5,5),0)[...,None];W=W*np.float32([.93,.965,.985])          # the room's warm light
    cv2.imwrite(f'{out}/{i:05d}.jpg',np.clip(d*(1-a)+W*a,0,255).astype(np.uint8),[1,93])
