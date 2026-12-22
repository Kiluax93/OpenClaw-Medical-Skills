import {readFileSync,writeFileSync} from 'node:fs'
import {createServer} from 'node:http'
const html=readFileSync(new URL('index.html',import.meta.url),'utf8')
if(process.argv[2]){
 const data=JSON.parse(readFileSync(0,'utf8'))
 if(!Array.isArray(data)||!data.length)throw Error('Lista de casos vazia')
 const fields=JSON.parse(html.match(/const fields=(.*)/)[1].replaceAll("'",'"'))
 for(const item of data)if(Object.keys(item).length!==fields.length||fields.some(k=>typeof item[k]!=='string'||!item[k].trim()))throw Error('Caso incompleto')
 writeFileSync(process.argv[2],html.replace('/*BRIEFINGS*/[]',()=>JSON.stringify(data).replaceAll('<','\\u003c')),{flag:'wx',mode:0o600})
}else{
 createServer((req,res)=>{
 if(req.headers.host!=='127.0.0.1:8765'||req.url!=='/'||req.method!=='GET'){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY'}).end(html)
 }).listen(8765,'127.0.0.1',()=>console.log('http://127.0.0.1:8765'))
}
