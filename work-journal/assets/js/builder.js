/* Visual Report Builder — local-only authoring, no API. */
window.WJBuilder = (() => {
  const types = [
    ['kpi','KPI / Kết quả nổi bật'],['bar','Biểu đồ cột'],['line','Biểu đồ đường'],['pie','Biểu đồ tròn'],
    ['progress','Thanh tiến độ'],['workflow','Luồng xử lý'],['mindmap','Mindmap cơ bản'],
    ['before-after','Trước & sau'],['gallery','Bộ ảnh minh chứng'],['html-report','Báo cáo HTML'],['video','Video'],['details','Chi tiết thu gọn']
  ];
  const media = new Set(['html-report','video']);
  const images = new Set(['gallery','before-after']);
  const numeric = new Set(['bar','line','pie','progress']);
  const chart = new Set(['bar','line','pie']);
  const field = (label, placeholder, cls, type='text') => {
    const wrap=document.createElement('label');wrap.className='vjb-field';
    const caption=document.createElement('span');caption.textContent=label;
    const input=document.createElement('input');input.type=type;input.className=cls;input.placeholder=placeholder;
    wrap.append(caption,input);return wrap;
  };
  function mount(root, options = {}){
    root.innerHTML='<div class="vjb-layout"><section class="vjb-panel"><h2>1. Nhập nội dung</h2><label class="vjb-field"><span>Loại báo cáo</span><select id="vjb-type"></select></label><label class="vjb-field"><span>Tiêu đề</span><input id="vjb-title" placeholder="Ví dụ: Kết quả tối ưu website"></label><div id="vjb-fields"></div><button type="button" class="btn" id="vjb-add">+ Thêm dòng</button><label class="vjb-field"><span>Ghi chú / nguồn dữ liệu (tùy chọn)</span><textarea id="vjb-note" rows="2" placeholder="Nguồn số liệu hoặc cách đo"></textarea></label><p class="vjb-hint">Chỉ nhập dữ liệu đã được phép công khai nếu định đưa lên GitHub.</p></section><section class="vjb-panel"><h2>2. Xem trước</h2><div id="vjb-preview" class="md" aria-live="polite"></div><div class="vjb-actions"><button type="button" class="btn" id="vjb-save">Thêm vào bản nháp</button></div><p id="vjb-status" role="status"></p></section></div><section class="vjb-panel vjb-draft"><h2>3. Bản nháp báo cáo</h2><p class="vjb-hint">Thêm nhiều khối theo thứ tự, sau đó sao chép hoặc tải Markdown. Dữ liệu chưa được lưu vào kho mã nguồn.</p><div id="vjb-blocks"></div><div class="vjb-actions"><button type="button" class="btn" id="vjb-copy">Sao chép Markdown</button><button type="button" class="btn" id="vjb-download">Tải tệp Markdown (.md)</button><button type="button" class="btn ghost" id="vjb-clear">Xóa bản nháp</button></div><label class="vjb-field"><span>Nội dung Markdown</span><textarea id="vjb-output" rows="8" readonly></textarea></label><p id="vjb-copy-status" role="status"></p></section>';
    const $=s=>root.querySelector(s);
    const select=$('#vjb-type'), fields=$('#vjb-fields'), add=$('#vjb-add'), preview=$('#vjb-preview'), save=$('#vjb-save'), status=$('#vjb-status'), output=$('#vjb-output');
    const draft=[];
    if (options.insert) { root.querySelector('.vjb-draft').hidden=true; save.textContent='Chèn vào báo cáo'; }
    for(const [id,name] of types){const opt=document.createElement('option');opt.value=id;opt.textContent=name;select.append(opt);}
    const val=s=>$(s)?.value.trim()||'';
    function row(){
      const k=select.value, el=document.createElement('div');el.className='vjb-row';
      el.append(field(k==='mindmap'?'Nút / nhánh':'Nhãn',images.has(k)?'Ảnh trước / ảnh sau':'Tên mục','.vjb-label'.slice(1)));
      if(images.has(k))el.append(field('Đường dẫn ảnh','assets/images/ten.png','vjb-value'));
      else if(k==='kpi')el.append(field('Kết quả','Ví dụ: 12 hoặc 3 giờ','vjb-value'),field('Ghi chú','Tùy chọn','vjb-row-note'));
      else if(numeric.has(k)){const f=field(k==='progress'?'Tiến độ (%)':'Giá trị','0','vjb-value','number');const i=f.querySelector('input');i.min='0';i.step='any';if(k==='progress')i.max='100';el.append(f);}
      else el.append(field('Mô tả','Tùy chọn','vjb-row-note'));
      const del=document.createElement('button');del.type='button';del.className='btn ghost';del.textContent='Xóa dòng';del.addEventListener('click',()=>{el.remove();refresh();});
      el.append(del);fields.querySelector('.vjb-rows').append(el);
    }
    function setup(){
      const k=select.value;fields.replaceChildren();
      add.hidden=media.has(k)||k==='details';
      if(media.has(k))fields.append(field('Đường dẫn file',k==='video'?'assets/video/demo.mp4':'assets/visual/demo.html','vjb-src'));
      else if(k==='details'){fields.append(field('Nhãn mở rộng','Xem chi tiết kỹ thuật','vjb-detail-label'));const l=document.createElement('label');l.className='vjb-field';l.textContent='Nội dung chi tiết';const t=document.createElement('textarea');t.className='vjb-detail-text';t.rows=5;l.append(t);fields.append(l);}
      else{if(chart.has(k))fields.append(field('Đơn vị (tùy chọn)','việc, USD, giờ','vjb-unit'));const rows=document.createElement('div');rows.className='vjb-rows';fields.append(rows);row();if(k==='before-after'||k==='line')row();}
      refresh();
    }
    function collect(){
      const k=select.value,title=val('#vjb-title'),note=val('#vjb-note');const d={};if(title)d.title=title;if(note)d.note=note;
      if(media.has(k)){d.src=val('.vjb-src');if(!d.src)throw Error('Nhập đường dẫn file.');}
      else if(k==='details'){d.label=val('.vjb-detail-label')||'Xem chi tiết kỹ thuật';d.text=val('.vjb-detail-text');if(!d.text)throw Error('Nhập nội dung chi tiết.');}
      else{d.items=[...fields.querySelectorAll('.vjb-row')].map(el=>{
        const get=c=>el.querySelector(c)?.value.trim()||'';const label=get('.vjb-label'),value=get('.vjb-value'),note=get('.vjb-row-note');
        if(!label)throw Error('Nhập nhãn cho từng dòng.');
        if(images.has(k)){if(!value)throw Error('Nhập đường dẫn ảnh.');return {label,src:value};}
        if(numeric.has(k)){if(value===''||!Number.isFinite(Number(value))||Number(value)<0||(k==='progress'&&Number(value)>100))throw Error('Giá trị không hợp lệ.');return {label,value:Number(value)};}
        if(k==='kpi'){if(!value)throw Error('Nhập kết quả KPI.');return {label,value,note};}
        return {label,note};
      });if(!d.items.length||d.items.length>100)throw Error('Cần từ 1–100 dòng.');if(k==='before-after'&&d.items.length!==2)throw Error('Cần đúng hai ảnh.');if(k==='line'&&d.items.length<2)throw Error('Cần ít nhất hai điểm.');if(k==='pie'&&!d.items.some(i=>i.value>0))throw Error('Biểu đồ tròn cần tổng lớn hơn 0.');if(chart.has(k)){d.type=k;d.unit=val('.vjb-unit');}}
      const kind=chart.has(k)?'chart':k;
      const html=window.WJVisual.render(kind,JSON.stringify(d));
      if(!html||html.includes('class="vj-block vj-error"'))throw Error('Dữ liệu hoặc đường dẫn không hợp lệ.');
      return {kind,d,html};
    }
    function refresh(){try{const b=collect();preview.innerHTML=b.html;save.disabled=false;}catch(e){preview.textContent=e.message;save.disabled=true;}}
    function sync(){
      const box=$('#vjb-blocks');box.replaceChildren();
      draft.forEach((b,i)=>{const line=document.createElement('div');line.className='vjb-draft-row';const label=document.createElement('span');label.textContent=(i+1)+'. '+(b.d.title||b.d.label||b.kind);line.append(label);
        for(const [name,delta] of [['↑',-1],['↓',1],['Xóa',0]]){const btn=document.createElement('button');btn.type='button';btn.className='btn ghost';btn.textContent=name;btn.setAttribute('aria-label',name==='Xóa'?'Xóa khối':delta<0?'Đưa khối lên':'Đưa khối xuống');btn.disabled=delta!==0&&(i+delta<0||i+delta>=draft.length);btn.onclick=()=>{if(!delta)draft.splice(i,1);else [draft[i],draft[i+delta]]=[draft[i+delta],draft[i]];sync();};line.append(btn);}
        box.append(line);});
      const fence=String.fromCharCode(96).repeat(3);
      output.value=draft.map(b=>fence+b.kind+'\n'+JSON.stringify(b.d,null,2)+'\n'+fence).join('\n\n');
      $('#vjb-copy').disabled=$('#vjb-download').disabled=$('#vjb-clear').disabled=!draft.length;
    }
    select.addEventListener('change',setup);root.addEventListener('input',e=>{if(e.target!==output)refresh();});add.onclick=()=>{row();refresh();};
    save.onclick=()=>{try{const b=collect();if(options.insert){const f=String.fromCharCode(96).repeat(3);options.insert(f+b.kind+'\n'+JSON.stringify(b.d,null,2)+'\n'+f);status.textContent='Đã chèn vào báo cáo.';}else{draft.push(b);sync();status.textContent='Đã thêm khối vào bản nháp.';}}catch(e){status.textContent=e.message;}};
    $('#vjb-copy').onclick=async()=>{try{await navigator.clipboard.writeText(output.value);$('#vjb-copy-status').textContent='Đã sao chép. Dán vào file báo cáo .md.';}catch{output.focus();output.select();$('#vjb-copy-status').textContent='Đã chọn nội dung. Nhấn Ctrl+C để sao chép.';}};
    $('#vjb-download').onclick=()=>{const url=URL.createObjectURL(new Blob([output.value+'\n'],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='visual-report.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
    $('#vjb-clear').onclick=()=>{if(confirm('Xóa toàn bộ bản nháp hiện tại?')){draft.length=0;sync();}};
    setup();sync();
  }
  return {mount};
})();