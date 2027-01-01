from original import *
def edges(im):
 b,g,red=im.astype(int).transpose(2,0,1)
 m=(b-red>19)&(b-g>26)&(red-g>12)&(red<230)
 return [(int(x[0])+140,int(x[-1])+140,int(np.ptp(x))+1) for row in m for x in [np.where(row)[0]]]
def sample(layer=ids):
 return edges(cv2.cvtColor(cv2.resize(paint(layer,230,345,540,90,3),(180,30),interpolation=3),cv2.COLOR_RGBA2BGR))
for n,t in [('raise',.5),('palm',1.5)]:
 r.pose(dict(ParamView=45,ParamExplain=t))
 orig=edges(cv2.imread('../input/'+n+'-1.png')[330:360,140:320])
 a=sample();b=sample([j for j in ids if r.ids[j].startswith('Pleat')])
 print(n)
 for i in range(10,30):print(i+330,*[','.join(map(str,x[i])) for x in [orig,a,b]])
 for k in [0,1,7,8]:
  p=np.fromfile('../full34/Pleat%02d.bin'%k,'>f4',offset=4).reshape(19,91,10,4,2)[int(t*12),45,-2:,::3,:]/6
  print(k,p.round(1).ravel())
