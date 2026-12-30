(()=>{
const URL_='https://gqkhlqslycjexbdesuji.supabase.co',KEY='sb_publishable_m2DL2JggJg2uVr7lRjkMTg_Kk8OvEWB';
let token=null;
async function api(path,body){
 const h={apikey:KEY,'Content-Type':'application/json'};
 if(token)h.Authorization='Bearer '+token;
 const r=await fetch(URL_+path,{method:body?'POST':'GET',headers:h,body:body&&JSON.stringify(body)});
 const t=await r.text(),j=t?JSON.parse(t):null;
 if(!r.ok){const e=new Error((j&&(j.msg||j.message||j.error_description))||'خطأ '+r.status);e.code=j&&j.code;throw e}
 return j;
}
document.querySelector('nav').insertAdjacentHTML('beforeend','<button data-t="online">حسابي</button>');
document.querySelector('script').insertAdjacentHTML('beforebegin',`<section id="online">
<div id="auth"><label>الإيميل<input id="mail" type="email"></label><label>كلمة السر<input id="pass" type="password"></label>
<button class="act" id="login">ادخل</button><button class="act" id="signup">اعمل حساب جديد</button></div>
<div id="mine" hidden><label>سجّل اسم ختمك<input id="org"></label><button class="act" id="reg">سجّل الختم باسمي</button>
<label>أختامي<select id="seals"></select></label>
<label>سجّل صور عقد ممضي<input type="file" id="up" accept="image/png" multiple></label><button class="act" id="send">سجّل العقد</button>
<button class="act" id="out">خروج</button></div>
<label>اتأكد من أي عقد (من غير حساب)<input type="file" id="chk" accept="image/png" multiple></label><button class="act" id="ver">اتأكد</button>
<output id="msg"></output></section>`);
const tab=document.querySelector('[data-t=online]');
tab.onclick=()=>{document.querySelectorAll('nav button,section').forEach(e=>e.classList.remove('on'));tab.classList.add('on');$('online').classList.add('on')};
const say=t=>$('msg').textContent=t;
const run=(id,fn)=>$(id).onclick=async()=>{$(id).disabled=true;say('لحظة...');try{await fn()}catch(e){say(e.message)}$(id).disabled=false};
const hash=async f=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()))].map(b=>b.toString(16).padStart(2,'0')).join('');
const files=id=>{const l=[...$(id).files];if(!l.length)throw new Error('اختار صورة العقد');return l};

async function seals(){
 const l=await api('/rest/v1/seals?select=id,org_name');
 $('seals').replaceChildren(...l.map(s=>new Option(s.org_name,s.id)));
}
async function enter(s){
 token=s.access_token;try{localStorage.khtamR=s.refresh_token}catch(e){}
 $('auth').hidden=true;$('mine').hidden=false;await seals();say('أهلا بيك');
}
const creds=()=>({email:$('mail').value.trim(),password:$('pass').value});
run('login',async()=>enter(await api('/auth/v1/token?grant_type=password',creds())));
run('signup',async()=>{const s=await api('/auth/v1/signup',creds());if(s.access_token)await enter(s);else say('افتح إيميلك وأكد الحساب، وبعدين ادخل')});
run('out',async()=>{token=null;delete localStorage.khtamR;location.reload()});
run('reg',async()=>{
 try{await api('/rest/v1/seals',{org_name:$('org').value.trim()})}
 catch(e){throw new Error(e.code==='23505'?'الاسم ده متسجل لحد تاني':e.code==='23514'?'الاسم غير مسموح أو قصير':e.message)}
 await seals();say('الختم اتسجل باسمك');
});
run('send',async()=>{
 const seal_id=$('seals').value;if(!seal_id)throw new Error('سجّل ختم الأول');
 for(const f of files('up')){
  try{await api('/rest/v1/signatures',{doc_hash:await hash(f),seal_id})}
  catch(e){if(e.code!=='23505')throw e;throw new Error('الملف ده متسجل قبل كده')}
 }
 say('العقد اتسجل');
});
run('ver',async()=>{
 const out=[];
 for(const f of files('chk')){
  const [r]=await api('/rest/v1/rpc/verify_doc',{h:await hash(f)});
  out.push(r?`✅ ${f.name}: متسجل بختم «${r.org_name}» يوم ${new Date(r.registered_at).toLocaleString('ar-EG')}`:`❌ ${f.name}: مش متسجل أو اتغير`);
 }
 say(out.join(' | '));
});

api('/rest/v1/templates?select=id,title,body').then(l=>l.forEach(t=>{TPL['s'+t.id]=[t.title,t.body];$('tpl').add(new Option(t.title,'s'+t.id))})).catch(()=>{});
let old;try{old=localStorage.khtamR}catch(e){}
if(old)api('/auth/v1/token?grant_type=refresh_token',{refresh_token:old}).then(enter).catch(()=>{});
})();
