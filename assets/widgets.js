/* Reusable lesson widgets — STRUCT AU course.
   Teach.quiz(el, questions)        questions: [{q, options:[...], answer:index, why}]
   Teach.labelDrill(el, items, opts?)  items: [{n, answer, options?}] -> dropdown per numbered marker
                                       opts: {placeholder, okMsg}
   Teach.orderDrill(el, steps, opts?)  steps: correct order array; user clicks to rebuild order
                                       opts: {okMsg, prompt}
*/
(function(){
  const $ = (tag, attrs={}, html='') => { const e=document.createElement(tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]); if (html) e.innerHTML=html; return e; };
  const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
  const resolve = el => typeof el==='string' ? document.querySelector(el) : el;

  function quiz(el, questions){
    el = resolve(el); let answered=0, correct=0;
    const score = $('div',{class:'score'});
    questions.forEach((item, qi) => {
      const box = $('div',{class:'q'}); box.appendChild($('div',{class:'stem'}, (qi+1)+'. '+item.q));
      const fb = $('div',{class:'fb'});
      item.options.forEach((opt, oi) => {
        const lab = $('label'); const inp = $('input',{type:'radio',name:'q'+qi+'_'+Math.random().toString(36).slice(2)});
        lab.appendChild(inp); lab.appendChild(document.createTextNode(opt));
        inp.addEventListener('change', () => {
          box.querySelectorAll('input').forEach(i => i.disabled = true);
          const labels = box.querySelectorAll('label');
          labels[item.answer].classList.add('correct');
          answered++;
          if (oi === item.answer){ correct++; fb.className='fb ok'; fb.innerHTML='Đúng. '+(item.why||''); }
          else { lab.classList.add('wrong'); fb.className='fb bad'; fb.innerHTML='Chưa đúng. '+(item.why||''); }
          score.textContent = 'Điểm: '+correct+' / '+questions.length + (answered===questions.length ? (correct===questions.length?' — xuất sắc!':' — làm lại câu sai vào ngày mai.') : '');
        });
        box.appendChild(lab);
      });
      box.appendChild(fb); el.appendChild(box);
    });
    el.appendChild(score);
  }

  function labelDrill(el, items, opts={}){
    el = resolve(el);
    const all = shuffle(items.map(i => i.answer));
    const rows = items.map(item => {
      const row = $('div',{class:'drill-row'}); row.appendChild($('span',{class:'num'}, String(item.n)));
      const sel = $('select'); sel.appendChild($('option',{value:''}, opts.placeholder || '— chọn tên —'));
      (item.options || all).forEach(o => sel.appendChild($('option',{value:o}, o)));
      row.appendChild(sel); const mark=$('span',{class:'fb'}); row.appendChild(mark); el.appendChild(row);
      return {row, sel, mark, item};
    });
    const res = $('div',{class:'score'});
    const check = $('button',{},'Kiểm tra'); const show = $('button',{class:'ghost'},'Xem đáp án');
    check.onclick = () => { let ok=0; rows.forEach(r => { const good = r.sel.value===r.item.answer;
        r.row.className='drill-row '+(good?'ok':'bad'); r.mark.textContent = good?'✓':'✗'; r.mark.className='fb '+(good?'ok':'bad'); if(good) ok++; });
      res.textContent = ok+' / '+rows.length+' đúng' + (ok===rows.length?(opts.okMsg||' — bạn đã gọi đúng tên mọi cấu kiện.'):' — sửa các ô đỏ rồi kiểm tra lại.'); };
    show.onclick = () => rows.forEach(r => { r.mark.textContent = '→ '+r.item.answer; r.mark.className='fb'; });
    el.appendChild(check); el.appendChild(show); el.appendChild(res);
  }

  function orderDrill(el, steps, opts={}){
    el = resolve(el); let seq=[];
    const pool = $('div',{class:'order-pool'}); const out = $('div',{class:'order-seq'}); const res=$('div',{class:'score'});
    const render = () => {
      pool.innerHTML=''; out.innerHTML='';
      shuffled.forEach(s => { if (seq.includes(s)) return; const b=$('button',{},s); b.onclick=()=>{seq.push(s);render();}; pool.appendChild(b); });
      seq.forEach((s,i) => { out.appendChild($('span',{class:'chip'}, (i+1)+'. '+s)); });
    };
    const shuffled = shuffle(steps);
    const check = $('button',{},'Kiểm tra'); const undo=$('button',{class:'ghost'},'Bỏ bước cuối'); const reset=$('button',{class:'ghost'},'Làm lại');
    check.onclick = () => { let ok=0; out.querySelectorAll('.chip').forEach((c,i)=>{ const good = seq[i]===steps[i]; c.classList.add(good?'ok':'bad'); if(good) ok++; });
      res.textContent = seq.length<steps.length ? 'Chưa xếp hết các bước.' : (ok===steps.length ? (opts.okMsg || 'Chuẩn! Đây là load path từ mái xuống móng.') : ok+' / '+steps.length+' đúng vị trí — các ô đỏ nằm sai chỗ.'); };
    undo.onclick = () => { seq.pop(); render(); res.textContent=''; };
    reset.onclick = () => { seq=[]; render(); res.textContent=''; };
    el.appendChild($('div',{class:'fb'}, opts.prompt || 'Bấm theo thứ tự (từ trên xuống):')); el.appendChild(pool);
    el.appendChild($('div',{class:'fb'},'Thứ tự của bạn:')); el.appendChild(out);
    el.appendChild(check); el.appendChild(undo); el.appendChild(reset); el.appendChild(res);
    render();
  }

  window.Teach = {quiz, labelDrill, orderDrill};
})();
