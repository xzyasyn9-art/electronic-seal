(()=>{
document.querySelector('nav').insertAdjacentHTML('beforeend','<button data-t="sign">البصمة</button>');
document.querySelector('script').insertAdjacentHTML('beforebegin',`<section id="sign">
<label>اسمك<input id="who"></label><button class="act" id="go">امضي العقد بالبصمة</button>
<label>التحقق: اختار صور العقد<input type="file" id="vimg" accept="image/png" multiple></label>
<label>واختار ملف الإثبات (json)<input type="file" id="vproof"></label>
<button class="act" id="check">اتأكد من الإمضاء</button><output id="res"></output></section>`);
const tab=document.querySelector('[data-t=sign]');
tab.onclick=()=>{document.querySelectorAll('nav button,section').forEach(e=>e.classList.remove('on'));tab.classList.add('on');$('sign').classList.add('on')};
const dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const enc=a=>btoa(String.fromCharCode(...a));
const sha=async b=>new Uint8Array(await crypto.subtle.digest('SHA-256',b));
const code=async k=>[...await sha(dec(k))].slice(0,8).map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
const join=async list=>{const out=new Uint8Array(list.length*32);for(let i=0;i<list.length;i++)out.set(await sha(list[i]),i*32);return out};
const raw=d=>{let i=3;const take=()=>{const n=d[i];let v=d.slice(i+1,i+1+n);i+=n+2;while(v.length>32)v=v.slice(1);const o=new Uint8Array(32);o.set(v,32-v.length);return o};const r=take(),s=take();return new Uint8Array([...r,...s])};

$('go').onclick=async()=>{
 const out=$('res');
 try{
  const P=window.Capacitor&&Capacitor.Plugins;
  if(!P||!P.BiometricSign)throw new Error('الإمضاء شغال في تطبيق APK بس');
  const who=$('who').value.trim();if(!who)throw new Error('اكتب اسمك');
  const {key}=await P.BiometricSign.getPublicKey();
  const id=Date.now(),kc=await code(key),urls=[];
  render();const total=$('page').options.length,cur=+$('page').value;
  for(let n=0;n<total;n++){
   render(n);const x=$('doc').getContext('2d');
   x.save();x.direction='rtl';x.textAlign='center';x.fillStyle='#8c1c33';x.font='26px serif';
   x.fillText(`أمضى بالبصمة: ${who} - ${new Date().toLocaleDateString('ar-EG')}`,620,1700,1100);
   x.fillText(`كود المفتاح: ${kc}`,620,1736);x.restore();
   urls.push($('doc').toDataURL('image/png'));
  }
  render(cur);
  const data=await join(urls.map(u=>dec(u.split(',')[1])));
  const {signature}=await P.BiometricSign.sign({data:enc(data)});
  const files=[];
  for(let n=0;n<total;n++)files.push((await P.Filesystem.writeFile({path:`khtam-${id}-${n+1}.png`,data:urls[n].split(',')[1],directory:'CACHE'})).uri);
  files.push((await P.Filesystem.writeFile({path:`khtam-${id}.json`,data:JSON.stringify({key,signature}),directory:'CACHE',encoding:'utf8'})).uri);
  out.textContent='تم الإمضاء. كود مفتاحك: '+kc;
  await P.Share.share({title:'عقد ممضي',files});
 }catch(e){out.textContent=e.message}
};

$('check').onclick=async()=>{
 const out=$('res');
 try{
  const imgs=[...$('vimg').files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  if(!imgs.length||!$('vproof').files[0])throw new Error('اختار الصور وملف الإثبات');
  const {key,signature}=JSON.parse(await $('vproof').files[0].text());
  const data=await join(await Promise.all(imgs.map(f=>f.arrayBuffer())));
  const pub=await crypto.subtle.importKey('spki',dec(key),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pub,raw(dec(signature)),data);
  out.textContent=ok?`✅ الملف ما اتغيرش، وممضي بالمفتاح ${await code(key)}. قارن الكود ده بالكود اللي صاحبه يقولهولك بنفسه.`:'❌ الملف اتغير أو الإثبات مش بتاعه';
 }catch(e){out.textContent='ما قدرتش أتحقق: '+e.message}
};
})();
