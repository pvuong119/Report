import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {build,ROOT} from './build.mjs';
import {ymd,isDate} from './lib.mjs';
const port=8765, origin='http://127.0.0.1:'+port;
const state=path.join(ROOT,'_local','backlog-state.json');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.gif':'image/gif','.mp4':'video/mp4','.woff2':'font/woff2'};
const json=(res,code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
const refresh=()=>build({quiet:true}).catalog;
refresh();
http.createServer(async(req,res)=>{try{
 if(req.headers.host!=='127.0.0.1:'+port)return json(res,403,{error:'Host không hợp lệ'});
 const u=new URL(req.url,origin);
 if(u.pathname.startsWith('/api/')){
 if(req.method!=='POST'||req.headers.origin!==origin||!String(req.headers['content-type']).startsWith('application/json'))return json(res,403,{error:'Chỉ cho phép thao tác từ Work Journal local'});
 let raw='';for await(const c of req){raw+=c;if(raw.length>100000)return json(res,413,{error:'Dữ liệu quá lớn'});}
 const v=JSON.parse(raw||'{}');
 if(u.pathname==='/api/rebuild')return json(res,200,refresh());
 if(u.pathname==='/api/backlog'){
 const item=refresh().backlog.find(b=>b.id===v.id);if(!item)return json(res,404,{error:'Không tìm thấy tồn đọng'});
 if(!['open','done'].includes(v.status)||!['high','normal','low'].includes(v.priority)||(v.deadline&&!isDate(v.deadline)))return json(res,400,{error:'Thông tin không hợp lệ'});
 const obj=fs.existsSync(state)?JSON.parse(fs.readFileSync(state,'utf8')):{};
 obj[item.id]={status:v.status,priority:v.priority,deadline:v.deadline||'',resolved:v.status==='done'?(item.resolved||ymd(new Date())):''};
 fs.mkdirSync(path.dirname(state),{recursive:true});fs.writeFileSync(state+'.tmp',JSON.stringify(obj,null,2));fs.renameSync(state+'.tmp',state);
 return json(res,200,refresh());
 }
 return json(res,404,{error:'Không có API'});
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method'});
 const rel=decodeURIComponent(u.pathname).replace(/^\/+/, '')||'index.html';
 if(!/^(?:index\.html$|data\/index\.(?:js|json)$|assets\/)/.test(rel)||rel.split('/').some(x=>x==='..'||x.startsWith('.'))||rel.includes('\\'))return json(res,403,{error:'Không cho phép'});
 const file=path.resolve(ROOT,rel);
 if(!file.startsWith(ROOT+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()||!fs.realpathSync(file).startsWith(fs.realpathSync(ROOT)+path.sep))return json(res,404,{error:'Không tìm thấy'});
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
 }catch(e){json(res,500,{error:e.message});}
}).listen(port,'127.0.0.1',()=>console.log('Work Journal: '+origin+' — giữ cửa sổ này mở.'));
