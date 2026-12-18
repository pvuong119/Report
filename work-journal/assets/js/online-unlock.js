/* Private snapshot is decrypted in memory; a non-extractable session key may be retained for 60 minutes in this browser. */
(function(){
'use strict';
if(location.origin==='http://127.0.0.1:8765'){
 const wrap=document.createElement('div');wrap.className='wj-sync-control';
 const status=document.createElement('span');status.className='wj-sync-status';status.setAttribute('role','status');status.textContent='Kiểm tra đồng bộ…';
 const button=document.createElement('button');button.type='button';button.className='btn wj-sync-button';button.textContent='Đồng bộ Online';
 wrap.append(status,button);document.querySelector('.topbar')?.append(wrap);
 let requesting=false;
 async function check(start=false){
  if(requesting)return;requesting=true;
  if(start)button.disabled=true;
  try{
   const r=await fetch('/api/sync/'+(start?'start':'status'),{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
   const s=await r.json();if(!r.ok)throw Error(s.error||'Lỗi đồng bộ');
   wrap.dataset.state=s.busy?'busy':s.error?'error':s.pending?'pending':'ok';
   button.disabled=s.busy;button.textContent=s.busy?'Đang đồng bộ…':s.error?'Thử lại':'Đồng bộ Online';
   status.textContent=s.busy?'Đang gửi bản mã hóa':s.error?'Đồng bộ thất bại':s.pending?'Có dữ liệu chưa đồng bộ':'Đã gửi GitHub';
   status.title=[s.error,s.lastSync?'Lần gửi gần nhất: '+new Date(s.lastSync).toLocaleString('vi-VN'):'Chưa ghi nhận lần đồng bộ'].filter(Boolean).join(' · ');
   if(s.lastSync&&!s.busy&&!s.error&&!s.pending)status.textContent+=' · '+new Date(s.lastSync).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'});
  }catch(e){wrap.dataset.state='error';status.textContent='Không kết nối được API';status.title=e.message;button.disabled=false;button.textContent='Thử lại';}
  finally{requesting=false;}
 }
 button.onclick=()=>check(true);check();setInterval(()=>check(),10000);
 return;
}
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
const TTL=60*60*1000, markerKey='wj-private-session-v1', dbName='wj-private-session-v1';
let activeId=null,expiresAt=0,expiryTimer=null,busy=false,locking=false;
const readMarker=()=>{try{return JSON.parse(sessionStorage.getItem(markerKey)||'null');}catch{return null;}};
const removeMarker=()=>{try{sessionStorage.removeItem(markerKey);}catch{}};
function openDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(dbName,1);
  req.onupgradeneeded=()=>req.result.createObjectStore('sessions');
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
  req.onblocked=()=>reject(Error('Kho phiên mở khóa đang bận'));
 });
}
async function storeAction(mode,action){
 const db=await openDB();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('sessions',mode);
  let result;
  tx.oncomplete=()=>resolve(result);
  tx.onerror=()=>reject(tx.error);
  tx.onabort=()=>reject(tx.error||Error('Không lưu được phiên'));
  action(tx.objectStore('sessions'),v=>{result=v;});
 });}finally{db.close();}
}
const deleteSession=id=>id?storeAction('readwrite',store=>store.delete(id)):Promise.resolve();
const getSession=id=>storeAction('readonly',(store,done)=>{const req=store.get(id);req.onsuccess=()=>done(req.result);});
const cleanupSessions=()=>storeAction('readwrite',store=>{const req=store.openCursor();req.onsuccess=()=>{const c=req.result;if(c){if(!c.value||c.value.expiresAt<=Date.now())c.delete();c.continue();}};});
async function cacheSession(base,expiry){
 const old=readMarker(),id=crypto.randomUUID();
 await storeAction('readwrite',store=>store.put({base,expiresAt:expiry},id));
 try{sessionStorage.setItem(markerKey,JSON.stringify({id,expiresAt:expiry}));}
 catch(e){await deleteSession(id).catch(()=>{});throw e;}
 activeId=id;
 if(old?.id&&old.id!==id)deleteSession(old.id).catch(()=>{});
}
function lock(){
 if(locking)return;locking=true;
 clearTimeout(expiryTimer);
 const id=activeId||readMarker()?.id;
 removeMarker();activeId=null;expiresAt=0;window.WJPrivateOpen=false;
 // Hide private UI immediately, even if IndexedDB cleanup is delayed.
 document.body.style.visibility='hidden';
 Promise.race([deleteSession(id).catch(()=>{}),new Promise(resolve=>setTimeout(resolve,1500))]).finally(()=>location.reload());
}
function checkExpiry(){if(window.WJPrivateOpen&&Date.now()>=expiresAt)lock();}
function scheduleExpiry(expiry){
 expiresAt=expiry;clearTimeout(expiryTimer);
 expiryTimer=setTimeout(checkExpiry,Math.max(0,expiry-Date.now()));
}
document.addEventListener('visibilitychange',checkExpiry);
window.addEventListener('pageshow',checkExpiry);
window.addEventListener('focus',checkExpiry);
async function decryptSnapshot(base){
 const r=await fetch('data/online.enc.json',{cache:'no-store'});
 if(!r.ok)throw Error('Chưa có bản đồng bộ từ máy tính.');
 const s=await r.json();if(s.v!==1||s.iterations!==600000)throw Error('Phiên bản dữ liệu không hợp lệ.');
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(s.salt),iterations:s.iterations,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
 let data;try{data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(s.iv)},key,bytes(s.payload));}catch{throw Error('Khóa không đúng hoặc dữ liệu đã bị thay đổi.');}
 const catalog=JSON.parse(new TextDecoder().decode(data));
 if(!Array.isArray(catalog.reports)||!Array.isArray(catalog.backlog))throw Error('Dữ liệu không hợp lệ.');
 return catalog;
}
function showCatalog(catalog,expiry){
 if(typeof window.WJOpenSnapshot!=='function')throw Error('Chưa tải xong giao diện.');
 if(Date.now()>=expiry)throw Error('Phiên mở khóa đã hết hạn.');
 window.WJOpenSnapshot(catalog);window.WJPrivateOpen=true;
 button.textContent='Khóa báo cáo nội bộ';
 button.title='Phiên hết hạn lúc '+new Date(expiry).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
 scheduleExpiry(expiry);
 if(dialog.open)dialog.close();
}
button.onclick=()=>{
 if(window.WJPrivateOpen){lock();return;}
 if(busy)return;
 status.textContent='';input.value='';dialog.showModal();input.focus();
};
dialog.querySelector('[data-close]').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{input.value='';});
form.onsubmit=async ev=>{
 ev.preventDefault();if(busy)return;busy=true;submit.disabled=true;status.textContent='Đang mở báo cáo…';
 try{
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(input.value.trim()),'PBKDF2',false,['deriveKey']);
  input.value='';
  const catalog=await decryptSnapshot(base),expiry=Date.now()+TTL;
  let cached=true;
  try{await cacheSession(base,expiry);}catch{cached=false;removeMarker();}
  showCatalog(catalog,expiry);
  if(!cached)button.title+=' · Trình duyệt không cho lưu phiên, F5 cần nhập lại';
 }catch(err){status.textContent=err.message;}finally{busy=false;submit.disabled=false;}
};
async function restoreSession(){
 const marker=readMarker();
 if(!marker||typeof marker.id!=='string'||!Number.isFinite(marker.expiresAt)||marker.expiresAt<=Date.now()){
  removeMarker();if(marker?.id)deleteSession(marker.id).catch(()=>{});return;
 }
 busy=true;button.disabled=true;button.textContent='Đang khôi phục phiên…';
 try{
  const record=await getSession(marker.id);
  if(!record?.base||record.expiresAt!==marker.expiresAt||record.expiresAt<=Date.now())throw Error('Phiên đã hết hạn');
  activeId=marker.id;
  const catalog=await decryptSnapshot(record.base);
  showCatalog(catalog,record.expiresAt);
 }catch{
  removeMarker();deleteSession(marker.id).catch(()=>{});activeId=null;
  button.textContent='Mở báo cáo nội bộ';button.title='Không khôi phục được phiên; nhập lại khóa';
 }finally{busy=false;button.disabled=false;}
}
dialog.querySelector('p').textContent='Nhập khóa đồng bộ để mở báo cáo. Tab này giữ phiên tối đa 60 phút, kể cả F5. Không lưu mật khẩu dạng chữ. Chỉ sử dụng trên thiết bị tin cậy.';
cleanupSessions().catch(()=>{});
restoreSession();
})();
