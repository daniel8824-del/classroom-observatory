// 나무를 가지 하나, 잎 하나까지 세워 놓고 옆에서 찍는다. 지어낸 모양이며 실제 어느 나무의 사진이 아니다.
// 출력: 칸마다 512x512, 채널: 덮임, 왼쪽 빛, 앞쪽 빛, 오른쪽 빛, 하늘빛 (gcc -O3 -fopenmp t.c -lm)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#define S 2048
#define Q 4
#define O 512
#define G 160
typedef struct{float x,y,z;}V;
static unsigned long long sd;static float U(){sd=sd*6364136223846793005ULL+1442695040888963407ULL;return (sd>>40)/16777216.f;}static float N(){return (U()+U()+U()+U()-2)*1.0f;}
static V v(float x,float y,float z){V a={x,y,z};return a;}static V ad(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static V mu(V a,float k){return v(a.x*k,a.y*k,a.z*k);}static float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V nm(V a){float l=sqrtf(dt(a,a))+1e-9f;return mu(a,1/l);}static V cr(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static float ds(V a,V b){V d=ad(a,mu(b,-1));return sqrtf(dt(d,d));}
static float zb[S*S];static V nb[S*S];static unsigned char kb[S*S];static float gr[G*G*G];
// 좌표: 나무 키 1, 가로 -.5~.5, 세로 0~1. z는 보는 쪽
static void vox(V p,float m){int i=(p.x+.5f)*G,j=p.y*G,k=(p.z+.5f)*G;if(i<0||j<0||k<0||i>=G||j>=G||k>=G)return;gr[(j*G+k)*G+i]+=m;}
static void put(int x,int y,float z,V n,int k){if(x<0||y<0||x>=S||y>=S)return;int i=y*S+x;if(z>zb[i]){zb[i]=z;nb[i]=n;kb[i]=k;}}
static void rod(V a,V b,float r0,float r1){float L=ds(a,b);int n=L*S+2;V d=nm(ad(b,mu(a,-1)));V sx=nm(cr(d,v(0,0,1)));for(int i=0;i<=n;i++){float t=i/(float)n,r=r0+(r1-r0)*t;V p=ad(a,mu(ad(b,mu(a,-1)),t));float R=r*S;if(R<.35f){if(U()<R/.35f)put((p.x+.5f)*S,(1-p.y)*S,p.z,v(0,.4f,.9f),1);}else{int m=R+1;for(int q=-m;q<=m;q++){float f=q/(R+.5f);if(fabsf(f)>1)continue;float w=sqrtf(1-f*f);put((p.x+sx.x*q/S+.5f)*S,(1-p.y-sx.y*q/S)*S,p.z+w*r,nm(ad(mu(sx,f),v(0,0,w))),1);}}
 if(i%6==0)vox(p,r*r*3.14f*(6.f/S)*3e5f*1.0f);}}
static void line(V a,V b,V n,int w){float L=ds(a,b);int m=L*S+1;for(int i=0;i<=m;i++){V p=ad(a,mu(ad(b,mu(a,-1)),i/(float)m));int x=(p.x+.5f)*S,y=(1-p.y)*S;put(x,y,p.z,n,2);if(w)put(x+1,y,p.z,n,2),put(x,y+1,p.z,n,2),put(x+1,y+1,p.z,n,2);}}
static float DN=1;
// 바늘잎 다발
static void tuft(V p,V d,float L,int n){d=nm(d);V a=nm(cr(d,fabsf(d.y)<.9f?v(0,1,0):v(1,0,0))),b=cr(d,a);for(int i=0;i<n;i++){float t=U()*6.283f,s=.35f+.75f*U();V e=nm(ad(mu(d,1),ad(mu(a,cosf(t)*s*1.25f),mu(b,sinf(t)*s*1.25f))));V o=ad(p,mu(d,-U()*L*.7f));V q=ad(o,mu(e,L*(.7f+.4f*U())));line(o,q,nm(ad(mu(e,.6f),v(0,.55f,0))),0);}vox(p,DN*n);vox(ad(p,mu(d,L*.5f)),DN*n);}
static V jit(V d,float k){return nm(ad(d,v(N()*k,N()*k,N()*k)));}
static void pine(int id){sd=9001+id*7717;float lean=N()*.13f,la=U()*6.28f,b1=.03f+.035f*U(),ph=U()*6.28f,ph2=U()*6.28f;float base=.40f+.16f*U();
 #define TR(u) v((lean*(u)*cosf(la)+b1*(sinf((u)*5.2f+ph)-sinf(ph)))*1.f,(u)*.875f,(lean*(u)*sinf(la)+b1*(sinf((u)*4.4f+ph2)-sinf(ph2))))
 float r0=.0115f+.003f*U();V p=TR(0);for(int i=1;i<=60;i++){float u=i/60.f;V q=TR(u);rod(p,q,r0*(1-.88f*powf(u-1/60.f,1.15f)),r0*(1-.88f*powf(u,1.15f)));p=q;}
 int nb_=21+U()*8;float az=U()*6.28f;for(int j=0;j<nb_;j++){float f=(j+U()*.6f)/nb_,u=base+(.985f-base)*powf(f,.85f);az+=2.4f+N()*.5f;
  if(U()<.10f&&f<.8f)continue;float prof=powf(sinf(3.1416f*(.16f+.80f*(1-f)*.86f)),.8f);float L=(.055f+.225f*prof)*(.6f+.65f*U());if(f<.15f)L*=.75f;V a=TR(u);float up=.05f+.55f*f+N()*.15f;V d=nm(v(cosf(az),up,sinf(az)));int sg=14;float r=r0*.36f*(L/.25f);V q=a;V pr=d;
  for(int s=1;s<=sg;s++){float t=s/(float)sg;pr=nm(ad(pr,v(N()*.16f,(t<.55f?-.045f:.10f)+N()*.10f,N()*.16f)));V n=ad(q,mu(pr,L/sg));rod(q,n,r*(1.05f-t),r*(1.0f-t*.95f)+.0004f);
   if(t>.28f){int m=1+(U()<.7f);for(int k=0;k<m;k++){float side=(s+k)%2?1:-1;V h=nm(cr(pr,v(0,1,0)));V dd=nm(ad(ad(mu(pr,.75f),mu(h,side*(.75f+.4f*U()))),v(0,.12f+N()*.22f,0)));float l=L*(.40f*(1.12f-t)+.10f)*(.7f+.6f*U());V w=n;int sg2=5;for(int z=1;z<=sg2;z++){dd=jit(ad(dd,v(0,.07f,0)),.13f);V w2=ad(w,mu(dd,l/sg2));rod(w,w2,r*.22f*(1.1f-z/(float)sg2)+.0004f,.0004f);
     for(int c=0;c<4;c++){V hh=nm(cr(dd,v(0,1,0)));float s3=U()<.5f?-1:1;V tw=nm(ad(ad(mu(dd,.7f),mu(hh,s3*(.3f+U()*.8f))),v(0,.35f+N()*.35f,0)));float tl=.010f+.016f*U();V e=ad(w2,mu(tw,tl));rod(w2,e,.0006f,.0004f);tuft(e,ad(tw,v(0,.55f,0)),.0105f,34);}w=w2;}}}
   q=n;}
  tuft(q,ad(pr,v(0,.6f,0)),.0115f,40);}
 for(int k=0;k<14;k++){V d=nm(v(N(),.5f+U(),N()));V a=TR(.93f+.07f*U()),e=ad(a,mu(d,.012f+.022f*U()));rod(a,e,.0009f,.0005f);tuft(e,d,.0095f,24);}
 // 줄기에 남은 마른 가지
 for(int k=0;k<5;k++){float u=base*(.55f+.45f*U());V a=TR(u);float t=U()*6.28f;V d=v(cosf(t),-.1f+N()*.3f,sinf(t));V e=ad(a,mu(nm(d),.015f+.04f*U()));rod(a,e,.0016f,.0005f);}}
// 넓은잎나무: 빈 곳을 찾아 자라는 가지(공간 채우기)
typedef struct{V p;int par;float w;int kid;}Nd;static Nd nd[60000];static V at[20000];static int aon[20000];
static void oak(int id,int leaf,int shrub){sd=4447+id*9973+shrub*555;int na=shrub?1500:3400,nn=0;float D=shrub?.022f:.0155f,dk=D*2.1f,di=D*9;int st=shrub?6:1;float cy=shrub?.52f:.60f,ry=shrub?.42f:.375f,rx=shrub?.40f:(.29f+.07f*U());
 // 수관은 둥근 덩어리 몇 개가 모인 꼴
 int nl=shrub?8:11;V lc[16];float lr[16];for(int i=0;i<nl;i++){float t=U()*6.28f,e=N()*.9f,k=.62f;V d=nm(v(cosf(t),e,sinf(t)));lc[i]=v(d.x*rx*k,cy+d.y*ry*k,d.z*rx*k);lr[i]=(.34f+.16f*U())*(shrub?.40f:.36f)*1.25f;}
 for(int i=0;i<na;){V p=v((U()-.5f),U(),(U()-.5f));float b=9;for(int j=0;j<nl;j++){float q=ds(p,lc[j])/lr[j];if(q<b)b=q;}if(b>1||p.y>.985f||p.y<(shrub?.03f:.2f))continue;if(b<.55f&&U()<.6f)continue;aon[i]=1;at[i++]=p;}
 float lx=N()*.05f,lz=N()*.05f;for(int s=0;s<st;s++){V p=v(shrub?N()*.16f:0,0,shrub?N()*.16f:0);nd[nn]=(Nd){p,-1,0,0};int par=nn++;float hh=shrub?.10f:.26f+.05f*U();while(p.y<hh){p=ad(p,v(lx*D*4+N()*D*.10f,D,lz*D*4+N()*D*.10f));nd[nn]=(Nd){p,par,0,0};par=nn++;}}
 static V gd[60000];static int gn[60000];for(int it=0;it<160;it++){int n0=nn;memset(gd,0,sizeof(V)*n0);memset(gn,0,sizeof(int)*n0);
  #pragma omp parallel for schedule(static)
  for(int i=0;i<na;i++)if(aon[i]){float b=1e9;int bi=-1;for(int j=0;j<n0;j++){V d=ad(at[i],mu(nd[j].p,-1));float q=dt(d,d);if(q<b)b=q,bi=j;}b=sqrtf(b);if(b<dk)aon[i]=0;else if(b<di||it<30){V d=mu(ad(at[i],mu(nd[bi].p,-1)),1/b);
   #pragma omp critical
   {gd[bi]=ad(gd[bi],d);gn[bi]++;}}}
  int g=0;for(int j=0;j<n0&&nn<59000;j++)if(gn[j]&&nd[j].kid<4){V d=nm(ad(nm(gd[j]),v(N()*.32f,N()*.32f+.06f,N()*.32f)));nd[nn]=(Nd){ad(nd[j].p,mu(d,D)),j,0,0};nn++;nd[j].kid++;g++;}if(!g)break;}
 static float w3[60000];for(int i=0;i<nn;i++)w3[i]=0;float rt=.00055f;for(int i=nn-1;i>=0;i--){if(w3[i]==0)w3[i]=powf(rt,2.35f);if(nd[i].par>=0)w3[nd[i].par]+=w3[i];}
 for(int i=0;i<nn;i++){int q=nd[i].par;if(q<0)continue;float r=powf(w3[i],1/2.35f),rp=powf(w3[q],1/2.35f);if(rp>r*1.5f)rp=r*1.5f;rod(nd[q].p,nd[i].p,rp,r);
  if(r<.0026f){V d=nm(ad(nd[i].p,mu(nd[q].p,-1)));int m=leaf?3:3;for(int k=0;k<m;k++){V t=jit(ad(d,v(0,.15f,0)),.75f);float l=(.012f+.022f*U())*(shrub?1.5f:1);V a=ad(nd[q].p,mu(d,D*U())),e=ad(a,mu(t,l));rod(a,e,.0006f,.0003f);
    for(int z=0;z<2;z++){V t2=jit(t,.7f);V o=ad(a,mu(t,l*(.35f+.5f*U()))),e2=ad(o,mu(t2,l*.55f));rod(o,e2,.0004f,.0002f);if(leaf)for(int c=0;c<8;c++){V nl_=nm(v(N(),.9f,N()));V lp=ad(o,mu(t2,l*.7f*U()));V ld=nm(cr(nl_,v(N(),N(),N())));lp=ad(lp,mu(ld,.004f));V le=ad(lp,mu(ld,.0125f*(shrub?1.5f:1)));line(lp,le,nl_,1);line(ad(lp,v(.0012f,.0006f,0)),ad(le,v(.0012f,-.0006f,0)),nl_,1);vox(le,DN*7);}}}}}}
static float march(V p,V d,V n){p=ad(p,mu(d,2.2f/G));float s=0,h=1.f/G;for(int i=0;i<150;i++){p=ad(p,mu(d,h));int a=(p.x+.5f)*G,b=p.y*G,c=(p.z+.5f)*G;if(a<0||b<0||c<0||a>=G||b>=G||c>=G)break;s+=gr[(b*G+c)*G+a];if(s>60)break;}return s;}
int main(){static float out[O*O*5];FILE*f=fopen("/tmp/tree/o.bin","wb");for(int c=0;c<12;c++){for(int i=0;i<S*S;i++)zb[i]=-9,kb[i]=0;memset(gr,0,sizeof gr);if(c<4)pine(c);else if(c<7)oak(c-4,1,0);else if(c==7)oak(3,1,1);else if(c<11)oak(c-8,0,0);else oak(3,0,1);
 // 밀도를 살짝 편다
 static float t[G*G*G];memcpy(t,gr,sizeof t);
 #pragma omp parallel for
 for(int j=1;j<G-1;j++)for(int k=1;k<G-1;k++)for(int i=1;i<G-1;i++){float s=0;for(int q=0;q<27;q++)s+=t[((j+q/9-1)*G+k+q/3%3-1)*G+i+q%3-1];gr[(j*G+k)*G+i]=s/27;}
 V L[8]={nm(v(-1,.6f,.15f)),nm(v(0,.7f,1)),nm(v(1,.6f,.15f)),v(0,1,0),nm(v(1,.7f,1)),nm(v(-1,.7f,1)),nm(v(.8f,.5f,-1)),nm(v(-.8f,.5f,-1))};float K=c<4?.0085f:.0135f;
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<O;y++)for(int x=0;x<O;x++){float a=0,l[4]={0},w=0;for(int q=0;q<Q*Q;q++){int i=(y*Q+q/Q)*S+x*Q+q%Q;if(!kb[i])continue;a++;if((q%Q+q/Q)&1)continue;V p=v((x*Q+q%Q)/(float)S-.5f,1-(y*Q+q/Q)/(float)S,zb[i]),n=nb[i];w++;float al=kb[i]==1?1.5f:1;float sk=0;for(int m=0;m<8;m++){float T=expf(-K*march(p,L[m],n)),d=dt(n,L[m]);if(kb[i]==2)d=.30f+.70f*fabsf(d);else d=d>0?d:0;if(m<3)l[m]+=al*T*d;if(m>2)sk+=T*al/5;}l[3]+=sk;}
  float*o=out+(y*O+x)*5;o[0]=a/(Q*Q);for(int m=0;m<4;m++)o[1+m]=w?l[m]/w:-1;}
 fwrite(out,4,O*O*5,f);fprintf(stderr,"%d ",c);}fclose(f);}
