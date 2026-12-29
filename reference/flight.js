'use strict';
// x downrange, y lateral, z up. State ends with velocity components.
function flight({v=20,angle=30,g=10,s=0,k=0,w=[0,0,0]},dt=1/240){
 const a=angle*Math.PI/180, path=[[0,0,0,v*Math.cos(a),0,v*Math.sin(a)]];
 for(let i=0;i<24000;i++){
   const P=path[i], wind=w[i*dt<.5?0:i*dt<1?1:2];
   function rate([x,y,z,u,b,c]){
     const d=k*Math.hypot(u,b-wind,c);
     return [u,b,c,-d*u,-d*(b-wind),-g-d*c];
   }
   const add=(d,h)=>P.map((p,j)=>p+d[j]*h);
   const r=rate(P), t=rate(add(r,dt/2)), l=rate(add(t,dt/2)), m=rate(add(l,dt));
   const Q=add(r.map((x,j)=>(x+2*t[j]+2*l[j]+m[j])/6),dt);
   const H=p=>p[2]-s*p[0];
   if(H(Q)<=0){
     const f=H(P)/(H(P)-H(Q)), end=P.map((x,j)=>x+f*(Q[j]-x));
     path.push(end);
     return {path,time:(i+f)*dt,end,f,dt};
   }
   path.push(Q);
 }
 throw Error('时间窗内没有触地，请恢复示例');
}
if(typeof module!=='undefined') module.exports=flight;