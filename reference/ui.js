'use strict';
const el=id=>document.getElementById(id), colors=['#007b6d','#d65021'], keys=['v','angle','g','k','s'];
el('wind').innerHTML='<span>时段 / s</span><b class="A">方案 A</b><b class="B">方案 B</b>'+['0 – 0.5','0.5 – 1','1 至触地'].map((v,i)=>'<span>'+v+'</span>'+['A','B'].map(j=>'<input type="number" min="-15" max="15" step="any" id="'+j+i+'" aria-label="'+j+' '+v+' 秒横风">').join('')).join('');
const presets={base:[20,30,10,0,0,0,0,0,0,0,0],pair:[20,30,10,.014,0,5,5,5,-5,-5,-5],layers:[20,30,10,.014,5.5,7,-4,5,-6,3,-8]};
const ids=keys.concat('A0 A1 A2 B0 B1 B2'.split(' '));
let traces,step=0,max,ground,target,refT,active=false,last=0;
function pause(){active=false;el('play').textContent='▶　运行'}
function apply(){
 pause();
 const bad=ids.map(el).find(i=>!Number.isFinite(i.valueAsNumber)||!i.validity.valid);
 if(bad){el('notice').textContent='请填写 '+bad.min+' 至 '+bad.max+'，图中保留上次有效结果。';bad.focus();return}
 const q=Object.fromEntries(keys.map(k=>[k,+el(k).value]));
 q.s/=100;
 let data;
 try{data=['A','B'].map(j=>flight({...q,w:[0,1,2].map(i=>+el(j+i).value)}))}
 catch(e){el('notice').textContent=e.message;return}
 traces=data;ground=q.s;
 const a=q.angle*Math.PI/180;
 refT=2*q.v*(Math.sin(a)-ground*Math.cos(a))/q.g;
 target=refT*q.v*Math.cos(a);
 el('ideal').innerHTML='同坡真空基准<br>'+refT.toFixed(4)+' s<br>'+target.toFixed(3)+' m';
 el('notice').textContent='';
 max=Math.max(...traces.map(t=>t.path.length-1));el('seek').max=max;
 traces.forEach(({time,end:[x,y]},i)=>{
  el(i?'rb':'ra').innerHTML='<div class="stats">'+[['航时 s',time,5],['射程 m',x,3],['横移 m',y,4],['误差 m',Math.hypot(x-target,y),3]].map(([k,v,n])=>'<div><small>'+k+'</small><strong>'+v.toFixed(n)+'</strong></div>').join('')+'</div>';
 });
 const [a1,b1]=traces.map(t=>t.end);
 el('diff').innerHTML='<b>落点间距　'+Math.hypot(a1[0]-b1[0],a1[1]-b1[1]).toFixed(4)+' m</b>'+traces.map((t,i)=>'<span class="'+(i?'B':'A')+'">'+(i?'B':'A')+' 航时差 '+(t.time-refT).toFixed(6)+' s</span>').join('');
 move(0);
}
function plot(id,index){
 const plan=index===null,c=el(id),g=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight,d=devicePixelRatio;
 c.width=w*d;c.height=h*d;g.scale(d,d);
 const extent=Math.max(target,...traces.map(t=>t.end[0]))*1.06;
 const vals=traces.flatMap(t=>t.path.map(r=>r[plan?1:2]));
 const top=plan?Math.max(.5,...vals.map(Math.abs))*1.3:Math.max(.1,...vals,extent*ground)*1.22;
 const low=plan?-top:Math.min(0,extent*ground)*1.12;
 const X=x=>44+x/extent*(w-63),Y=y=>h-29-(y-low)/(top-low)*(h-45);
 function line(x,y,u,v,color,dash=[]){
  g.beginPath();g.setLineDash(dash);g.lineWidth=1;g.strokeStyle=color;g.moveTo(x,y);g.lineTo(u,v);g.stroke();g.setLineDash([]);
 }
 g.font='11px Consolas,monospace';g.fillStyle='#526e66';
 for(let i=0;i<=4;i++){
  const x=extent*i/4,y=low+(top-low)*i/4;
  line(X(x),16,X(x),h-29,'#deE6DF');line(44,Y(y),w-19,Y(y),'#dee6df');
  g.textAlign='center';g.fillText(x.toFixed(1),X(x),h-14);
  g.textAlign='right';g.fillText(y.toFixed(top<1?2:1),39,Y(y)+4);
 }
 g.fillText('x (m)',w-9,h-1);g.fillText((plan?'y':'z')+' (m)',39,10);
 if(!plan){
   g.fillStyle='#e6ebe1';g.beginPath();g.moveTo(X(0),Y(0));g.lineTo(X(extent),Y(ground*extent));g.lineTo(X(extent),h-29);g.lineTo(X(0),h-29);g.fill();
 }
 line(44,Y(0),X(extent),Y(plan?0:ground*extent),'#829589');
 const tx=X(target),ty=Y(plan?0:ground*target);
 line(tx-6,ty,tx+6,ty,'#162821');line(tx,ty-6,tx,ty+6,'#162821');
 traces.forEach(({path,end},i)=>{
  if(!plan&&i!==index)return;
  const j=plan?1:2,u=X(end[0]),v=Y(end[j]),k=Math.min(step,path.length-1);
  line(u,v,tx,ty,colors[i],[2,4]);
  for(const ghost of [true,false]){
   g.beginPath();g.strokeStyle=colors[i];g.globalAlpha=ghost?.64:1;g.lineWidth=ghost?2:2.7;
   g.setLineDash(ghost?[6,4]:[]);
   for(let l=0;l<=(ghost?path.length-1:k);l++)g.lineTo(X(path[l][0]),Y(path[l][j]));
   g.stroke();
  }
  g.beginPath();g.arc(u,v,i?5:8,0,7);g.lineWidth=2;g.stroke();
  if(plan){g.fillStyle=colors[i];g.font='bold 13px sans-serif';g.fillText(i?'B':'A',u-10,v+(i?15:-8))}
  g.beginPath();g.arc(X(path[k][0]),Y(path[k][j]),i?4:6,0,7);g.fillStyle=colors[i];g.fill();
 });
}
function move(n){
 step=n;el('seek').value=n;
 el('clock').textContent=(n===max?'已触地　':'')+Math.min(n/240,Math.max(...traces.map(t=>t.time))).toFixed(5)+' s';
 plot('a',0);plot('b',1);plot('map',null);
}
function run(t){
 if(!active)return;
 if(t-last>28){const n=Math.floor((t-last)*.24);last+=n/.24;move(Math.min(max,step+n))}
 if(step>=max)pause();else requestAnimationFrame(run);
}
el('play').onclick=()=>{if(active)return pause();if(step===max)move(0);active=true;el('play').textContent='Ⅱ　暂停';last=performance.now();requestAnimationFrame(run)};
for(const [id,n] of [['step',()=>Math.min(step+1,max)],['reset',()=>0],['end',()=>max],['seek',()=>+el('seek').value]]){
 el(id)[id==='seek'?'oninput':'onclick']=()=>{pause();move(n())}
}
function select(id){for(const k in presets)el(k).classList.toggle('active',id===k)}
el('settings').oninput=()=>{pause();select('');el('notice').textContent='输入待应用，图中保留上次结果。'};
el('settings').onsubmit=e=>{e.preventDefault();apply()};
for(const [id,row] of Object.entries(presets))el(id).onclick=()=>{select(id);ids.forEach((k,j)=>el(k).value=row[j]);apply()};
el('pair').click();window.onresize=()=>move(step);