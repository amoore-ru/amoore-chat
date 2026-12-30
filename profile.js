/* Профиль: Системные → Профиль → Бот → Баллы → Безопасность. Адрес вкладки: #profile/<id>. */
window.amooreProfile=function(sb){
var root=document.getElementById('profile'),TABS=[['system','Оформление'],['notify','Уведомления'],['profile','Изменить профиль'],['bot','Характер amoore'],['rewards','Баллы'],['security','Конфиденциальность']];
function el(tag,parent,props){var e=Object.assign(document.createElement(tag),props||{});parent.appendChild(e);return e}
function store(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}
function prefs(){var d=document.documentElement;d.style.setProperty('--fs',(localStorage.getItem('fs')||16)+'px');d.toggleAttribute('data-noglass',localStorage.getItem('glass')==='off')}
prefs();
var IC={system:['#3a9be8','M12 4a8 8 0 1 0 0 16zM12 4a8 8 0 0 1 0 16'],notify:['#e5484d','M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4'],profile:['#e8684a','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-8 15-8 16 0'],bot:['#8e6cf0','M5 8h14v11H5zM12 8V4M9 13v1M15 13v1'],rewards:['#d4a94e','M12 3l2.6 5.8 6.4.7-4.8 4.3 1.4 6.2-5.6-3.2-5.6 3.2 1.4-6.2L3 9.5l6.4-.7z'],security:['#8e8e93','M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3'],tg:['#2aa5e0','M21 4 3 11l6 2 2 6 3-4 5 4z'],help:['#f0a030','M4 5h16v11H9l-5 4z']};
function css(){if(document.getElementById('st-css'))return;el('style',document.head,{id:'st-css',textContent:'#profile{--card:#1c1c1e;--line:rgba(128,128,128,.25)}html[data-theme=light] #profile{--card:#fff}.st-head{flex:none;text-align:center;padding:0 0 12px}.st-ava{width:76px;height:76px;border-radius:50%;margin:0 auto 10px;display:grid;place-items:center;font-size:40px;font-weight:700;background:linear-gradient(135deg,#e6c36a,#a67c1f);color:#fff}.st-head h2{margin:0}.st-head p{margin:4px 0;color:#8e8e93}.st-card{flex:none;background:var(--card);border-radius:26px;margin:0 0 18px;overflow:hidden}#profile .st-row{display:flex;align-items:center;width:100%;min-height:49px;padding:0 0 0 16px;margin:0;border:0;border-radius:0;background:none;color:inherit;font:inherit;text-align:left;text-decoration:none}.st-row i{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;margin-right:13px;flex:none}.st-row svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}.st-row span{flex:1;align-self:stretch;display:flex;align-items:center;justify-content:space-between;padding-right:16px;white-space:nowrap}.st-row span::after{content:"›";color:#8e8e93;font-size:22px}.st-row+.st-row span{border-top:1px solid var(--line)}.st-top{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;margin-bottom:16px}.st-top h3{margin:0;text-align:center;font-size:17px}#profile .st-ok{background:#d4a94e;color:#000;border:0}#profile .pane[data-tab=profile] input,#profile .pane[data-tab=profile] textarea{background:var(--card);border:0;border-radius:18px;padding:14px 16px}#profile .st-back{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:inherit;font-size:26px;padding:0}'})}
function row(card,key,label,href){var r=el(href?'a':'button',card,{className:'st-row'});if(href){r.href=href;r.target='_blank';r.rel='noopener'}else{r.type='button';r.onclick=function(){open(key)}}var i=el('i',r);i.style.background=IC[key][0];i.innerHTML='<svg viewBox="0 0 24 24"><path d="'+IC[key][1]+'"/></svg>';el('span',r,{textContent:label})}
async function list(){var head=el('div',root,{className:'st-head'}),ava=el('div',head,{className:'st-ava',textContent:'a'}),name=el('h2',head,{textContent:'amoore ID'}),sub=el('p',head,{textContent:'Настройки'});
 [['profile','security'],['system','notify'],['bot','rewards']].forEach(function(g){var c=el('div',root,{className:'st-card'});g.forEach(function(k){row(c,k,TABS.filter(function(t){return t[0]===k})[0][1])})});
 var c=el('div',root,{className:'st-card'});row(c,'tg','amoore в Telegram','https://t.me/asoave_bot');row(c,'help','Поддержка','https://t.me/amoore_support');
 var u=(await sb.auth.getSession()).data.session;u=u&&u.user;if(u&&head.isConnected){name.textContent=u.email.split('@')[0];sub.textContent=u.email;ava.textContent=u.email[0].toUpperCase()}}
async function open(id){
 css();if(!TABS.some(function(t){return t[0]===id}))id='';
 history.replaceState(null,'',id?'#profile/'+id:'#profile');root.textContent='';
 if(!id)return list();
 var top=el('div',root,{className:'st-top'});el('button',top,{type:'button',className:'st-back',textContent:'‹',ariaLabel:'Назад',onclick:function(){open('')}});el('h3',top,{textContent:TABS.filter(function(t){return t[0]===id})[0][1]});
 var box=el('div',root,{className:'pane'}),note=el('p',root,{className:'note',role:'status'});
 if(id==='profile'){var x=top.querySelector('.st-back');x.textContent='✕';var ok=el('button',top,{type:'button',className:'st-back st-ok',textContent:'✓',ariaLabel:'Сохранить',onclick:function(){var g=box.querySelector('button.gold');if(g)g.click()}})}
 var user=(await sb.auth.getSession()).data.session;user=user&&user.user;
 if(!box.isConnected)return;
 box.dataset.tab=id;
 if(id==='notify'){
   if(!user)el('p',box,{textContent:'Войдите в amoore ID, чтобы включить уведомления.'});
  var key=(document.querySelector('meta[name=amoore-vapid-public-key]')||{}).content;
  if(!key||!('PushManager'in window))el('p',box,{textContent:'На этом устройстве push недоступен. На iPhone добавьте сайт на экран «Домой».'});
   if(user&&key&&'PushManager'in window)el('button',box,{textContent:'Включить уведомления',onclick:async function(){try{
   if(await Notification.requestPermission()!=='granted'){note.textContent='Уведомления запрещены в настройках устройства.';return}
   var raw=atob(key.replace(/-/g,'+').replace(/_/g,'/')),reg=await navigator.serviceWorker.ready;
   var j=(await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(raw,function(c){return c.charCodeAt(0)})})).toJSON();
   await sb.from('push_subscriptions').delete().eq('endpoint',j.endpoint);
   var r=await sb.from('push_subscriptions').insert({endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,user_agent:navigator.userAgent.slice(0,300)});if(r.error)throw r.error;note.textContent='Уведомления включены.'}catch(e){note.textContent='Не удалось включить уведомления.'}}});
   return}
 if(id==='system'){
  el('label',box,{textContent:'Тема'});var th=el('select',box);[['','Системная'],['dark','Чёрная'],['light','Белая']].forEach(function(o){el('option',th,{value:o[0],textContent:o[1]})});th.value=localStorage.getItem('theme')||'';
  th.onchange=function(){store('theme',th.value||null);document.documentElement.dataset.theme=th.value||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')};
  return}
 if(!user){el('p',box,{textContent:'Войдите в amoore ID.'});el('button',box,{className:'gold',textContent:'Войти',onclick:function(){document.getElementById('app').hidden=true;document.getElementById('auth').hidden=false}});return}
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
