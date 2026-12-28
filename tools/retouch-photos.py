import cv2,numpy as np
from scipy.interpolate import PchipInterpolator as P
from scipy.ndimage import gaussian_filter as G
c=cv2.imread('yellow_c.png')
c=cv2.fastNlMeansDenoisingColored(c,None,4,6,5,15)
S=2; H,W=c.shape[:2]
# --- outline
ys=[440,480,530,575,620,665,710,800,1000,1250,1500,1700,1742,1772,1800,1820,1829,1832]
xl=[402,335,268,235,211,195,186,184,187,191,195,203,222,255,312,385,455,513]
yy=np.arange(440,1833);L=P(ys,xl)(yy)
R=P([440,480,530,575,620,665,710,760,800,1000,1250,1500,1700,1742,1772,1800,1820,1829,1832],[632,697,762,795,818,834,843,846,845,839,833,828,822,804,772,716,642,570,514])(yy)
def poly(p):
  m=np.zeros((H*4,W*4),'u1');cv2.fillPoly(m,[(np.array(p)*4).astype(int)],255);return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA)/255.
def rr(x0,y0,x1,y1,r):
  t=np.linspace(0,np.pi/2,9);a=[(x0+r-r*np.cos(q),y0+r-r*np.sin(q)*.8) for q in t];b=[(x1-r+r*np.sin(q),y0+r-r*np.cos(q)*.8) for q in t]
  return a+b+[(x1,y1),(x0,y1)]
body=poly(list(zip(L,yy))+list(zip(R,yy))[::-1])
spray=np.maximum.reduce([poly(rr(428,82,606,240,14)),poly([(440,232),(596,232),(596,262),(440,262)]),poly(rr(401,253,633,444,16))])
# --- tone: white balance + black point (linear-ish)
f=c.astype('f4')[:,:,::-1]/255
lo=np.array([.17,.13,.09]);hi=np.array([.86,.80,.735])
g=np.clip((f-lo)/(hi-lo),.004,1.25)
# --- liquid density from red/blue ratio (independent of light)
txt=cv2.dilate(((f.mean(2)<.40)&(body>.5)).astype('u1'),np.ones((13,13)));txt[:900]=0
q=np.log(g[...,0]/g[...,2]).astype('f4')
qs=cv2.resize(q,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);ts=(cv2.resize(txt,(qs.shape[1],qs.shape[0]))>0).astype('u1')
bs=(cv2.resize(body.astype('f4'),(qs.shape[1],qs.shape[0]))<.97).astype('u1')
qn=cv2.inpaint(np.clip((qs+.5)*100,0,255).astype('u1'),((ts|cv2.dilate(bs,np.ones((3,3))))).astype('u1'),7,cv2.INPAINT_TELEA)/100.-.5
q=cv2.resize(G(qn,2.2).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC)
base=np.percentile(q[470:600,420:610],20);liq=np.percentile(q[1000:1500,350:680],60)
D=np.clip((q-base)/(liq-base),0,1.15)
print('base',base,'liq',liq)
# absorption of the photographed yellow, per channel
sh=g[520:640,430:600].reshape(-1,3).mean(0);li=np.median(g[1250:1500,380:650].reshape(-1,3),0);print(sh,li)
ay=-np.log(np.clip(li/sh,.02,1.2))
yy2,xx=np.mgrid[0:H,0:W]
TINT={'yellow':(.98,.83,.38),'pale':(.98,.98,.76),'amber':(1.0,.56,.17),'rose':(.95,.57,.47),'blue':(.22,.62,1.0),'smoke':(.17,.155,.165)}
# --- cap from the capped-bottle photo
rc=cv2.imread('rose_c.png');rc=cv2.fastNlMeansDenoisingColored(rc,None,8,8,7,21)
sm=np.zeros(rc.shape[:2],'u1');sm[415:500,335:435]=1;rc=cv2.inpaint(rc,sm,9,cv2.INPAINT_TELEA)
ch,cw=rc.shape[:2]
cm=np.zeros((ch*4,cw*4),'u1');t=np.linspace(0,np.pi,60)
top=[(421.5-203*np.cos(a),104-36*np.sin(a)**.55) for a in t]
bot=[(414+202*np.cos(a),556-8*np.sin(a)) for a in t]
cv2.fillPoly(cm,[(np.array(top+bot)*4).astype(int)],255);cm=cv2.resize(cm,(cw,ch),interpolation=cv2.INTER_AREA)/255.
cf=rc.astype('f4')[:,:,::-1]/255;cl=cf.mean(2,keepdims=True)
cf=np.clip((cl*.9+cf*.1-.24)*1.15,0.02,1)**1.15*np.array([1.,.98,.95])
k=.845;M=np.float32([[k,0,517-k*417],[0,k,470-k*556]])
OH,OW,OX,OY=2000,1240,103,60   # canvas padding
def pad(a): 
  o=np.zeros((OH,OW)+a.shape[2:],'f4');o[OY:OY+H,OX:OX+W]=a[:OH-OY];return o
