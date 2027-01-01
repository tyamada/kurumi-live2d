from render import *
from evaluate import value
import csv
prev=Model(CORE,Path('../full34/KurumiFull34.moc3'))
def vertices(model,name):
 j=model.ids.index(name)
 return np.ctypeslib.as_array(model.positions[j],shape=(2*model.counts[j],))
def arr(m,names):return [vertices(m,n) for n in names]
old=[n for n in prev.ids if not n.startswith(("LIndex","LMiddle","Pleat"))]
assert r.ids==prev.ids
aa=arr(r,r.ids);bb=arr(prev,old);cc=arr(r,old);feet=arr(r,['LeftShoe','RightShoe'])
def mask(n):
 j=r.ids.index(n);a=np.zeros((160,380,4),np.uint8)
 lib.paint(a.ctypes.data,380,160,180,-450,2000/6,tex[texid[j]].ctypes.data,2048,2048,r.positions[j],uv[j],ix[j],ni[j],r.opacity[j])
 return a[:,:,3]>127
with open('checks.csv','w') as f:
 w=csv.writer(f);w.writerow(['view','shoeVertexDriftPx','returnPx','unchangedVs34Px','independentErrPx','minCurlPx','LeftSoleY','RightSoleY','soleMaskChange'])
 for v in range(91):
  drift=dif=other=0;resp=1e6;sole=['',''];change=''
  for i in range(130):
   d=dict(ParamView=v,ParamExplain=value(i/30))
   r.pose(d)
   if i==0:start=np.concatenate(aa);base=np.concatenate(feet)
   drift=max(drift,abs(np.concatenate(feet)-base).max())
   if v%45==0:
    masks=np.stack([mask(n+'Shoe') for n in ['Left','Right']])
    if i==0:orig=masks;sole=[535+(np.where(m)[0].max()+1)/2 for m in masks];change=0
    change=max(change,np.count_nonzero(masks!=orig))
  ret=abs(start-np.concatenate(aa)).max()
  for t in np.arange(19)/12:
   d=dict(ParamView=v,ParamExplain=t);prev.pose(d);r.pose(d)
   dif=max(dif,abs(np.concatenate(cc)-np.concatenate(bb)).max())
  for t in [0,.5,1,1.5]:
   d=dict(ParamView=v,ParamExplain=t);r.pose(d);base=np.concatenate(aa)
   for n in r.parameters:
    if 'Curl' not in n:continue
    r.pose({**d,n:1});delta=abs(np.concatenate(aa)-base)
    j=r.ids.index(n[5]+n[10:]+'0Ink');lo=sum(map(len,aa[:j]));hi=sum(map(len,aa[:j+6]))
    other=max(other,delta[:lo].max(),delta[hi:].max(initial=0));resp=min(resp,delta[lo:hi].max())
  w.writerow([v,*[float(x)*1000/6 for x in (drift,ret,dif,other,resp)],*sole,change])
a=np.genfromtxt('checks.csv',delimiter=',',skip_header=1);print(np.nanmax(a,0),np.nanmin(a,0))
