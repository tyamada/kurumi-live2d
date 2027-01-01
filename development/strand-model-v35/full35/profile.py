import numpy as np,cv2,csv,original,render
def sample(m,grp):
 ids=[j for j in m.ids if grp=='all' or m.r.ids[j].startswith(grp)]
 return cv2.cvtColor(cv2.resize(m.paint(ids,230,345,540,90,3),(180,30),interpolation=cv2.INTER_AREA),cv2.COLOR_RGBA2BGR)
def rows(im):
 b,g,r=im.astype(int).transpose(2,0,1)
 for k,row in enumerate((b-r>19)&(b-g>26)&(r-g>12)&(r<230)):
  x=np.where(row)[0]+140
  yield (330+k,x[0],x[-1],int(np.ptp(x))+1)
def alpha(m,grp):
 a=np.zeros((240,270),bool)
 for j,n in enumerate(m.r.ids):
  if not n.startswith(grp):continue
  buf=np.zeros((240,270,4),np.uint8)
  m.lib.paint(buf.ctypes.data,270,240,-60,60,500,m.tex[m.texid[j]].ctypes.data,2048,2048,m.r.positions[j],m.uv[j],m.ix[j],m.ni[j],m.r.opacity[j])
  a|=buf[:,:,3]>127
 return a
with open('profile.csv','w') as f,open('overlap.csv','w') as g:
 w=csv.writer(f);w.writerow(['pose','version','y','left','right','width'])
 h=csv.writer(g);h.writerow(['pose','version','occludedPixelArea','inFront'])
 for n,t in [('raise',.5),('palm',1.5)]:
  for ver,m in [('ref',None),('34',original),('35',render)]:
   if m:
    m.r.pose(dict(ParamView=45,ParamExplain=t))
    hand=('LThumb','LIndex','LMiddle','LRing','LLittle','LPalm')
    above=min(m.order[j] for j,nm in enumerate(m.r.ids) if nm.startswith(hand))>max(m.order[j] for j,nm in enumerate(m.r.ids) if nm.startswith('Pleat'))
    h.writerow([n,ver,np.count_nonzero(alpha(m,'Pleat')&alpha(m,hand))/9,above])
    im=sample(m,'all')
   else:im=cv2.imread('../input/'+n+'-1.png')[330:360,140:320]
   a=list(rows(im));w.writerows([[n,ver,*r] for r in a]);print(n,ver,[r for r in a if r[3]==max(q[3] for q in a)])
