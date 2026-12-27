// Full-resolution software fallback. Build with tools/build-pixels.sh.
// Preserve the JS renderer's round-to-float at stored intermediates only.
// Inputs always point to internal, locally generated typed arrays.
typedef unsigned int u32;
typedef unsigned short u16;
typedef unsigned char u8;
#define API(n) __attribute__((export_name(#n)))
static inline int lo(int a,int b){return a<b?a:b;}
static inline int hi(int a,int b){return a>b?a:b;}
static inline double small(double a,double b){return a<b?a:b;}
static inline double large(double a,double b){return a>b?a:b;}
static inline u8 channel(double x){
 return (u8)__builtin_nearbyint(large(0,small(255,x)));
}
typedef struct {
 float x,y,q,L;
 int tx,ty;
 double proj;
} Vertex;
typedef struct {float x,y,q;} Screen;
static inline double light(Vertex *v, int i, const float *norm, const float *mix,const u32 *keys){
 if(v->L)return v->L;
 const float *m=mix+keys[i];
 double a=norm[i*3],b=norm[i*3+1],c=norm[i*3+2];
 double x=a*m[0]+b*m[3]+c*m[6],y=a*m[1]+b*m[4]+c*m[7],z=a*m[2]+b*m[5]+c*m[8];
 double length=__builtin_sqrt(x*x+y*y+z*z);
 v->L=.764+(.38*large(0,-.48*x+.72*y+.52*z)+.22*large(0,.38*x+.53*y-.8*z))/(length?length:1);
 return v->L;
}
// A tag for the open interval between consecutive pixel centres. Vertices
// on an integer are tagged separately to keep the original inclusive edges.
static inline int tag(double x,int id){
 double a=__builtin_floor(x);
 return a==x?0x10000000+id:(int)a;
}
API(skin) void skin(Vertex *o,const float *p,const float *bone,const float *weight,const u8 *joint,
 const u32 *rows,const u32 *keys,float *mix,int nr,int nv,const double *m,double w,double h){
 for(int i=0;i<nr;i++){
  int k=rows[i];float *out=mix+i*12;
  const float *src=bone+joint[k]*16;
  for(int a=0,b=0;a<16;a+=4,b+=3)for(int c=0;c<3;c++)out[b+c]=src[a+c]*weight[k];
  for(int n=k+1;n<k+4&&weight[n];n++){
   src=bone+joint[n]*16;
   for(int a=0,b=0;a<16;a+=4,b+=3)for(int c=0;c<3;c++)
    out[b+c]=(double)out[b+c]+(double)src[a+c]*weight[n];
  }
 }
 for(int i=0;i<nv;i++,o++,p+=3){
  const float *t=mix+keys[i];
  double a=p[0],b=p[1],c=p[2];
  double x=a*t[0]+b*t[3]+c*t[6]+t[9],y=a*t[1]+b*t[4]+c*t[7]+t[10],z=a*t[2]+b*t[5]+c*t[8]+t[11];
  double q=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
  o->proj=q;o->q=q;o->L=0;
  o->x=(1+q*(m[0]*x+m[4]*y+m[8]*z+m[12]))*w;
  o->y=(1-q*(m[1]*x+m[5]*y+m[9]*z+m[13]))*h;
  o->tx=tag(o->x,i);o->ty=tag(o->y,i);
 }
}
#define SETUP \
 double ax=a->x,bx=b->x,cx=c->x; \
 int l=hi(0,(int)__builtin_ceil(small(ax,small(bx,cx)))),r=lo(W-1,(int)__builtin_floor(large(ax,large(bx,cx)))); \
 if(l>r)continue; \
 double ay=a->y,by=b->y,cy=c->y; \
 int t=hi(0,(int)__builtin_ceil(small(ay,small(by,cy)))),bt=lo(H-1,(int)__builtin_floor(large(ay,large(by,cy)))); \
 if(t>bt)continue; \
 double qa=a->q,qb=b->q,qc=c->q; \
 if(qa<=0||qb<=0||qc<=0)continue; \
 double det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(__builtin_fabs(det)<1e-7)continue; \
 double ua=(by-cy)/det,va=(cx-bx)/det,ub=(cy-ay)/det,vb=(ax-cx)/det;
