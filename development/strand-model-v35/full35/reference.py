from render import *
import csv
def widths(im):
 b,g,r=im.astype(int).transpose(2,0,1)
 purple=(b-r>19)&(b-g>26)&(r-g>12)&(r<230)
 rows=[]
 for h in range(330,360):
  x=np.where(purple[h,140:320])[0]+140
  if len(x):rows.append((int(x[-1]-x[0]+1),h,int(x[0]),int(x[-1])))
 return max(rows)
with open('reference.csv','w') as f:
 w=csv.writer(f);w.writerow(['pose','angle','sourceColorWidth','coreColorWidth','delta','sourceY','coreY','sourceX0','sourceX1','coreX0','coreX1'])
 for n,t in [('idle-8',0),('raise',.5),('explain',1),('palm',1.5)]:
  for v in range(3):
   r.pose(dict(ParamView=v*45,ParamExplain=t))
   ref=widths(cv2.imread('../input/%s-%d.png'%(n,v)))
   pic=cv2.cvtColor(cv2.resize(paint(ids,230,310,1380,1860,3),(460,620),interpolation=cv2.INTER_AREA),cv2.COLOR_RGBA2BGR)
   cur=widths(pic)
   w.writerow([n,v*45,ref[0],cur[0],cur[0]-ref[0],ref[1],cur[1],*ref[2:],*cur[2:]])
