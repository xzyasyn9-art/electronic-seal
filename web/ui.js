(()=>{
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const DOC='M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6';
const ICON={
write:DOC,
make:'M9 13c2-3-1-4-1-7a4 4 0 018 0c0 3-3 4-1 7h4v4H5v-4zM5 21h14',
view:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6',
sign:'M5 11a7 7 0 0114 0v3M8 11a4 4 0 018 0c0 4 0 6-1 9M12 11c0 5-1 7-3 10M5 15c0 2 0 3-1 4M19 18l-1 2',
online:'M12 4a4 4 0 100 8 4 4 0 000-8M4 21c1-8 15-8 16 0'};
document.querySelectorAll('nav button').forEach(b=>b.insertAdjacentHTML('afterbegin',svg(ICON[b.dataset.t])));
const go=$('go');if(go){go.innerHTML=svg(ICON.sign)+'<span>المس للإمضاء</span>'}
const sel=$('tpl');sel.parentElement.hidden=true;
sel.parentElement.insertAdjacentHTML('beforebegin',`<div class="search">${svg('M11 4a7 7 0 100 14 7 7 0 000-14M16 16l5 5')}<input id="q" type="search" placeholder="دوّر على نموذج عقد" aria-label="بحث"></div><div class="cards" id="cards"></div>`);
let picked='';
function draw(){
 const q=$('q').value.trim();
 const list=[...sel.options].filter(o=>o.text.includes(q));
 $('cards').replaceChildren(...list.map(o=>{
  const b=document.createElement('button');b.type='button';b.innerHTML=svg(o.value?DOC:'M12 5v14M5 12h14');
  b.append(o.text);b.className=o.value===picked?'on':'';
  b.onclick=()=>{sel.value=o.value;sel.dispatchEvent(new Event('change'));if(sel.value===o.value)picked=o.value;draw()};
  return b}));
 if(!list.length)$('cards').textContent='مفيش نموذج بالاسم ده';
}
$('q').oninput=draw;new MutationObserver(draw).observe(sel,{childList:true});draw();
})();
