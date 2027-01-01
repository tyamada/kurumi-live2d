import original as before,render as after
import cv2,numpy as np,subprocess,csv
from evaluate import value
bg=[cv2.imread('title%d.png'%i) for i in range(3)]
def render(m,t,group='all',x=230,y=300,w=168,h=200,s=6):
 m.r.pose(dict(ParamView=45,ParamExplain=t))
 ids=[j for j in m.ids if group=='all' or m.r.ids[j].startswith(group)]
 return cv2.cvtColor(m.paint(ids,x,y,w*s,h*s,s),cv2.COLOR_RGBA2BGR)
def masks(a):
 b,g,r=a.astype(int).transpose(2,0,1)
 return (b-r>19)&(b-g>26)&(r-g>12)&(r<230),(g>r+18)&(g>b+8)
def resize(a,w,h):return cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
def measure(a):
 mask=masks(a)[0]
 return max((int(np.ptp(x)+1),y+200,int(x.min()+146),int(x.max()+146)) for y in range(130,160) if len(x:=np.where(mask[y])[0]))
def overlay(im,ref,color):
 base=resize(ref,516,600)
 for z in masks(resize(im,516,600)):
  z[:70]=0;z[532:]=0
  ct,_=cv2.findContours(z.astype('uint8'),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
  for c in ct:
   if cv2.contourArea(c)>100:cv2.drawContours(base,[c],-1,color,2,cv2.LINE_AA)
 return base
def guide(a,y,col):
 for x in range(0,a.shape[1],15):
  cv2.line(a,(x,y),(x+8,y),(255,255,255),3,cv2.LINE_AA)
  cv2.line(a,(x,y),(x+8,y),col,1,cv2.LINE_AA)
def band(canvas,j,im,data,srcY,color):
 top=200+200*j
 pic=resize(im,516,144)
 guide(pic,round((srcY-326+.5)*3), (74,46,21))
 width,y,l,r=data
 y=round((y-326+.5)*3)
 for x in (l,r):cv2.circle(pic,(round((x-140+.5)*516/180),y),5,(255,255,255),-1,cv2.LINE_AA);cv2.circle(pic,(round((x-140+.5)*516/180),y),4,color,-1,cv2.LINE_AA)
 cv2.putText(canvas,'W %d    Y %d'%data[:2],(1280,top-12),cv2.FONT_HERSHEY_SIMPLEX,.76,color,2,cv2.LINE_AA)
 canvas[top:top+144,1096:1612]=pic
def sheet(k,t):
 bg0=bg[k].copy()
 if k:
  source=cv2.imread('../input/'+['','raise','palm'][k]+'-1.png')
  sy=measure(source[200:400,146:314])[1]
  band(bg0,0,source[326:374,140:320],measure(source[200:400,146:314]),sy,(70,44,21))
 for j,m in enumerate([before,after]):
  if k:
   col=[(50,45,233),(150,154,0)][j]
   pic=render(m,t,('Pleat','Waistband','LPalm','LThumb','LIndex','LMiddle','LRing','LLittle','LDial','LBand','RThumb','RIndex','RMiddle','RRing','RLittle','RPalm','RForearm','LLForearm'),x=238,w=192,h=224)
   panel=overlay(pic,source[188:412,142:334],col)
   data=measure(resize(render(m,t,s=3),168,200))
   guide(panel,round((sy-188+.5)*600/224),(70,44,21))
   y=round((data[1]-188+.5)*600/224)
   for x in data[2:]:
    cx=round((x-142+.5)*516/192);cv2.circle(panel,(cx,y),6,(255,255,255),-1,cv2.LINE_AA);cv2.circle(panel,(cx,y),4,col,-1,cv2.LINE_AA)
   band(bg0,j+1,render(m,t,x=230,y=350,w=180,h=48),data,sy,col)
  else:panel=resize(render(m,t,x=238,w=192,h=224,s=4),516,600)
  bg0[157:757,24+536*j:540+536*j]=panel
 if not k:bg0[157:757,1096:1612]=render(after,t,x=292,y=322,w=86,h=100)
 return bg0
with open('occlusion.csv','w') as f:
 w=csv.writer(f);w.writerow(['pose','model','layer','width','y','left','right'])
 for k,(name,t) in enumerate([('raise',.5),('palm',1.5)],1):
  ref=cv2.imread('../input/'+name+'-1.png')[200:400,146:314]
  w.writerow([name,'source','visible',*measure(ref)])
  for m,j in [(before,34),(after,35)]:
   for grp in ['Pleat','all']:
    im=resize(render(m,t,grp,s=3),168,200)
    w.writerow([name,j,grp,*measure(im)])
  cv2.imwrite(name+'-compare.png',sheet(k,t))
q=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pixel_format bgr24 -s 1620x862 -r 30 -i - -c:v libx264 -crf 14 -preset veryfast -pix_fmt yuv420p -movflags +faststart KurumiFull35.mp4'.split(),stdin=subprocess.PIPE)
for i in range(130):
 bg0=sheet(0,value(i/30));bg0[840:847,24:24+int(1572*i/129)]=(145,132,6)
 q.stdin.write(bg0.tobytes())
for k,t in [(1,.5),(2,1.5)]:
 data=sheet(k,t).tobytes()
 for i in range(90):q.stdin.write(data)
q.stdin.close();assert q.wait()==0
