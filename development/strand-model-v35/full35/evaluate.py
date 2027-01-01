import json
from pathlib import Path
m=json.loads(Path('Explain.motion3.json').read_text())
seg=m['Curves'][0]['Segments']
assert m['Curves'][0]['Id']=='ParamExplain' and len(seg)==2+m['Meta']['TotalSegmentCount']*7
def value(t):
 a,x=seg[:2]
 for i in range(2,len(seg),7):
  typ,b,y,c,z,d,end=seg[i:i+7]
  assert typ==1 and abs(3*(b-a)-(d-a))<1e-6 and abs(3*(d-c)-(d-a))<1e-6
  if t<=d:
   u=(t-a)/(d-a)
   return round((1-u)**3*x+3*(1-u)**2*u*y+3*(1-u)*u*u*z+u**3*end,7)
  a,x=d,end
 return x
