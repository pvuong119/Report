import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawn} from 'node:child_process';
import {build,ROOT} from './build.mjs';
import {ymd,isDate} from './lib.mjs';
const port=8765, origin='http://127.0.0.1:'+port;
const state=path.join(ROOT,'_local','backlog-state.json');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.gif':'image/gif','.mp4':'video/mp4','.woff2':'font/woff2'};
const json=(res,code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
const refresh=()=>build({quiet:true}).catalog;
const syncFile=path.join(ROOT,'_local','sync-status.json');
let sync={lastSync:null,hash:null,error:null}, busy=false,timer=null;
try{sync={...sync,...JSON.parse(fs.readFileSync(syncFile,'utf8'))};}catch{}
function hash(c){const {generated,...rest}=c;return crypto.createHash('sha256').update(JSON.stringify(rest)).digest('hex');}
function saveSync(){fs.mkdirSync(path.dirname(syncFile),{recursive:true});fs.writeFileSync(syncFile+'.tmp',JSON.stringify(sync));fs.renameSync(syncFile+'.tmp',syncFile);}
function syncStatus(){return {lastSync:sync.lastSync,error:sync.error,busy,pending:hash(refresh())!==sync.hash};}
function queueSync(){clearTimeout(timer);timer=setTimeout(()=>startSync(),15000);}
function startSync(){
 if(busy){queueSync();return;}
 clearTimeout(timer);
 let h;try{h=hash(refresh());}catch(e){sync.error='Không thể tạo báo cáo.';return;}
 busy=true;sync.error=null;
 const child=spawn(process.execPath,[path.join(ROOT,'tools','sync-online.mjs')],{cwd:path.dirname(ROOT),windowsHide:true,stdio:'ignore',env:{...process.env,GIT_TERMINAL_PROMPT:'0'}});
 let finished=false;
 const timeout=setTimeout(()=>child.kill(),120000);
 function finish(ok){if(finished)return;finished=true;clearTimeout(timeout);busy=false;
 if(ok){sync.lastSync=new Date().toISOString();sync.hash=h;sync.error=null;}else sync.error='Đồng bộ thất bại. Kiểm tra mạng, Git và nhánh v2-development rồi thử lại.';
 try{saveSync();}catch{sync.error='Không thể lưu trạng thái đồng bộ.';}
 if(ok){try{if(hash(refresh())!==h)queueSync();}catch{}}
 }
 child.on('error',()=>finish(false));child.on('close',code=>finish(code===0));
}
refresh();
http.createServer(async(req,res)=>{try{
 if(req.headers.host!=='127.0.0.1:'+port)return json(res,403,{error:'Host không hợp lệ'});
 const u=new URL(req.url,origin);
 if(u.pathname.startsWith('/api/')){
 if(req.method!=='POST'||req.headers.origin!==origin||!String(req.headers['content-type']).startsWith('application/json'))return json(res,403,{error:'Chỉ cho phép thao tác từ Work Journal local'});
 let raw='';for await(const c of req){raw+=c;if(raw.length>2000000)return json(res,413,{error:'Dữ liệu quá lớn'});}
 const v=JSON.parse(raw||'{}');
 if(u.pathname==='/api/leave'){
 const file=path.join(ROOT,'_local','leave-state.json');
 if(v.get){let st=null;try{st=JSON.parse(fs.readFileSync(file,'utf8'));}catch{}return json(res,200,{state:st});}
 const st=v.state, types=['phep','om','le','khac'];
 if(!st||typeof st!=='object'||!st.days||typeof st.days!=='object'||!st.cfg||typeof st.cfg!=='object')return json(res,400,{error:'Dữ liệu ngày nghỉ không hợp lệ'});
 const entries=Object.entries(st.days);
 if(entries.length>3000||typeof st.cfg.quota!=='number'||!(st.cfg.quota>=0&&st.cfg.quota<=60)||typeof st.cfg.sat!=='boolean')return json(res,400,{error:'Cấu hình ngày nghỉ không hợp lệ'});
 for(const [d,x] of entries)if(!isDate(d)||!x||!types.includes(x.t)||![1,0.5].includes(x.h)||typeof x.n!=='string'||x.n.length>200)return json(res,400,{error:'Ngày nghỉ không hợp lệ: '+d});
 fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file+'.tmp',JSON.stringify({days:st.days,cfg:{quota:st.cfg.quota,sat:st.cfg.sat}},null,2));fs.renameSync(file+'.tmp',file);
 return json(res,200,{ok:true});
 }
 if(u.pathname==='/api/sync/status')return json(res,200,syncStatus());
 if(u.pathname==='/api/sync/start'){startSync();return json(res,200,syncStatus());}
 if(u.pathname==='/api/rebuild'){const c=refresh();queueSync();return json(res,200,c);}
 if(u.pathname==='/api/project'){
 const {id,title,summary,status,deadline,tasks}=v;
 if(typeof id!=='string'||!/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)||typeof title!=='string'||!title.trim()||title.length>200||typeof summary!=='string'||summary.length>5000||!['active','planned','paused','done'].includes(status)||typeof deadline!=='string'||(deadline&&!isDate(deadline))||!Array.isArray(tasks)||tasks.length>200||tasks.some(t=>!t||typeof t.id!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(t.id)||typeof t.text!=='string'||!t.text.trim()||t.text.length>1000||typeof t.done!=='boolean')||new Set(tasks.map(t=>t.id)).size!==tasks.length)return json(res,400,{error:'Thông tin dự án không hợp lệ'});
 const existing=refresh().projects.find(p=>p.id===id);
 if(v.create&&existing)return json(res,409,{error:'Mã dự án đã tồn tại'});
 if(!v.create&&!existing)return json(res,404,{error:'Không tìm thấy dự án'});
 const file=path.join(ROOT,'_local','project-state.json');
 const obj=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
 const oldTasks=new Map((existing?.tasks||[]).map(t=>[t.id,t]));
 const journal={...(obj[id]?.journal||{})};
 const today=ymd(new Date());
 const day={...(journal[today]||{})};
 for(const t of tasks){const old=oldTasks.get(t.id);if(!old||old.done!==t.done){day[t.id]={text:t.text.trim(),project:id,phase:t.done?'done':'todo'};}}
 if(Object.keys(day).length)journal[today]=day;
 obj[id]={title:title.trim(),summary:summary.trim(),status,deadline,tasks:tasks.map(t=>({id:t.id,text:t.text.trim(),done:t.done})),journal};
 fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file+'.tmp',JSON.stringify(obj,null,2));fs.renameSync(file+'.tmp',file);
 queueSync();return json(res,200,refresh());
 }
 if(u.pathname==='/api/backlog'||u.pathname==='/api/backlog/bulk'){
 const catalog=refresh(), all=[...catalog.backlog,...(catalog.archivedBacklog||[])];
 const changes=u.pathname.endsWith('/bulk')?v.changes:[v];
 if(!Array.isArray(changes)||!changes.length||changes.length>500)return json(res,400,{error:'Danh sách thay đổi không hợp lệ'});
 const obj=fs.existsSync(state)?JSON.parse(fs.readFileSync(state,'utf8')):{};
 const seen=new Set(), now=ymd(new Date());
 for(const x of changes){
 if(!x||typeof x.id!=='string'||! /^(?:bl-[a-f0-9]{8}|manual-[a-f0-9-]{36})$/.test(x.id)||seen.has(x.id))return json(res,400,{error:'Mã công việc không hợp lệ'});
 seen.add(x.id);
 const item=all.find(b=>b.id===x.id), creating=x.create===true;
 if(creating?!!item||!x.id.startsWith('manual-'):!item)return json(res,409,{error:'Công việc đã thay đổi hoặc không tồn tại'});
 const text=x.text??item?.text, project=x.project??item?.project??'', note=x.note??item?.note??'';
 const refs={};
 for(const [k,limit] of Object.entries({url:2048,targetText:500,details:8000,result:8000})){
   const value=x[k]??item?.[k]??'';
   if(typeof value!=='string'||value.length>limit)return json(res,400,{error:'Thông tin tham chiếu không hợp lệ: '+k});
   refs[k]=value.trim();
 }
 if(refs.url){try{const u=new URL(refs.url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error();}catch{return json(res,400,{error:'URL phải bắt đầu bằng https:// hoặc http://'});}}
 const phase=x.phase??(x.status==='done'?'done':x.status==='open'?'todo':item?.phase||'todo');
 const priority=x.priority??item?.priority??'normal', deadline=x.deadline??item?.deadline??'';
 const archived=x.archived??item?.archived??false;
 if(typeof text!=='string'||!text.trim()||text.length>4000||typeof note!=='string'||note.length>8000||typeof project!=='string'||(project&&!catalog.projects.some(p=>p.id===project))||!['todo','doing','blocked','done'].includes(phase)||!['high','normal','low'].includes(priority)||typeof deadline!=='string'||(deadline&&!isDate(deadline))||typeof archived!=='boolean')return json(res,400,{error:'Kiểm tra nội dung, dự án, trạng thái và deadline'});
 const journal={...(obj[x.id]?.journal||{})};
 if(!archived&&(creating||phase!==item?.phase||text.trim()!==item?.text||project!==item?.project||note!==item?.note||Object.keys(refs).some(k=>refs[k]!==item?.[k])))journal[now]={text:text.trim(),project,phase,note,...refs};
 obj[x.id]={...obj[x.id],...refs,text:text.trim(),project,note,phase,priority,deadline,archived,status:phase==='done'?'done':'open',resolved:phase==='done'?(item?.resolved||now):'',updated:now,...(creating?{created:now}:{}),journal};
 }
 fs.mkdirSync(path.dirname(state),{recursive:true});fs.writeFileSync(state+'.tmp',JSON.stringify(obj,null,2));fs.renameSync(state+'.tmp',state);
 queueSync();return json(res,200,refresh());
 }
 return json(res,404,{error:'Không có API'});
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method'});
 const rel=decodeURIComponent(u.pathname).replace(/^\/+/, '')||'index.html';
 if(!/^(?:index\.html$|data\/index\.(?:js|json)$|assets\/)/.test(rel)||rel.split('/').some(x=>x==='..'||x.startsWith('.'))||rel.includes('\\'))return json(res,403,{error:'Không cho phép'});
 if(req.method==='GET'&&['data/index.js','data/index.json'].includes(rel))refresh();
 const file=path.resolve(ROOT,rel);
 if(!file.startsWith(ROOT+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()||!fs.realpathSync(file).startsWith(fs.realpathSync(ROOT)+path.sep))return json(res,404,{error:'Không tìm thấy'});
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
 }catch(e){json(res,500,{error:e.message});}
}).listen(port,'127.0.0.1',()=>console.log('Work Journal: '+origin+' — giữ cửa sổ này mở.'));
