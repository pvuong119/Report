/* Visual blocks: JSON data only, no arbitrary inline HTML. */
window.WJVisual = (() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = v => typeof v === 'number' && Number.isFinite(v) ? v : null;
  const path = (v, ext) => typeof v === 'string' && /^assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+$/.test(v) && !v.includes('..') && ext.test(v) ? v : null;
  const list = v => {if(!Array.isArray(v)||!v.length||v.length>100) throw Error('Cần danh sách từ 1–100 mục');return v;};
  const fig=(p,alt)=>{const u=path(p,/\.(png|jpe?g|webp|gif|avif)$/i);if(!u)throw Error('Đường dẫn ảnh không hợp lệ');return '<figure><a href="'+esc(u)+'" target="_blank" rel="noopener"><img loading="lazy" src="'+esc(u)+'" alt="'+esc(alt)+'"></a><figcaption>'+esc(alt)+'</figcaption></figure>';};
  function render(kind, source) {
    try {
      const d=JSON.parse(source); const title=d.title?'<h3>'+esc(d.title)+'</h3>':'';
      let html='';
      if(kind==='kpi') html='<div class="vj-grid">'+list(d.items).map(i=>'<div class="vj-card"><span>'+esc(i.label)+'</span><strong>'+esc(i.value)+'</strong><small>'+esc(i.note)+'</small></div>').join('')+'</div>';
      else if(kind==='progress') html=list(d.items).map(i=>{const n=num(i.value);if(n===null||n<0||n>100)throw Error('Tiến độ phải từ 0–100');return '<div class="vj-progress"><div>'+esc(i.label)+' <b>'+n+'%</b></div><progress max="100" value="'+n+'">'+n+'%</progress></div>';}).join('');
      else if(kind==='workflow'||kind==='mindmap') html='<div class="vj-flow '+(kind==='mindmap'?'vj-map':'')+'">'+list(d.items).map((i,n)=>'<div class="vj-node"><small>'+ (n+1)+'</small><b>'+esc(typeof i==='string'?i:i.label)+'</b><span>'+esc(i.note)+'</span></div>').join('')+'</div>';
      else if(kind==='chart') {
        const a=list(d.items).map(i=>({label:i.label,value:num(i.value)}));if(a.some(i=>i.value===null||i.value<0))throw Error('Biểu đồ yêu cầu số không âm');
        const max=Math.max(1,...a.map(i=>i.value)); const sum=a.reduce((s,i)=>s+i.value,0);
        const colors=['#4263eb','#0ca678','#f59f00','#ae3ec9','#e8590c','#1098ad'];
        const rows='<div class="vj-chart-rows">'+a.map(i=>'<div class="vj-bar"><span>'+esc(i.label)+'</span><div><i style="width:'+i.value/max*100+'%"></i></div><b>'+esc(i.value)+' '+esc(d.unit)+'</b></div>').join('')+'</div>';
        if(d.type==='line' && a.length>1){const pts=a.map((i,n)=>[30+n*540/(a.length-1),190-i.value/max*160]);html='<svg class="vj-line" viewBox="0 0 600 220" role="img" aria-label="'+esc(d.title||'Biểu đồ đường')+'"><path d="M30 30V190H570" fill="none" stroke="currentColor" opacity=".35"/><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#4263eb" stroke-width="3"/>'+pts.map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#4263eb"/>').join('')+'</svg>'+rows;}
        else if(d.type==='pie' && sum>0){let start=0;const stops=a.map((i,n)=>{const end=start+i.value/sum*100;const s=colors[n%colors.length]+' '+start+'% '+end+'%';start=end;return s;});html='<div class="vj-pie" style="background:conic-gradient('+stops.join(',')+')"></div><ul class="vj-legend">'+a.map((i,n)=>'<li><i style="background:'+colors[n%colors.length]+'"></i>'+esc(i.label)+' — '+esc(i.value)+' ('+(i.value/sum*100).toFixed(1)+'%)</li>').join('')+'</ul>';}
        else html=rows;
      } else if(kind==='gallery'||kind==='before-after') html='<div class="vj-grid">'+list(d.items).map(i=>fig(i.src,i.label)).join('')+'</div>';
      else if(kind==='details') html='<details><summary>'+esc(d.label||'Xem chi tiết kỹ thuật')+'</summary><div class="vj-detail">'+esc(d.text)+'</div></details>';
      else if(kind==='html-report'){const u=path(d.src,/\.html$/i);if(!u||!u.startsWith('assets/visual/'))throw Error('HTML phải nằm trong assets/visual/');html='<iframe class="vj-frame" sandbox="allow-scripts" loading="lazy" title="'+esc(d.title||'Báo cáo HTML')+'" src="'+esc(u)+'"></iframe><a href="'+esc(u)+'" target="_blank" rel="noopener">Mở báo cáo riêng</a>';}
      else if(kind==='video'){const u=path(d.src,/\.(mp4|webm)$/i);if(!u)throw Error('Video phải là MP4/WebM trong assets');html='<video controls preload="metadata" src="'+esc(u)+'"></video>';}
      else return null;
      return '<section class="vj-block">'+title+html+(d.note?'<p class="vj-note">'+esc(d.note)+'</p>':'')+'</section>';
    } catch(e){return '<div class="vj-block vj-error">Khối '+esc(kind)+' không hợp lệ: '+esc(e.message)+'</div>';}
  }
  const kinds=new Set(['kpi','progress','workflow','mindmap','chart','gallery','before-after','details','html-report','video']);
  return {render:(kind,source)=>kinds.has(kind)?render(kind,source):null};
})();