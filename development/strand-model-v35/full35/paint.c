#include <math.h>
#include <stdint.h>
void paint(uint8_t *out, int width,int height, float ox,float oy,float scale,uint8_t *tex,int tw,int th,float *xy,float *uv,uint16_t *idx,int n,float opacity){
 for(int t=0;t<n;t+=3){
  float x[3],y[3],u[3],v[3];
  for(int j=0;j<3;j++){int k=idx[t+j]*2;x[j]=ox+scale*xy[k];y[j]=oy-scale*xy[k+1];u[j]=uv[k]*tw-.5;v[j]=(1-uv[k+1])*th-.5;}
  float ax=x[1]-x[0],ay=y[1]-y[0],bx=x[2]-x[0],by=y[2]-y[0],det=ax*by-ay*bx;
  if(fabs(det)<1e-7)continue;
  int left=fmax(0,floor(fmin(x[0],fmin(x[1],x[2])))),right=fmin(width,ceil(fmax(x[0],fmax(x[1],x[2]))));
  int top=fmax(0,floor(fmin(y[0],fmin(y[1],y[2])))),bottom=fmin(height,ceil(fmax(y[0],fmax(y[1],y[2]))));
  for(int j=top;j<bottom;j++)for(int i=left;i<right;i++){
   float dx=i+.5-x[0],dy=j+.5-y[0],b=(dx*by-dy*bx)/det,c=(ax*dy-ay*dx)/det,a=1-b-c;
   if(a<-.00001||b<-.00001||c<-.00001)continue;
   float U=u[0]*a+u[1]*b+u[2]*c,V=v[0]*a+v[1]*b+v[2]*c;
   int X=(int)U,Y=(int)V;if(X<0||Y<0||X+1>=tw||Y+1>=th)continue;
   float f=U-X,g=V-Y,alpha=0,rgb[3]={0};
   for(int z=0;z<4;z++){
    uint8_t *p=tex+4*((Y+(z>>1))*tw+X+(z&1));
    float w=(z&1?f:1-f)*(z&2?g:1-g)*p[3]*(opacity/255);
    alpha+=w;for(int l=0;l<3;l++)rgb[l]+=p[l]*w;
   }
   uint8_t *o=out+4*(j*width+i);
   if(alpha>0.001){for(int l=0;l<3;l++)o[l]=(uint8_t)fmin(255,rgb[l]/alpha);o[3]=(uint8_t)fmin(255,alpha*255+.5);}
  }
 }
}
void merge(uint8_t *out,int size,uint8_t *layers,int *order,int n){
 for(int j=0;j<n;j++){
 uint8_t *src=layers+order[j]*size*4;
 for(int i=0;i<size*4;i+=4){
 int a=src[i+3];if(!a)continue;
 for(int k=0;k<3;k++)out[i+k]=(a*src[i+k]+(255-a)*out[i+k]+127)/255;
 }}
}

void draw(uint8_t *out,uint8_t *tmp,int w,int h,float ox,float oy,float scale,uint8_t *tex,int tw,int th,float *xy,float *uv,uint16_t *idx,int n,float opacity,int count){
 int ax=w,ay=h,bx=0,by=0;
 for(int j=0;j<count;j++){
  float x=ox+scale*xy[2*j],y=oy-scale*xy[2*j+1];
  ax=fmin(ax,floor(x)-1);ay=fmin(ay,floor(y)-1);
  bx=fmax(bx,ceil(x)+1);by=fmax(by,ceil(y)+1);
 }
 ax=fmax(ax,0);ay=fmax(ay,0);bx=fmin(w,bx);by=fmin(h,by);
 int a=bx-ax,b=by-ay;if(a<=0||b<=0)return;
 __builtin_memset(tmp,0,4*a*b);
 paint(tmp,a,b,ox-ax,oy-ay,scale,tex,tw,th,xy,uv,idx,n,opacity);
 for(int j=0;j<b;j++)for(int i=0;i<a;i++){
 uint8_t *s=tmp+(j*a+i)*4,*d=out+((j+ay)*w+i+ax)*4;
 if(s[3])for(int k=0;k<3;k++)d[k]=(s[k]*s[3]+(255-s[3])*d[k]+127)/255;
 }
}
