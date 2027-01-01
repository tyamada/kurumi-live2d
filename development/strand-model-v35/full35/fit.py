from render import *
from evaluate import value
import csv
def mask(name):
 j=r.ids.index(name);im=np.zeros((400,440,4),np.uint8)
 lib.paint(im.ctypes.data,440,400,200,200,2000/6,tex[texid[j]].ctypes.data,2048,2048,r.positions[j],uv[j],ix[j],ni[j],r.opacity[j])
 return im[:,:,3]>127
def measure(m):
 y,x=np.where(m); w=x.ptp() if hasattr(x,'ptp') else np.ptp(x)
 return [130+x.min()/2,130+(x.max()+1)/2,(w+1)/2,210+y.min()/2,210+(y.max()+1)/2,(y.max()-y.min()+1)/2]
with open('skirt.csv','w') as f:
 w=csv.writer(f);w.writerow(['angle','frame','param','left','right','span','top','bottom','height','waistDeg','shirtOverlapArea','beltOverlapMin','connectedComponents'])
 names=['Pleat%02d'%i for i in range(9)]
 for v in [0,45,90]:
  for frame in range(130):
   t=value(frame/30);r.pose(dict(ParamView=v,ParamExplain=t))
   belt=mask('Waistband');shirt=mask('LShirt');p=[mask(n) for n in names]
   b=np.logical_or.reduce([belt]+p)
   y,x=np.where(belt);angle=np.degrees(np.arctan(np.polyfit(x,y,1)[0]))
   w.writerow([v,frame,t,*measure(b),round(angle,2),(shirt&belt).sum()/4,min((m&belt).sum()/4 for m in p),cv2.connectedComponents(b.astype('uint8'))[0]-1])
a=np.loadtxt('skirt.csv',delimiter=',',skiprows=1);print(a.min(0),a.max(0));print(a[[0,46,130,176,260,306],:10])
