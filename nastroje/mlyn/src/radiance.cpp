// Compact transfer volume in local metres for light scattered by flour dust.
// G stores diffuse window exposure. B and A store the fractional visibility
// of morning and afternoon sun. R stores attenuated light from the oil lamps.
#define MILL_BVH_ONLY
#include "bake.cpp"
struct Lamp{V p;float watt,reach;};
constexpr int X=260,Y=150,Z=130,COUNT=X*Y*Z;
struct Pixel{unsigned char ch[4];};
int main(){
 int nf,nl;cin>>nf>>nl;
 vector<Lamp> lamps(nl);
 for(auto &l:lamps)cin>>l.p.x>>l.p.y>>l.p.z>>l.watt>>l.reach;
 V sun[2];for(auto& s:sun){cin>>s.x>>s.y>>s.z;s=s.norm();}
 cin.get();
 for(int i=0;i<nf;i++){
  V a,b,c;cin.read((char*)&a,12);cin.read((char*)&b,12);cin.read((char*)&c,12);
  ts.push_back({a,b-a,c-a,(a+b+c)*(1.f/3)});
 }
 if(!cin)return 2;
 split(0,nf);
 auto free=[](V p,V d,float t){
  Ray r{p,d,{1/d.x,1/d.y,1/d.z},t};hit(0,r);return r.t>=t;
 };
 // Low-discrepancy sample set. Integrate over differently oriented cones.
 vector<V> hemi;
 for(int k=0;k<16;k++){
  float a=k*2.39996323f+.248f,y=-.17f+1.12f*(k+.5f)/16,h=sqrtf(1-y*y);
  hemi.push_back({sinf(a)*h,y,cosf(a)*h});
 }
 vector<Pixel> grid(COUNT);
 atomic<int> next{0};
 auto bake=[&](){
  for(;;){
   int i=next.fetch_add(X);if(i>=COUNT)return;
   for(int j=i;j<i+X;j++){
    V p={((j%X)+.5f)*.1f-13,((j/X)%Y+.5f)*.1f-4.5f,(j/(X*Y)+.5f)*.1f-6.5f};
    float val=0;
    for(auto &l:lamps){
     V dif=l.p-p;
     float d2=dif.dot(dif);
     if(d2>22||fabs(dif.y)>2.7)continue;
     float d=sqrtf(d2),t=max(0.f,1.f-d/(l.reach*1.94f));
     float w=l.watt*t*t/(.47f+d2);
     if(w<.002f)continue;
     float open=1;
     if(d>.32f&&!free(p,dif*(1.f/d),d-.296f))open=.125f;
     val+=open*w;
    }
    grid[j].ch[0]=(unsigned char)min(255.f,roundf(254*sqrtf(val*.58f)));
    int visible=0;
    for(auto d:hemi)visible+=free(p,d,31);
    grid[j].ch[1]=(unsigned char)roundf(255*sqrtf(visible/16.f));
    for(int k=0;k<2;k++){
     int exposed=0;
     for(V delta:{V{.021,.028,-.024},V{.024,-.023,.022},V{-.027,.025,.02},V{-.03,-.02,-.018}})
      exposed+=free(p+delta,sun[k],35);
     grid[j].ch[k+2]=exposed*63;
    }
   }
  }
 };
 vector<thread> pool;for(int j=0;j<8;j++)pool.emplace_back(bake);
 for(auto &t:pool)t.join();
 // Small separable reconstruction filter for bounced light and soft volumetric penumbra.
 vector<Pixel> tmp(COUNT);
 for(int pass=0;pass<4;pass++)for(int s:{1,X,X*Y}){
  for(int j=0;j<COUNT;j++){
   int u=(j/s)%(s==1?X:s==X?Y:Z);
   int a=u?j-s:j,b=u+1==(s==1?X:s==X?Y:Z)?j:j+s;
   for(int k=0;k<4;k++){
    int v=grid[j].ch[k];
    if(pass==0||k==1||(k==0&&pass<2))v=(2*v+grid[a].ch[k]+grid[b].ch[k]+2)/4;
    tmp[j].ch[k]=(unsigned char)(k==1?v&252:v);
   }
  }
  grid.swap(tmp);
 }
 cout.write((char*)grid.data(),COUNT*4);
}
