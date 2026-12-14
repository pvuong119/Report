import fs from 'node:fs';
import path from 'node:path';
import {ymd,dmy,stripMd} from './lib.mjs';

const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function linkedText(value){
 const text=String(value),pattern=/\[([^\]\r\n]+)\]\((https?:\/\/[^\s)]+)\)/gi;
 let out='',at=0;for(const m of text.matchAll(pattern)){
   out+=escape(stripMd(text.slice(at,m.index)));
   try{const u=new URL(m[2]);out+=!u.username&&!u.password?'<a href="'+escape(u.href)+'" target="_blank" rel="noopener noreferrer">'+escape(m[1])+'</a>':escape(m[1]);}catch{out+=escape(m[1]);}
   at=m.index+m[0].length;
 }
 return out+escape(stripMd(text.slice(at)));
}
export function renderDaily(report,projects=[]){
 const e=escape, counts=report.counts||{}, date=dmy(report.date);
 const labels={done:'Hoàn thành',doing:'Đang xử lý',issues:'Tồn đọng'};
 const total=Object.keys(labels).reduce((n,k)=>n+(counts[k]||0),0);
 const projectNames=(report.projects||[]).map(id=>projects.find(p=>p.id===id)?.title||id);
 const groups=[];
 let current=null,fenced=false;
 for(const line of String(report.body||'').split(/\r?\n/)){
   if(/^\s*```/.test(line)){fenced=!fenced;continue;}
   if(fenced)continue;
   const heading=line.match(/^##\s+(.+)/);
   if(heading){current={title:heading[1],lines:[]};groups.push(current);continue;}
   if(current&&line.trim()&&!/^\s*[-*+]\s*$/.test(line))current.lines.push(line);
 }
 const sectionHtml=groups.filter(g=>g.lines.length).map(g=>'<section><h2>'+e(stripMd(g.title))+'</h2>'+g.lines.map(line=>{const item=line.match(/^\s*(?:[-*+]|\d+[.)])\s+(.+)/);return item?'<div class="task"><span class="dot"></span><span>'+linkedText(item[1])+'</span></div>':'<p>'+e(line)+'</p>';}).join('')+'</section>').join('');
 return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Báo cáo ngày '+e(date)+'</title><style>'+
 '*{box-sizing:border-box}body{margin:0;background:#f3f5fa;color:#20263a;font:15px/1.65 system-ui,Segoe UI,sans-serif}main{max-width:980px;margin:0 auto;padding:28px}header{padding:28px;background:#202b46;color:white;border-radius:18px}header small{letter-spacing:.12em;text-transform:uppercase;color:#c9d3e9}h1{margin:8px 0;font-size:clamp(24px,5vw,36px)}header p{margin:0;color:#dae1ef}h2{font-size:17px;margin:0 0 14px}.metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:18px 0}.metric,section{background:white;border:1px solid #dce1eb;border-radius:14px;padding:20px;margin-bottom:14px}.metric strong{display:block;font-size:32px;line-height:1.2}.metric span,footer{color:#59657a}.track{height:9px;background:#e5e9f1;overflow:hidden;border-radius:8px;display:flex;margin:14px 0}.track i{display:block}.task{display:flex;gap:10px;padding:9px 0;border-bottom:1px solid #edf0f5}.task:last-child{border:0}.task a{color:#315b9c;text-decoration:underline}.dot{width:7px;height:7px;border-radius:50%;background:#66769d;flex:none;margin-top:9px}.tags{display:flex;gap:8px;flex-wrap:wrap}.tags span{padding:5px 12px;border-radius:20px;background:#e9eef9;color:#263b6a}footer{font-size:12px;text-align:center;margin-top:20px}@media(max-width:540px){main{padding:12px}.metric{padding:12px}.metric strong{font-size:26px}.metric span{font-size:12px}}@media print{body{background:white}main{padding:0}header,.metric,section{break-inside:avoid}header{color:#20263a;background:#fff;border:1px solid #ddd}header p,header small{color:#59657a}}</style></head><body><main><header><small>Work Journal · Daily Report</small><h1>Báo cáo ngày '+e(date)+'</h1><p>Tuần '+e(report.week)+' · '+e(projectNames.length)+' dự án có hoạt động</p></header><div class="metrics">'+Object.entries(labels).map(([k,l])=>'<div class="metric"><strong>'+e(counts[k]||0)+'</strong><span>'+l+'</span></div>').join('')+'</div><section><h2>Tổng quan hoạt động</h2><div class="track">'+Object.keys(labels).map((k,i)=>'<i style="width:'+(total?100*(counts[k]||0)/total:0)+'%;background:'+['#39866b','#5577bd','#bd8747'][i]+'"></i>').join('')+'</div><div class="tags">'+projectNames.map(n=>'<span>'+e(n)+'</span>').join('')+'</div></section>'+sectionHtml+'<footer>Tự tổng hợp từ dữ liệu Work Journal đã lưu · '+e(report.date)+' · Nội bộ</footer></main></body></html>';
}
export function exportDailyHtml(catalog,root,now=new Date()){
 const today=ymd(now),dir=path.join(root,'_local','daily-html');
 const reports=catalog.reports.filter(r=>r.type==='daily'&&r.date<=today);
 if(!reports.length)return;
 fs.mkdirSync(dir,{recursive:true});
 for(const report of reports){
   const filename=path.join(dir,report.date+'.html');
   // Keep past snapshots immutable; today's report remains current until midnight.
   if(report.date<today&&fs.existsSync(filename))continue;
   const html=renderDaily(report,catalog.projects);
   if(fs.existsSync(filename)&&fs.readFileSync(filename,'utf8')===html)continue;
   fs.writeFileSync(filename+'.tmp',html);fs.renameSync(filename+'.tmp',filename);
 }
}