M2=M.copy();M2[0,2]+=OX;M2[1,2]+=OY
capA=cv2.warpAffine(cm.astype('f4'),M2,(OW,OH),flags=cv2.INTER_AREA);capC=cv2.warpAffine(cf.astype('f4'),M2,(OW,OH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def make(n,capped):
  a=-np.log(np.array(TINT[n]));o=g*np.exp(-D[...,None]*(a-ay))
  if n=='smoke':o+=.012
  o=o*(1+(.0 if n=='smoke' else .20)*np.clip(D,0,1)[...,None])*(1-.10*np.clip(1-D,0,1)[...,None])
  # neutralise the empty glass, keep faint tint of the juice
  lum=o.mean(2,keepdims=True);o=o*.88+lum*.12
  # studio light: soft edge falloff + strip light on the left
  w=(R-L)/2;cx=(R+L)/2;u=np.zeros((H,W),'f4');u[440:1833]=(xx[440:1833]-cx[:,None])/np.maximum(w[:,None],1)
  edge=1-.20*np.clip(np.abs(u),0,1)**7
  strip=np.exp(-((u+.70)/.07)**2)*G(((yy2>640)&(yy2<1640)).astype('f4'),50)*.13+np.exp(-((u-.78)/.045)**2)*G(((yy2>680)&(yy2<1600)).astype('f4'),50)*.07
  o=o*edge[...,None]; o=o+strip[...,None]*(1-o)
  o=np.clip(o,0,1)**.92
  # sprayer: gold, more contrast
  sp=np.clip((f-np.array([.22,.19,.15]))/np.array([.68,.66,.62]),0,1)**1.05*np.array([1.0,.93,.80])
  o=o*(1-spray[...,None])+sp*spray[...,None]
  A=pad(np.maximum(body,spray).astype('f4'));C=pad(o.astype('f4'))
  if capped:
    keep=np.ones(OH);keep=(np.arange(OH)>=OY+438)[:,None]
    A=A*keep
    # cap shadow on shoulder
    shd=G(np.roll(capA,16,0),12)*(1-capA)*.38;C=C*(1-shd[...,None])
    C=C*(1-capA[...,None])+capC*capA[...,None];A=np.maximum(A,capA)
  # sharpen
  C=np.clip(C+(C-G(C,(1.6,1.6,0)))*.6,0,1)
  # ground shadow
  Y,X=np.mgrid[0:OH,0:OW];by=OY+1822;bx=OX+513
  s1=np.exp(-(((X-bx)/285.)**2)**2-((Y-by)/13.)**2)*.62
  s2=np.exp(-((X-bx-60)/380.)**2*1.4-((Y-by-8)/34.)**2)*.26
  s=1-(1-s1)*(1-s2)
  OA=A+s*(1-A);col=C*(A/np.maximum(OA,1e-4))[...,None]+np.array([.13,.09,.05])*((s*(1-A))/np.maximum(OA,1e-4))[...,None]
  r=np.dstack([col[:,:,::-1],OA]);r=cv2.resize(r,(OW*3//4,OH*3//4),interpolation=cv2.INTER_AREA)
  return (np.clip(r,0,1)*255+.5).astype('u1')
import os
os.makedirs('img',exist_ok=True);sheet=[]
for n in TINT:
  for cp in(1,0):
    r=make(n,cp);cv2.imwrite(f'img/{n}{"" if cp else "-open"}.webp',r,[cv2.IMWRITE_WEBP_QUALITY,88])
    if cp or n in('yellow','blue','smoke'):
      al=r[...,3:]/255.;sheet.append(cv2.resize((r[...,:3]*al+np.array([221,233,241])*(1-al)).astype('u1'),(465,750),interpolation=cv2.INTER_AREA))
    if n=='amber' and cp: cv2.imwrite('big.png',(r[...,:3]*al+np.array([221,233,241])*(1-al)).astype('u1'))
cv2.imwrite('sheet.png',np.vstack([np.hstack(sheet[:5]),np.hstack((sheet[5:]+[sheet[0]])[:5])]))