#define SAMPLES \
 for(int y=t;y<=bt;y++){ \
  double U=ua*(l-cx)+va*(y-cy),V=ub*(l-cx)+vb*(y-cy);int pos=y*W+l; \
  for(int x=l;x<=r;x++,pos++,U+=ua,V+=ub){ \
   double K=1-U-V; if(U<-.0001||V<-.0001||K<-.0001)continue; \
   double q=U*qa+V*qb+K*qc;
API(triangles) int triangles(Vertex *v,const u16 *idx,int ni,const float *norm,const float *uv,const float *parts,
 const float *mix,const u32 *keys,int W,int H,int tw,int th,int actor,u32 *slot,double *out,int count,int limit){
 for(int k=0;k<ni;k+=3){
  int i=idx[k],j=idx[k+1],h=idx[k+2];
  Vertex *a=v+i,*b=v+j,*c=v+h;
  if((a->tx==b->tx&&a->tx==c->tx)||(a->ty==b->ty&&a->ty==c->ty))continue;
  SETUP
  SAMPLES
   int ptr=slot[pos];
   if(ptr){if(q<(float)out[ptr+2])continue;}
   else{if(count>=limit)return -1;ptr=slot[pos]=1+count++*4;out[ptr]=pos;}
   double s=(float)(uv[2*i]*a->proj)*U+(float)(uv[2*j]*b->proj)*V+(float)(uv[2*h]*c->proj)*K;
   double f=(float)(uv[2*i+1]*a->proj)*U+(float)(uv[2*j+1]*b->proj)*V+(float)(uv[2*h+1]*c->proj)*K;
   int X=(int)__builtin_floor((tw-1)*s/q+.5),Y=(int)__builtin_floor((th-1)*f/q+.5);
   out[ptr+1]=((Y*tw+X)<<7)|(actor<<4)|(int)parts[i];out[ptr+2]=q;
   out[ptr+3]=light(a,i,norm,mix,keys)*U+light(b,j,norm,mix,keys)*V+light(c,h,norm,mix,keys)*K;
  }}
 }
 return count;
}
API(resetSlots) void resetSlots(u32 *slot,const double *out,int n){
 for(int i=1;i<=4*n;i+=4)slot[(int)out[i]]=0;
}
API(scenery) void scenery(const float *xyz, const float *col,const u16 *idx,int ni,int nv,int count,
 const double *m,int W,int H,double cam,int back,float *depth,u8 *pix,Screen *p){
 for(int obj=0;obj<count;obj++,col+=4,xyz+=nv*4){
  double z0=col[3];
  if(back?(z0<cam-2||z0>cam+55):(z0>cam+3||z0<cam-70))continue;
  int mask=31;
  for(int k=0;k<nv;k++){
   double x=xyz[k*4],y=xyz[k*4+1],z=xyz[k*4+2],q=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
   double X=(.5+.5*q*(m[0]*x+m[4]*y+m[8]*z+m[12]))*W,Y=(.5-.5*q*(m[1]*x+m[5]*y+m[9]*z+m[13]))*H;
   p[k]=(Screen){X,Y,q};
   mask&=(X<0?1:X>=W?2:0)|(Y<0?4:Y>=H?8:0)|(q<=0?16:0);
  }
  if(mask)continue;
  for(int k=0;k<ni;k+=3){
   int ia=idx[k],ib=idx[k+1],ic=idx[k+2];
   const Screen *a=p+ia,*b=p+ib,*c=p+ic;
   SETUP
   double A=xyz[4*ia+3],D=xyz[4*ib+3]-A,E=xyz[4*ic+3]-A;
   SAMPLES
    if(depth[pos]>q)continue;
    depth[pos]=q;
    double fog=q>.052632?0:small(.82,large(0,(1/q-19)/62)),L=(A+V*D+K*E)*(1-fog);
    u8 *rgb=pix+4*pos;
    rgb[0]=channel(col[0]*L+fog*197);rgb[1]=channel(col[1]*L+fog*213);rgb[2]=channel(col[2]*L+fog*200);rgb[3]=255;
   }}
  }
 }
}
