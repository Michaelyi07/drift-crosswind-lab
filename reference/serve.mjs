import http from 'node:http';
import {readFile} from 'node:fs/promises';
const files=new Set(['index.html','flight.js','ui.js','style.css']);
const server=http.createServer(async(req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1);
 if(!files.has(file)||req.method!=='GET'){res.writeHead(404);return res.end()}
 try{
  const data=await readFile(new URL(file,import.meta.url));
  const type=file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'text/javascript';
  res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});
  res.end(data)
 }catch{res.writeHead(500);res.end('Missing reference file')}
});
server.requestTimeout=8000;
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));