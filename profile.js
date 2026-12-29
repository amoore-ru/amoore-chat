/* Профиль: Системные → Профиль → Бот → Баллы → Безопасность. Адрес вкладки: #profile/<id>. */
window.amooreProfile=function(sb){
var root=document.getElementById('profile'),TABS=[['system','Системные'],['profile','Профиль'],['bot','Бот'],['rewards','Баллы'],['security','Безопасность']];
function el(tag,parent,props){var e=Object.assign(document.createElement(tag),props||{});parent.appendChild(e);return e}
function store(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}
function prefs(){var d=document.documentElement;d.style.setProperty('--fs',(localStorage.getItem('fs')||16)+'px');d.toggleAttribute('data-noglass',localStorage.getItem('glass')==='off')}
prefs();
async function open(id){
 if(!TABS.some(function(t){return t[0]===id}))id='system';
 history.replaceState(null,'','#profile/'+id);root.textContent='';
 var bar=el('div',root,{className:'tabs',role:'tablist'});
 TABS.forEach(function(t){var b=el('button',bar,{textContent:t[1],role:'tab',onclick:function(){open(t[0])}});b.setAttribute('aria-selected',t[0]===id);if(t[0]===id)setTimeout(function(){b.scrollIntoView({block:'nearest',inline:'center'})})});
 var box=el('div',root,{className:'pane'}),note=el('p',root,{className:'note',role:'status'});
 var user=(await sb.auth.getSession()).data.session;user=user&&user.user;
 if(!box.isConnected)return;
 box.dataset.tab=id;
 if(id==='system'){
  el('label',box,{textContent:'Тема'});var th=el('select',box);[['','Системная'],['dark','Чёрная'],['light','Белая']].forEach(function(o){el('option',th,{value:o[0],textContent:o[1]})});th.value=localStorage.getItem('theme')||'';
  th.onchange=function(){store('theme',th.value||null);document.documentElement.dataset.theme=th.value||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')};
  var key=(document.querySelector('meta[name=amoore-vapid-public-key]')||{}).content;
  if(user&&key&&'PushManager'in window)el('button',box,{textContent:'Включить уведомления',onclick:async function(){try{
   if(await Notification.requestPermission()!=='granted'){note.textContent='Уведомления запрещены в настройках устройства.';return}
   var raw=atob(key.replace(/-/g,'+').replace(/_/g,'/')),reg=await navigator.serviceWorker.ready;
   var j=(await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(raw,function(c){return c.charCodeAt(0)})})).toJSON();
   await sb.from('push_subscriptions').delete().eq('endpoint',j.endpoint);
   var r=await sb.from('push_subscriptions').insert({endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,user_agent:navigator.userAgent.slice(0,300)});if(r.error)throw r.error;note.textContent='Уведомления включены.'}catch(e){note.textContent='Не удалось включить уведомления.'}}});
  return}
 if(!user){el('p',box,{textContent:'Войдите в Amoore ID.'});el('button',box,{className:'gold',textContent:'Войти',onclick:function(){document.getElementById('app').hidden=true;document.getElementById('auth').hidden=false}});return}
 if(id==='security'){
  var pw=el('input',box,{type:'password',placeholder:'Новый пароль',minLength:8,autocomplete:'new-password'});
  el('button',box,{textContent:'Сменить пароль',onclick:async function(){if(pw.value.length<8){note.textContent='Нужно не меньше 8 символов.';return}var r=await sb.auth.updateUser({password:pw.value});note.textContent=r.error?'Пароль не изменён.':'Пароль изменён.';pw.value=''}});
  el('button',box,{textContent:'Выйти на всех устройствах',onclick:function(){sb.auth.signOut({scope:'global'})}});
  var us=await sb.from('user_sessions').select('user_agent,last_seen_at').eq('user_id',user.id).order('last_seen_at',{ascending:false}).limit(10);if(!box.isConnected)return;
  (us.data||[]).forEach(function(x){el('p',box,{className:'card',textContent:(x.user_agent||'Устройство').slice(0,80)+'\n'+new Date(x.last_seen_at).toLocaleString('ru')})});
  el('button',box,{textContent:'Завершить другие сессии',onclick:async function(){var r=await sb.rpc('revoke_other_sessions');note.textContent=r.error?'Не получилось. Попробуйте ещё раз.':'Другие сессии завершены.'}});return}
 if(id==='bot'){
  var q=await sb.from('bot_settings').select('*').eq('user_id',user.id).eq('mode','private').maybeSingle();
  if(!box.isConnected)return;
  if(q.error){note.textContent='Настройки не загрузились. Откройте вкладку ещё раз.';return}
  var row=q.data||{},f={};
  [['formality','Официальность'],['responsiveness','Отзывчивость'],['sincerity','Искренность'],['artistry','Художественность']].forEach(function(s){
   var l=el('label',box,{textContent:s[1]+' '}),out=el('b',l);f[s[0]]=el('input',box,{type:'range',min:0,max:100,step:1,value:row[s[0]]==null?50:row[s[0]],oninput:function(){out.textContent=this.value}});out.textContent=f[s[0]].value});
  [['company_name','Компания'],['website_url','Сайт (https://)'],['working_hours','Часы работы'],['custom_instructions','Инструкция']].forEach(function(s){
   f[s[0]]=el(s[0]==='custom_instructions'?'textarea':'input',box,{placeholder:s[1],value:row[s[0]]||''});f[s[0]].setAttribute('aria-label',s[1])});
  var collect=function(){var o={mode:'private'};for(var k in f)o[k]=f[k].type==='range'?+f[k].value:f[k].value.trim();return o};
  el('button',box,{className:'gold',textContent:'Сохранить',onclick:async function(){var o=collect();if(o.website_url&&o.website_url.indexOf('https://')!==0){note.textContent='Адрес сайта должен начинаться с https://';return}o.user_id=user.id;var r=await sb.from('bot_settings').upsert(o,{onConflict:'user_id,mode'});note.textContent=r.error?'Не сохранено. Попробуйте ещё раз.':'Сохранено.'}});
  el('button',box,{textContent:'Показать пример ответа',onclick:async function(){var btn=this;btn.disabled=true;note.textContent='amoore печатает…';var r=await sb.functions.invoke('bot-preview',{body:collect()});btn.disabled=false;note.textContent=r.error||!r.data.text?'Пример не получен. Попробуйте ещё раз.':r.data.text}});return}
 var p=(await sb.from('profiles').select('username,display_name,avatar_url,rewards_balance').eq('id',user.id).maybeSingle()).data;
 if(!box.isConnected)return;
 if(!p){note.textContent='Профиль не загрузился.';return}
 if(id==='rewards'){el('h1',box,{textContent:p.rewards_balance||0});el('p',box,{textContent:'amoore coins'});
  if(p.username){var link='https://amoore.cc.cd/?ref='+encodeURIComponent(p.username);el('p',box,{textContent:'Пригласите друга: вы оба получите по 50 coins.'});el('button',box,{textContent:'Скопировать ссылку',onclick:function(){navigator.clipboard.writeText(link).then(function(){note.textContent='Ссылка скопирована.'},function(){note.textContent=link})}})}
  var h=await sb.from('rewards_log').select('delta,reason,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(30);if(!box.isConnected)return;
  if(h.error)note.textContent='История не загрузилась.';else h.data.forEach(function(x){el('p',box,{className:'card',textContent:(x.delta>0?'+':'')+x.delta+' · '+x.reason+' · '+new Date(x.created_at).toLocaleDateString('ru')})});return}
 if(p.avatar_url&&p.avatar_url.indexOf('https://')===0)el('img',box,{src:p.avatar_url,alt:'',className:'photo'});
 el('h2',box,{textContent:p.display_name||p.username||user.email});if(p.username)el('p',box,{textContent:'/u/'+p.username});
 el('button',box,{textContent:'Выйти',onclick:function(){sb.auth.signOut()}});
}
return open;
};
