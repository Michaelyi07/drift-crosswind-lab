const f=require('./reference/flight.js'),data=require('./evidence/observed.json');
const check=(id,ok)=>{console.log(id,ok?'PASS':'FAIL');if(!ok)process.exitCode=1};
const rows=require('node:fs').readFileSync(__dirname+'/inputs/cases.csv','utf8').trim().split(/\r?\n/).slice(1);
for(const row of rows){
 const [tag,...r]=row.split(','),[v,angle,g,k,s,...w]=r.map(Number);
 const [A,B]=[0,3].map(i=>f({v,angle,g,k,s:s/100,w:w.slice(i,i+3)}));
 check(tag+' snapshot',[A,B].every((t,i)=>[t.time,...t.end].every((x,j)=>Math.abs(x-data[tag][i][j])<1e-8)));
 if(tag==='base'){
  const target=process.argv.includes('--wrong')?2.1:2;
  console.log({target,actual:A.time});check('Q1',Math.abs(A.time-target)<.01&&Math.abs(A.end[0]-20*Math.sqrt(3))<.001)
 }
 if(tag==='pair')check('Q2',A.end[1]>0&&B.end[1]<0&&Math.abs(A.end[1]+B.end[1])<1e-4&&Math.abs(A.end[0]-B.end[0])<1e-4);
 if(tag==='layers')check('Q3',[A,B].every(t=>Math.abs(t.end[2]-.055*t.end[0])<1e-8&&t.f>0&&t.f<1))
}