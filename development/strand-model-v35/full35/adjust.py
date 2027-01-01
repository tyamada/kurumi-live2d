from pathlib import Path
import numpy as np
src=Path('../full34')
def smooth(x):
 x=np.clip(x,0,1);return x*x*(3-2*x)
t,v=np.mgrid[:19,:91]
direction=smooth(1-abs(v-45)/28)
A=direction*smooth(1-abs(t-6)/6)
B=direction*smooth((t-12)/6)
raiseHem={(0,0):[2,2],(1,0):[1.7,1],(0,1):[0,2],(0,2):[0,1],(0,9):[4,1],(1,9):[-.5,0],(2,9):[-.5,0]}
turnHem={(1,0):[1,0],(2,9):[1,0],(3,9):[1,0],(4,9):[1,0],(1,8):[-1,0],(0,0):[2.722,-.823],(0,1):[1.961,6.893],(0,2):[0,4],(0,3):[0,1],(1,9):[-3.564,0],(0,9):[1.212,-.04]}
for i in range(9):
 name='Pleat%02d.bin'%i
 q=np.fromfile(src/name,'>f4',offset=4).reshape(19,91,10,4,2).astype(float)
 for weight,delta in [(A,raiseHem),(B,turnHem)]:
  for j in range(5):
   a,b=[delta.get((j,k),[0,0]) for k in [i,i+1]]
   q[:,:,-1-j]+=6*weight[:,:,None,None]*np.linspace(a,b,4)
 with open(name,'wb') as f:
  np.array([80],'>i4').tofile(f);q.astype('>f4').tofile(f)
for n,x in [('L1.pivot',-.25),('L2.pivot',.25)]:
 q=np.loadtxt(src/n);q[:,0]+=6*x*A.ravel()
 np.savetxt(n,q,fmt='%.7f',delimiter='\t')
for filename in ['Sleeve.java','KurumiFull34.model3.json']:
 Path(filename.replace('Full34','Full35')).write_text((src/filename).read_text().replace('Full34','Full35'))
