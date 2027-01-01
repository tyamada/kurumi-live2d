import numpy as np, csv
from evaluate import value
import render,original
def coordinates(m):
 return {n:np.ctypeslib.as_array(m.r.positions[j],shape=(2*m.r.counts[j],)).reshape(-1,2) for j,n in enumerate(m.r.ids)}
a,b=coordinates(render),coordinates(original)
hand=('LThumb','LIndex','LMiddle','LRing','LLittle','LPalm')
plate=[n for n in a if n.startswith('Pleat')]
with open('trajectory.csv','w') as f:
 w=csv.writer(f);w.writerow(['frame','sec','param','inFront','wristClockPalmDelta','fingerShift','fingerRelativeDelta','shoeDelta','minOrientationRatio'])
 for i in range(130):
  t=value(i/30)
  for m in [render,original]:m.r.pose(dict(ParamView=45,ParamExplain=t))
  front=min(render.order[j] for j,n in enumerate(render.r.ids) if n.startswith(hand))>max(render.order[j] for j,n in enumerate(render.r.ids) if n in plate)
  delta={n:(a[n]-b[n])*1000/6 for n in a}
  def diff(names):return max(abs(delta[n]).max() for n in names)
  ratio=[]
  for n in plate:
   j=render.r.ids.index(n);ix=np.ctypeslib.as_array(render.ix[j],shape=(render.ni[j],)).reshape(-1,3)
   def area(q):
    p=q[n][ix];d=p[:,1]-p[:,0];e=p[:,2]-p[:,0];return d[:,0]*e[:,1]-e[:,0]*d[:,1]
   ratio.append(np.min(area(a)/area(b)))
  w.writerow([i,i/30,t,int(front),diff(['LDial','LBand','LPalm','LLForearm']),diff([n for n in a if n.startswith(hand)]),max(np.ptp(delta[n],axis=0).max() for n in a if n.startswith(hand)),diff(['RightShoe','LeftShoe']),min(ratio)])
a=np.loadtxt('trajectory.csv',delimiter=',',skiprows=1);print(a.min(0),a.max(0))
