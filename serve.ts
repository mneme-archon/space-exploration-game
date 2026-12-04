// Local-only development server, no dependencies or build step.
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('./game',import.meta.url));
const types:Record<string,string>={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
createServer((req,res)=>{try{let path=decodeURIComponent(new URL(req.url??'/','http://localhost').pathname);if(path.endsWith('/'))path+='index.html';const file=resolve(root,'.'+path);if(!file.startsWith(resolve(root)+sep)){res.writeHead(403).end();return;}const stat=statSync(file);if(!stat.isFile())throw new Error('Not a file');res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-store'});createReadStream(file).pipe(res);}catch{res.writeHead(404).end('Not found');}}).listen(8080,'127.0.0.1',()=>console.log('ASTRAL SURVEY at http://localhost:8080'));
