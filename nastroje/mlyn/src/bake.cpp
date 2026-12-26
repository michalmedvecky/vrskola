// Vertex visibility and soft occlusion bake for the static mill.
#include <cmath>
#include <vector>
#include <algorithm>
#include <fstream>
#include <thread>
#include <atomic>
#include <iostream>
using namespace std;
struct V{
 float x,y,z;
 float& operator[](int i){return (&x)[i];}
 V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
 V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
 V operator*(float f)const{return {x*f,y*f,z*f};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V norm()const{return *this*(1.f/sqrtf(max(1.e-15f,dot(*this))));}
};
struct Ray{V o,d,inv;float t=55;};
struct Tri{V a,e,f,mid;};
struct Node{V lo={1e6,1e6,1e6},hi={-1e6,-1e6,-1e6};int l=0,r=0,a,b,axis;};
vector<Tri> ts;vector<Node> tree;
int split(int a,int b){
 Node n;n.a=a;n.b=b;
 for(int i=a;i<b;i++){
  Tri &t=ts[i];
  for(V p:{t.a,t.a+t.e,t.a+t.f})for(int j=0;j<3;j++){n.lo[j]=min(n.lo[j],p[j]-.00001f);n.hi[j]=max(n.hi[j],p[j]+.00001f);}
 }
 int k=tree.size();tree.push_back(n);
 if(b-a>6){
  V ext=n.hi-n.lo;
  int i=ext.x>ext.y?0:1;if(ext.z>ext[i])i=2;
  float plane=.5*(n.hi[i]+n.lo[i]);
  int m=partition(ts.begin()+a,ts.begin()+b,[&](Tri t){return t.mid[i]<plane;})-ts.begin();
  if(m<=a+(b-a)/10||m>=b-(b-a)/10){m=(a+b)/2;nth_element(ts.begin()+a,ts.begin()+m,ts.begin()+b,[&](Tri s,Tri t){return s.mid[i]<t.mid[i];});}
  n.axis=i;n.l=split(a,m);n.r=split(m,b);tree[k]=n;
 }
 return k;
}
void hit(int k,Ray& r){
 auto &n=tree[k];float lo=0,hi=r.t;
 for(int i=0;i<3;i++){
  float a=(n.lo[i]-r.o[i])*r.inv[i],b=(n.hi[i]-r.o[i])*r.inv[i];
  lo=max(lo,min(a,b));hi=min(hi,max(a,b));
 }
 if(lo>hi)return;
 if(n.l){
  bool rev=r.d[n.axis]<0;
  hit(rev?n.r:n.l,r);if(r.t>lo)hit(rev?n.l:n.r,r);
 }else for(int i=n.a;i<n.b;i++){
  auto &tri=ts[i];
  V h=r.d.cross(tri.f);float det=tri.e.dot(h);if(fabs(det)<1e-10)continue;
  V s=r.o-tri.a;float u=s.dot(h)/det;if(u<0||u>1)continue;
  V q=s.cross(tri.e);float v=r.d.dot(q)/det;
  if(v<0||v+u>1)continue;
  float t=tri.f.dot(q)/det;if(t>.002&&t<r.t)r.t=t;
 }
}
struct Vertex{V p,n,bias;};
#ifndef MILL_BVH_ONLY
int main(){
 ifstream in("build/rays",ios::binary);
 unsigned count,faces;in.read((char*)&count,4);in.read((char*)&faces,4);
 vector<Vertex> geom(count);in.read((char*)geom.data(),count*sizeof(Vertex));
 for(unsigned i=0;i<faces;i++){
  unsigned f[3];in.read((char*)f,12);V a=geom[f[0]].p,b=geom[f[1]].p,c=geom[f[2]].p;
  ts.push_back({a,b-a,c-a,(a+b+c)*(1.f/3)});
 }
 cerr<<count<<" vertices, "<<faces<<" triangles\n";split(0,faces);
 vector<V> result(count);atomic<unsigned> next{0};
 auto bake=[&](){
  for(;;){
   unsigned start=next.fetch_add(128);if(start>=count)return;
   for(unsigned i=start;i<min(start+128,count);i++){
    auto [p,n,bias]=geom[i];
    V u=n.cross(abs(n.y)>.9?V{1,0,0}:V{0,1,0}).norm(),v=n.cross(u);
    bool out=abs(p.x)>12.5||abs(p.z)>5.5;
    float occ=0,light=0;
    int samples=out?18:48;
    for(int j=0;j<samples;j++){
     float a=2.39996323f*j+.91f,f=(j+.5f)/samples;
     V d=n*sqrtf(1-f)+(u*cosf(a)+v*sinf(a))*sqrtf(f);
     Ray r{p+n*.008f+bias,d,{1/d.x,1/d.y,1/d.z}};
     hit(0,r);
     occ+=.38f/(.38f+r.t);
     light+=r.t>46?(.76f+.24f*d.y):(.19f*r.t/(r.t+4.f));
    }
    float o=max(.09f,1.f-1.10f*occ/samples);
    float sky=min(1.f,light/samples);
    result[i]={o,sky,n.y};
   }
  }
 };
 vector<thread> pool;for(int i=0;i<8;i++)pool.emplace_back(bake);
 for(auto &t:pool)t.join();
 ofstream file("build/light",ios::binary);file.write((char*)result.data(),count*sizeof(V));
}
#endif
