// Triangle edge against a second face. Report positive-length crossings, not shared boundaries.
#include <cmath>
#include <vector>
#include <algorithm>
#include <iostream>
#include <map>
#include <set>
#include <array>
using namespace std;
struct Vec {
 float x,y,z;
 Vec operator+(Vec b)const{return {x+b.x,y+b.y,z+b.z};}
 Vec operator-(Vec b)const{return {x-b.x,y-b.y,z-b.z};}
 Vec operator*(float f)const{return {x*f,y*f,z*f};}
 float dot(Vec b)const{return x*b.x+y*b.y+z*b.z;}
 Vec cross(Vec b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 float &operator[](int i){return (&x)[i];}
};
struct Face { Vec p[3],lo,hi; int id; };
vector<Face> fs;
struct Box{Vec lo,hi;int l=0,r=0,a,b;};
vector<Box> tree;
int split(int a,int b){
 Box node={{1e6,1e6,1e6},{-1e6,-1e6,-1e6},0,0,a,b};
 for(int i=a;i<b;i++)for(int k=0;k<3;k++){
  node.lo[k]=min(node.lo[k],fs[i].lo[k]);node.hi[k]=max(node.hi[k],fs[i].hi[k]);
 }
 int t=tree.size();tree.push_back(node);
 if(b-a>9){
  Vec e=node.hi-node.lo;int k=e.x>e.y?0:1;if(e.z>e[k])k=2;
  int m=(a+b)/2;
  nth_element(fs.begin()+a,fs.begin()+m,fs.begin()+b,[k](Face &x,Face &y){return x.lo[k]+x.hi[k]<y.lo[k]+y.hi[k];});
  int l=split(a,m),r=split(m,b);tree[t].l=l;tree[t].r=r;
 }
 return t;
}
bool crosses(Face &a,Face &b,Vec &where){
 Vec p=b.p[0],e=b.p[1]-p,f=b.p[2]-p,n=e.cross(f);
 const float eps=.00015*sqrt(n.dot(n));
 for(int i=0;i<3;i++){
  Vec s=a.p[i]-p,d=a.p[(i+1)%3]-a.p[i];
  float h=n.dot(s),j=n.dot(s+d);
  if(!((h< -eps&&j>eps)||(j< -eps&&h>eps)))continue;
  Vec q=s+d*(h/(h-j));
  float u=q.cross(f).dot(n),v=e.cross(q).dot(n);
  if(u>0&&v>0&&u+v<n.dot(n)){where=p+q;return true;}
 }
 return false;
}
struct Record{int n=0;Vec lo={1e6,1e6,1e6},hi={-1e6,-1e6,-1e6};};
map<pair<int,int>,Record> records;
int moving;
void test(int t,Face &a){
 auto &b=tree[t];
 for(int j=0;j<3;j++)if(a.lo[j]>b.hi[j]||a.hi[j]<b.lo[j])return;
 if(b.l){test(b.l,a);test(b.r,a);return;}
 for(int j=b.a;j<b.b;j++){
  Face &f=fs[j];
  if(a.id>=f.id)continue;
  int k=0;for(;k<3;k++)if(a.lo[k]>f.hi[k]||a.hi[k]<f.lo[k])break;
  Vec u;
  if(k==3&&(crosses(a,f,u)||crosses(f,a,u))){
   auto &r=records[{a.id,f.id}];
   r.n++;for(int q=0;q<3;q++){r.lo[q]=min(r.lo[q],u[q]);r.hi[q]=max(r.hi[q],u[q]);}
  }
 }
}
int main(){
 while(cin.read((char*)&moving,4)){
  int n;cin.read((char*)&n,4);tree.clear();fs.clear();
  for(int j=0;j<n;j++){
   Face a;cin.read((char*)&a.id,4);cin.read((char*)a.p,36);
   for(int k=0;k<3;k++){
    a.lo[k]=min({a.p[0][k],a.p[1][k],a.p[2][k]});
    a.hi[k]=max({a.p[0][k],a.p[1][k],a.p[2][k]});
   }
   fs.push_back(a);
  }
  split(0,fs.size());
  for(auto &a:fs)if(a.id<moving)test(0,a);
 }
 for(auto &[key,r]:records){
  cout<<key.first<<" "<<key.second<<" "<<r.n;
  for(int i=0;i<3;i++)cout<<" "<<r.lo[i]<<" "<<r.hi[i];
  cout<<endl;
 }
}
