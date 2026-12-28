# finds the four edges of the green phone screen in every frame -> quads.npy (tl,tr,br,bl) and lossless-ish frames
import cv2,numpy as np,sys
src,out=sys.argv[1:3];cap=cv2.VideoCapture(src);Q=[];L=None
def fit(p):
    vx,vy,x,y=cv2.fitLine(p.astype(np.float32),cv2.DIST_HUBER,0,.01,.01).ravel();return np.array([vx,vy,x,y],float)
def dist(l,p):return np.abs((p[:,0]-l[2])*l[1]-(p[:,1]-l[3])*l[0])
def X(a,b):
    A=np.array([[a[0],-b[0]],[a[1],-b[1]]]);t=np.linalg.solve(A,np.array([b[2]-a[2],b[3]-a[3]]));return [a[2]+t[0]*a[0],a[3]+t[0]*a[1]]
while True:
    ok,f=cap.read()
    if not ok:break
    b,g,r=[c.astype(int) for c in cv2.split(f)];m=((g-np.maximum(r,b))>60).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(m);k=1+np.argmax(st[1:,4]);m=(lab==k).astype(np.uint8)
    c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea)
    hl=np.zeros_like(m);cv2.fillConvexPoly(hl,cv2.convexHull(c),1)      # the hull bridges the notch and most of a finger
    c=cv2.findContours(hl,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0][0][:,0,:].astype(float)
    if L is None:
        box=cv2.boxPoints(cv2.minAreaRect(c.astype(np.float32)));s=box.sum(1);tl=box[np.argmin(np.hypot(*(box-[c[:,0].min(),c[:,1].min()]).T))]
        i=[j for j in range(4) if np.allclose(box[j],tl)][0];box=np.roll(box,-i,0)
        if np.hypot(*(box[1]-box[0]))>np.hypot(*(box[3]-box[0])):box=box[[0,3,2,1]]
        L=[np.r_[(box[(j+1)%4]-box[j])/np.linalg.norm(box[(j+1)%4]-box[j]),box[j]] for j in range(4)];tol=40
    N=[]
    for it in range(4):
        N=[]
        for l in L:
            q=c[dist(l,c)<tol];N.append(fit(q) if len(q)>40 else l)
        L=N;tol=max(3,tol/2.5)
    tol=8
    Q.append([X(L[3],L[0]),X(L[0],L[1]),X(L[1],L[2]),X(L[2],L[3])])
Q=np.array(Q);K=np.hanning(9);K/=K.sum();P=np.pad(Q,((4,4),(0,0),(0,0)),'edge')
S=np.stack([np.stack([np.convolve(P[:,i,j],K,'valid') for j in range(2)],-1) for i in range(4)],1);np.save(out,S)
print(len(S),S[0].round(1).tolist(),S[-1].round(1).tolist(),'max shift',np.abs(S-S[0]).max().round(1),'jitter',np.abs(Q-S).max().round(2))
