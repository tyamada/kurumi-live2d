from core_model import *
import numpy as np,cv2,subprocess
r=Model(CORE,Path('../full34/KurumiFull34.moc3'))
ptr=ct.POINTER
P=ct.c_void_p;I=ct.c_int;F=ct.c_float
uv=r.read('GetDrawableVertexUvs',ptr(ptr(F)))
ix=r.read('GetDrawableIndices',ptr(ptr(ct.c_ushort)));ni=r.read('GetDrawableIndexCounts',ptr(I))
texid=r.read('GetDrawableTextureIndices',ptr(I))
order=r.read('GetRenderOrders',ptr(I))
tex=[cv2.cvtColor(cv2.imread('../full34/texture_%d.png'%i,-1),cv2.COLOR_BGRA2RGBA) for i in range(4)]
lib=ct.CDLL('./fast.dylib')
lib.paint.argtypes=[P,I,I,F,F,F,P,I,I,P,P,P,I,F];lib.paint.restype=None
lib.merge.argtypes=[P,I,P,P,I];lib.merge.restype=None
lib.draw.argtypes=lib.paint.argtypes[:1]+[P]+lib.paint.argtypes[1:]+[I];lib.draw.restype=None
def paint(ids,x,y,w,h,s):
 out=np.full((h,w,4),255,np.uint8)
 layer=np.empty_like(out);idx=np.int32([0])
 for j in sorted(ids,key=lambda j:order[j]):
  lib.draw(out.ctypes.data,layer.ctypes.data,w,h,(230-x)*s+w/2,(310-y)*s+h/2,1000*s/6,tex[texid[j]].ctypes.data,2048,2048,r.positions[j],uv[j],ix[j],ni[j],r.opacity[j],r.counts[j])
 return out
ids=range(len(r.ids))
if __name__=='__main__':
 print(r.ids)
 images=[]
 for v in [0,45,90]:
  r.pose(dict(ParamView=v))
  im=paint(ids,220,250,580,520,2)
  images.append(cv2.resize(im,(406,364),interpolation=cv2.INTER_AREA))
 cv2.imwrite("preview.png",cv2.cvtColor(np.hstack(images),cv2.COLOR_RGBA2BGRA))
