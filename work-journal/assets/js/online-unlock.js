/* Private snapshot is decrypted in memory only; no password or plaintext is persisted. */
(function(){
'use strict';
if(location.hostname==='127.0.0.1'||location.hostname==='localhost'||location.protocol==='file:')return;
if(!crypto.subtle)return;
const button=document.createElement('button');button.type='button';button.className='btn';button.textContent='Mở báo cáo nội bộ';button.style.marginLeft='auto';
document.querySelector('.topbar')?.append(button);
const dialog=document.createElement('dialog');
dialog.style.cssText='width:min(440px,92vw);border:1px solid #888;border-radius:16px;padding:24px;background:var(--panel,#fff);color:var(--tx,#222);box-shadow:0 12px 44px #0004';
dialog.innerHTML='<form><h2 style="margin-top:0">Báo cáo nội bộ</h2><p>Nhập khóa đồng bộ từ máy tính của bạn. Dữ liệu chỉ giải mã trong tab này.</p><label>Khóa đồng bộ<input type="password" autocomplete="off" required style="display:block;width:100%;margin:10px 0;padding:10px"></label><p role="status" style="font-size:13px"></p><div style="display:flex;gap:8px"><button type="submit" class="btn">Mở báo cáo</button><button type="button" class="btn" data-close>Hủy</button></div></form>';
document.body.append(dialog);
const form=dialog.querySelector('form'),input=dialog.querySelector('input'),status=dialog.querySelector('[role=status]'),submit=dialog.querySelector('[type=submit]');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
button.onclick=()=>{if(window.WJPrivateOpen){location.reload();return;}status.textContent='';input.value='';dialog.showModal();input.focus();};
dialog.querySelector('[data-close]').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{input.value='';});
form.onsubmit=async ev=>{ev.preventDefault();submit.disabled=true;status.textContent='Đang mở báo cáo…';try{
 const r=await fetch('data/online.enc.json',{cache:'no-store'});if(!r.ok)throw Error('Chưa có bản đồng bộ từ máy tính.');
 const s=await r.json();if(s.v!==1||s.iterations!==600000)throw Error('Phiên bản dữ liệu không hợp lệ.');
 const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(input.value.trim()),'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(s.salt),iterations:s.iterations,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
 let data;try{data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(s.iv)},key,bytes(s.payload));}catch{throw Error('Khóa không đúng hoặc dữ liệu đã bị thay đổi.');}
 const catalog=JSON.parse(new TextDecoder().decode(data));
 if(!Array.isArray(catalog.reports)||!Array.isArray(catalog.backlog))throw Error('Dữ liệu không hợp lệ.');
 if(typeof window.WJOpenSnapshot!=='function')throw Error('Chưa tải xong giao diện.');
 window.WJOpenSnapshot(catalog);window.WJPrivateOpen=true;button.textContent='Khóa báo cáo nội bộ';dialog.close();
 }catch(err){status.textContent=err.message;}finally{submit.disabled=false;}};
})();
