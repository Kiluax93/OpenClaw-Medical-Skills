import {readFileSync,writeFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
const reader=String.raw`
ObjC.import('Foundation')
ObjC.import('PDFKit')
ObjC.import('Vision')
function extract(){
 const pdf=$.PDFDocument.alloc.initWithData($.NSFileHandle.fileHandleWithStandardInput.readDataToEndOfFile)
 if(!pdf||pdf.isLocked||!pdf.pageCount)return {error:'PDF inválido, vazio ou protegido.'}
 if(pdf.pageCount>100)return {error:'Limite de 100 páginas por PDF.'}
 const pages=[],ocr=[]
 for(let i=0;i<pdf.pageCount;i++){
  const page=pdf.pageAtIndex(i)
  let text=(ObjC.unwrap(page.string)||'').trim()
  if(text.length<15){
   const image=page.thumbnailOfSizeForBox($.NSMakeSize(2000,2400),0)
   const req=$.VNRecognizeTextRequest.alloc.init
   req.recognitionLanguages=['pt-BR','en-US']
   req.recognitionLevel=0
   const handler=$.VNImageRequestHandler.alloc.initWithDataOrientationOptions(image.TIFFRepresentation,1,$({}))
   if(!handler.performRequestsError($.NSArray.arrayWithObject(req),null))return {error:'Falha no OCR da página '+(i+1)}
   const lines=[]
   for(let j=0;j<req.results.count;j++)lines.push(ObjC.unwrap(req.results.objectAtIndex(j).topCandidates(1).firstObject.string))
   text=lines.join('\n').trim()
   ocr.push(i+1)
  }
  if(!text)return {error:'Página '+(i+1)+' sem texto legível. Confira o PDF.'}
  pages.push(text)
 }
 return {pages,ocr}
}
JSON.stringify(extract())

`
let busy=false
async function pdf(req,res){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type','application/json')
 const fail=(error,code=422)=>res.writeHead(code).end(JSON.stringify({error}))
 if(req.headers.origin!=='http://127.0.0.1:8765'||req.headers['content-type']!=='application/pdf')return fail('Origem inválida.',403)
 if(busy)return fail('Aguarde a leitura atual.',409)
 busy=true
 try{
  const chunks=[]
  let size=0
  for await(const chunk of req){
   size+=chunk.length
   if(size>25*1024*1024)return fail('Limite de 25 MB.',413)
   chunks.push(chunk)
  }
  const bytes=Buffer.concat(chunks)
  if(bytes.subarray(0,5).toString()!=='%PDF-')return fail('Arquivo inválido.')
  const result=await new Promise((resolve,reject)=>{
   const proc=spawn('/usr/bin/osascript',['-l','JavaScript','-e',reader],{timeout:180000,stdio:['pipe','pipe','ignore']})
   let data=''
   proc.stdout.setEncoding('utf8').on('data',s=>{data+=s;if(data.length>3000000)proc.kill()})
   proc.on('error',reject)
   proc.on('close',code=>code===0?resolve(data):reject(Error()))
   proc.stdin.on('error',()=>{})
   proc.stdin.end(bytes)
  })
  const parsed=JSON.parse(result)
  if(parsed.error)return fail(parsed.error)
  res.end(JSON.stringify(parsed))
 }catch{fail('Não foi possível ler o PDF. Verifique se está protegido ou ilegível.')}
 finally{busy=false}
}
const html=readFileSync(new URL('index.html',import.meta.url),'utf8')
if(process.argv[2]){
 const data=JSON.parse(readFileSync(0,'utf8'))
 if(!Array.isArray(data)||!data.length)throw Error('Lista de casos vazia')
 const fields=JSON.parse(html.match(/const fields=(.*)/)[1].replaceAll("'",'"'))
 for(const item of data)if(Object.keys(item).length!==fields.length||fields.some(k=>typeof item[k]!=='string'||!item[k].trim()))throw Error('Caso incompleto')
 writeFileSync(process.argv[2],html.replace('/*BRIEFINGS*/[]',()=>JSON.stringify(data).replaceAll('<','\\u003c')),{flag:'wx',mode:0o600})
}else{
 createServer((req,res)=>{
 if(req.headers.host==='127.0.0.1:8765'&&req.url==='/pdf'&&req.method==='POST')return pdf(req,res)
 if(req.headers.host!=='127.0.0.1:8765'||req.url!=='/'||req.method!=='GET'){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY'}).end(html)
 }).listen(8765,'127.0.0.1',()=>console.log('http://127.0.0.1:8765'))
}
