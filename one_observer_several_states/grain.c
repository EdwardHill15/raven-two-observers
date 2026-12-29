/* One observer, two states. Same equations as rtc_two_observers.R.
   usage: [DRIVE=e] ./grain T1 T2 k0 g seed [T1b T2b tswitch]
   DRIVE = strength with which the field steers the phases (default .45).
   TRACE = file for t, q, one decoded wing angle, the same angle in the field.
   Prints turn on/off times (s); last line = summary (r = agreement of decoded posture with the field). */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
#define A 84
#define n 80
#define N (A*n)
static uint64_t s[4];
static inline uint64_t rl(uint64_t x,int k){return (x<<k)|(x>>(64-k));}
static inline uint64_t nx(void){uint64_t r=rl(s[1]*5,7)*9,t=s[1]<<17;s[2]^=s[0];s[3]^=s[1];s[1]^=s[2];s[0]^=s[3];s[2]^=t;s[3]=rl(s[3],45);return r;}
static double U(void){return ((nx()>>11)+.5)/9007199254740992.0;}
static float gtab[65536];
static double T_IN=.5,T_OUT=20.5,T_END=21.0,FLAP=3.2;
static void pose(double t,double *c){ /* 33 numbers: position, ten unit directions (forward, up, right) */
  double ph=2*M_PI*FLAP*t,a1=.12+.62*sin(ph),a2=a1+.42*sin(ph-.9),a3=a2+.38*sin(ph-1.5),fold=.22*fmax(0,cos(ph));
  c[0]=-7+14*(t-T_IN)/(T_OUT-T_IN);c[1]=0;c[2]=0;double*d=c+3;
  double f[9]={1,.04,0,-1,-.03,0,0,0,-1};memcpy(d,f,sizeof f);
  double an[3]={a1,a2,a3},sw[3]={.22+.3*fold,.05-.5*fold,-.42-.3*fold};
  for(int w=0;w<2;w++){int sg=w?1:-1;double*e=d+9+w*12;if(w){d[18]=0;d[19]=0;d[20]=1;e=d+21;}
    for(int i=0;i<3;i++){double r=sqrt(1-sw[i]*sw[i]);e[3*i]=sw[i];e[3*i+1]=sin(an[i])*r;e[3*i+2]=sg*cos(an[i])*r;}}
}
int main(int c,char**v){
  double T1=atof(v[1]),T2=atof(v[2]),k0=atof(v[3]),g=atof(v[4]);int seed=atoi(v[5]);
  double T1b=c>6?atof(v[6]):T1,T2b=c>7?atof(v[7]):T2,ts=c>8?atof(v[8]):1e9;
  double ms=4,dt=.04,e=getenv("DRIVE")?atof(getenv("DRIVE")):.45,b=8,noise=.02,eta=4,Kc=2;
  uint64_t z=seed*7919+13;for(int i=0;i<4;i++){z+=0x9e3779b97f4a7c15ULL;uint64_t q=z;q=(q^(q>>30))*0xbf58476d1ce4e5b9ULL;q=(q^(q>>27))*0x94d049bb133111ebULL;s[i]=q^(q>>31);}
  for(int i=0;i<65536;i++)gtab[i]=sqrt(-2*log(U()))*cos(2*M_PI*U());
  static float th[N],om[N],cs[N],sn[N];double xi[A],zr[A],zi[A],xs[A]={0};int co[A];
  for(int i=0;i<A;i++)co[i]=i<6?0:i<24?1+(i-6)/6:4+(i-24)/2;
  for(int i=0;i<A;i++){double w[n];for(int j=0;j<n;j++){w[j]=tan(M_PI*((j+.5)/n-.5));if(w[j]>25)w[j]=25;if(w[j]<-25)w[j]=-25;}
    for(int j=n-1;j>0;j--){int k=U()*(j+1);double t=w[j];w[j]=w[k];w[k]=t;}
    for(int j=0;j<n;j++){om[i*n+j]=w[j];th[i*n+j]=(2*U()-1)*M_PI;}xi[i]=2*U()-1;}
  double a=0,sq=sqrt(2*noise*dt);long steps=T_END*1000/ms/dt;int up=0,cnt=0;double on=0,qm=0;FILE*tr=getenv("TRACE")?fopen(getenv("TRACE"),"w"):0;
  double se=0,sx=0,sy=0,sxx=0,syy=0,sxy=0;long m=0;
  for(long i=1;i<=steps;i++){double t=i*dt*ms/1000;double am=1/(1+exp(-(t-T_IN)/.01))/(1+exp(-(T_OUT-t)/.01));
    if(t>ts){T1=T1b;T2=T2b;}
    if(i%5==1){double p[33];pose(t,p);for(int k=0;k<A;k++)xs[k]=co[k]?1.25*p[co[k]-1]/(co[k]<4?7.5:1.1):0;}
    double mr=0,mi=0;for(int k=0;k<A;k++){float x=0,y=0;float*T=th+k*n,*C=cs+k*n,*S=sn+k*n;for(int j=0;j<n;j++){C[j]=cosf(T[j]);S[j]=sinf(T[j]);}for(int j=0;j<n;j++){x+=C[j];y+=S[j];}zr[k]=x/n;zi[k]=y/n;
      double cc=cos(xi[k]),ss=sin(xi[k]);mr+=zr[k]*cc+zi[k]*ss;mi+=zi[k]*cc-zr[k]*ss;}
    mr/=A;mi/=A;double q=hypot(mr,mi),psi=atan2(mi,mr),kap=(k0+g*am)*(1-a),in=Kc*kap*(1+b*q*q)*q,ed=e*am*(1-a);
    for(int k=0;k<A;k++){float Fr=in*cos(psi+xi[k])+ed*cos(xs[k]),Fi=in*sin(psi+xi[k])+ed*sin(xs[k]);float*T=th+k*n,*C=cs+k*n,*S=sn+k*n,*W=om+k*n;
      uint64_t r=0;for(int j=0;j<n;j++){if(!(j&3))r=nx();T[j]+=(float)dt*(W[j]+Fi*C[j]-Fr*S[j])+(float)sq*gtab[r&65535];r>>=16;}
      double d=atan2(zi[k],zr[k])-psi-xi[k];d-=2*M_PI*rint(d/(2*M_PI));xi[k]+=dt*eta*hypot(zr[k],zi[k])*d;}
    if(i%500==0)for(int j=0;j<N;j++)th[j]-=2*M_PI*rintf(th[j]/(2*M_PI));
    a+=dt*(q*q*(1-a)/T1-a/T2);if(q>qm)qm=q;
    if(q>.6&&i%10==0){double rr=0,ri=0;for(int k=0;k<6;k++){rr+=zr[k];ri+=zi[k];}double R=atan2(ri,rr);
      for(int k=4;k<34;k++){double xr=zr[24+2*(k-4)]+zr[25+2*(k-4)],xim=zi[24+2*(k-4)]+zi[25+2*(k-4)];double d=atan2(xim,xr)-R;d-=2*M_PI*rint(d/(2*M_PI));double y=xs[24+2*(k-4)];sx+=d;sy+=y;sxx+=d*d;syy+=y*y;sxy+=d*y;m++;}}
    if(tr&&i%10==0){double rr=0,ri=0;for(int k=0;k<6;k++){rr+=zr[k];ri+=zi[k];}double d=atan2(zi[44]+zi[45],zr[44]+zr[45])-atan2(ri,rr);d-=2*M_PI*rint(d/(2*M_PI));fprintf(tr,"%.4f %.3f %.4f %.4f\n",t,q,d,xs[44]);}
    if(!up&&q>.6){up=1;on=t;}else if(up&&q<.35){up=0;cnt++;printf("%.4f %.4f\n",on,t);}
  }
  printf("# n %d qmax %.2f r %.3f held %d\n",cnt,qm,(sxy/m-sx/m*sy/m)/sqrt((sxx/m-sx/m*sx/m)*(syy/m-sy/m*sy/m)),up);
}
