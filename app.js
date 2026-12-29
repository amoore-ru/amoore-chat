(function(){
var $=function(s){return document.querySelector(s)},sb=supabase.createClient('https://wogouiecoigzmxqccnsk.supabase.co','sb_publishable_iGhPrxcxzUuop_bKdy-k7g_zWPzTT8Q',{auth:{storageKey:'amoore-id-amoore-chat',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
var API=$('meta[name=amoore-api]').content,feed=$('#feed'),ta=$('textarea'),go=$('#go'),ctl=null,uid=null;
setTimeout(function(){$('#splash').remove()},1400);
function theme(t,keep){document.documentElement.dataset.theme=t;if(!keep)localStorage.setItem('theme',t)}
theme(localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'),true);
$('#theme').onclick=function(){theme(document.documentElement.dataset.theme==='dark'?'light':'dark')};
function el(tag,cls,text,parent){var e=document.createElement(tag);e.className=cls;e.textContent=text;(parent||feed).appendChild(e);return e}
function day(date){var d=new Date(date||Date.now()),k=d.toDateString(),n=new Date();if(feed.querySelector('.day[data-d="'+k+'"]'))return;var t=d.toDateString()===n.toDateString();n.setDate(n.getDate()-1);el('div','day',t?'Сегодня':k===n.toDateString()?'Вчера':d.toLocaleDateString('ru',{day:'numeric',month:'long',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'})).dataset.d=k}
function bubble(role,text,date){day(date);var b=el('div','m '+role,text);el('small','',new Date(date||Date.now()).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}),b);if(role==='assistant'&&text)rich(b);return b}
/* **жирный** и `код` без innerHTML; нажатие на ответ копирует его */
function rich(b){var t=b.firstChild;if(!t||t.nodeType!==3)return;var f=document.createDocumentFragment();t.data.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/).forEach(function(p){var m=p.match(/^\*\*(.+)\*\*$/),c=p.match(/^`(.+)`$/),n=m?document.createElement('b'):c?document.createElement('code'):null;if(n){n.textContent=(m||c)[1];f.appendChild(n)}else if(p)f.appendChild(document.createTextNode(p))});var raw=t.data;b.replaceChild(f,t);b.title='Нажмите, чтобы скопировать';b.onclick=function(){if(String(getSelection()))return;navigator.clipboard&&navigator.clipboard.writeText(raw).then(function(){b.classList.add('copied');setTimeout(function(){b.classList.remove('copied')},900)},function(){})}}
function actions(q,raw){var a=el('div','acts','');el('button','','Ответить ещё раз',a).onclick=function(){send(q)};
 var d=el('button','','Не нравится',a);d.onclick=async function(){d.disabled=true;var r=await sb.from('chat_feedback').insert({reply:raw.slice(0,8000)});d.textContent=r.error?'Не отправилось':'Отмечено';d.disabled=!r.error};if(near())bottom()}
function near(){return feed.scrollHeight-feed.scrollTop-feed.clientHeight<90}
function bottom(){feed.scrollTop=feed.scrollHeight;$('#down').hidden=true}
$('#down').onclick=bottom;feed.onscroll=function(){if(near())$('#down').hidden=true};
function chips(){el('div','hello','Привет! Я amoore. С чего начнём?');['Кто ты?','Что умеешь?','Расскажи о amoore ecosystem'].forEach(function(q){el('button','chip',q).onclick=function(){send(q)}})}
function busy(on){$('#status').textContent=on?'печатает…':'онлайн';go.classList.toggle('stop',on);go.setAttribute('aria-label',on?'Остановить':'Отправить')}
async function send(text){
 if(ctl||!text.trim())return;
 if(!uid){$('#app').hidden=true;$('#auth').hidden=false;return}
 feed.querySelectorAll('.chip,.retry,.acts,.hello').forEach(function(x){x.remove()});
 var me=bubble('user',text);me.classList.add('new');var wait=el('div','m new dots','');wait.setAttribute('aria-label','amoore печатает');for(var k=0;k<3;k++)el('i','','',wait);bottom();
 ctl=new AbortController();busy(true);
 var t=null,ans=null;
 try{
  var s=(await sb.auth.getSession()).data.session;
  var r=await fetch(API+'/api/v1/chat?stream=true',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json',authorization:'Bearer '+s.access_token},body:JSON.stringify({message:text})});
  if(!r.ok)throw new Error(r.status);
  var rd=r.body.getReader(),dec=new TextDecoder(),buf='',done=false;
  while(!done){
   var x=await rd.read();if(x.done)break;buf+=dec.decode(x.value,{stream:true});
   var ev=buf.split('\n\n');buf=ev.pop();
   ev.forEach(function(line){if(line.indexOf('data:')!==0)return;var d=line.slice(5).trim();if(d==='[DONE]'){done=true;return}
    var stick=near();if(!t){wait.remove();var b=bubble('assistant','');b.classList.add('new');t=document.createTextNode('');b.prepend(t);ans=b}
    t.data+=JSON.parse(d).t;if(stick)bottom();else $('#down').hidden=false});
  }
  if(!done)throw new Error('cut');
  if(ans){var raw=t.data;rich(ans);actions(text,raw)}
 }catch(e){wait.remove();if(e.name==='AbortError'){if(t)t.data+=' (остановлено)'}else{el('button','retry','Ответ не получен. Повторить').onclick=function(){me.remove();if(ans)ans.remove();send(text)};bottom()}}
 ctl=null;busy(false);
}
$('#send').onsubmit=function(e){e.preventDefault();if(ctl){ctl.abort();return}var v=ta.value;ta.value='';ta.style.height='';send(v)};
ta.oninput=function(){ta.style.height='';ta.style.height=ta.scrollHeight+'px'};
ta.onkeydown=function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();$('#send').requestSubmit()}};
async function news(){var box=$('#news');box.textContent='';for(var i=0;i<4;i++)el('div','skel','',box);
 var r=await sb.from('news').select('*').eq('is_published',true).order('published_at',{ascending:false}).limit(30);box.textContent='';
 (r.data||[]).forEach(function(n){var c=el('button','card news','',box),date=new Date(n.display_date||n.published_at).toLocaleDateString('ru'),cover=el('span','cover','amoore',c);
  if(/^https:/.test(n.image_url||'')){cover.textContent='';var im=el('img','','',cover);im.src=n.image_url;im.alt=''}
  el('b','',n.title,c);el('small','',date+' · amoore',c);
  c.onclick=function(){var d=$('#story');d.querySelector('h2').textContent=n.title;d.querySelector('small').textContent=date;d.querySelector('p').textContent=n.body||'';d.showModal()}});
 if(!box.children.length)el('p','card',r.error?'Новости не загрузились. Откройте вкладку ещё раз.':'Новостей пока нет',box)}
document.querySelectorAll('nav button').forEach(function(btn,i){btn.onclick=function(){var tab=btn.dataset.tab;document.querySelectorAll('nav button').forEach(function(x){x.removeAttribute('aria-current')});btn.setAttribute('aria-current','page');$('nav i').style.setProperty('--i',i);
 ['#feed','#send'].forEach(function(s){$(s).hidden=tab!=='chat'});$('#down').hidden=true;$('#news').hidden=tab!=='news';$('#profile').hidden=tab!=='profile';if(tab==='news')news();if(tab==='profile')openProfile(wanted||'system'),wanted=''}});
$('#af').onsubmit=async function(e){e.preventDefault();var f=e.target,msg=$('#autherr');msg.textContent='';
 try{var r=await sb.auth.signInWithPassword({email:f.email.value,password:f.pass.value});if(r.error)msg.textContent='Не удалось войти. Проверьте почту и пароль.'}catch(x){msg.textContent='Нет соединения. Повторите.'}};
/* Регистрация и вход по коду из письма. */
var rf=$('#rf'),isNew=true,sentTo='',title=$('#auth h1');
function view(code,create){isNew=create;sentTo='';rf.reset();rf.hidden=!code;$('#login').hidden=code;rf.code.hidden=true;rf.email.readOnly=false;rf.querySelector('.gold').textContent='Получить код';$('#gologin').textContent=create?'Уже есть аккаунт? Войти':'Назад ко входу';$('#autherr').textContent='';title.textContent=!code?'amoore':create?'Добро пожаловать в amoore':'Вход по коду'}
$('#goreg').onclick=function(){view(true,true)};$('#bycode').onclick=function(){view(true,false)};$('#gologin').onclick=function(){view(false,true)};
rf.onsubmit=async function(e){e.preventDefault();var msg=$('#autherr'),go=rf.querySelector('.gold');msg.textContent='';go.disabled=true;
 try{if(!sentTo){var mail=rf.email.value,r=await sb.auth.signInWithOtp({email:mail,options:{shouldCreateUser:isNew}});
   if(r.error)msg.textContent='Не удалось отправить код. Проверьте почту и повторите позже.';
   else{sentTo=mail;rf.email.readOnly=true;rf.code.hidden=false;rf.code.focus();go.textContent=isNew?'Создать аккаунт':'Войти';msg.textContent='Код отправлен на почту.'}}
  else{var v=await sb.auth.verifyOtp({email:sentTo,token:rf.code.value.trim(),type:'email'});if(v.error)msg.textContent='Код не подошёл или устарел.';else view(false,true)}
 }catch(x){msg.textContent='Нет соединения. Повторите.'}go.disabled=false};
/* Вернулись из Amoore ID без входа: показываем вход по почте. */
addEventListener('pageshow',async function(){
 if(!localStorage.getItem('sso-wait')||location.hash.indexOf('sso=')>-1)return;
 if((await sb.auth.getSession()).data.session)return;
 $('#af').hidden=false;$('#autherr').textContent='Не получилось через Amoore ID? Войдите по почте.'});
document.querySelectorAll('.sso').forEach(function(b){b.onclick=function(){localStorage.setItem('sso-wait',Date.now());location.href='https://amoore.cc.cd/sso.html'}});
(async function(){
 var tok=new URLSearchParams(location.hash.slice(1)).get('sso');if(!tok)return;
 history.replaceState(null,'',location.pathname);
 var at=+localStorage.getItem('sso-wait');localStorage.removeItem('sso-wait');
 try{
  if(!at||Date.now()-at>600000)throw 0;
  var r=await fetch('https://wogouiecoigzmxqccnsk.supabase.co/functions/v1/sso-exchange',{method:'POST',headers:{'content-type':'application/json',apikey:'sb_publishable_iGhPrxcxzUuop_bKdy-k7g_zWPzTT8Q'},body:JSON.stringify({token:tok,target:'app'})});
  if(!r.ok)throw 0;var d=await r.json();
  if((await sb.auth.verifyOtp({token_hash:d.token_hash,type:d.type})).error)throw 0;
 }catch(e){$('#af').hidden=false;$('#autherr').textContent='Ссылка входа устарела. Нажмите «Войти» ещё раз.'}
})();
var openProfile=window.amooreProfile(sb),wanted=location.hash.indexOf('#profile/')===0?location.hash.slice(9):'';
sb.auth.onAuthStateChange(function(_,s){setTimeout(async function(){
 $('#auth').hidden=!!s;$('#app').hidden=!s;var id=s&&s.user.id;if(id===uid)return;uid=id;feed.textContent='';if(!s)return;
 var r=await sb.from('chat_messages').select('role,content,created_at').order('created_at',{ascending:false}).limit(50);
 (r.data||[]).reverse().forEach(function(m){bubble(m.role,m.content,m.created_at)});if(!feed.children.length)chips();bottom();if(wanted)$('nav [data-tab=profile]').click()})});
var dlg=$('#search'),q=dlg.querySelector('input'),list=dlg.querySelector('div');
[['Чат','chat'],['Новости','news'],['Профиль','profile'],['Настройки бота','#bot'],['Баллы','#rewards'],['Экосистема','https://amoore.cc.cd/'],['Студия','https://studio.amoore.cc.cd/']].forEach(function(x){
 el('button','',x[0],list).onclick=function(){dlg.close();if(x[1][0]==='h')return window.open(x[1],'_blank','noopener');var sec=x[1][0]==='#';if(sec)wanted=x[1].slice(1);$('nav [data-tab='+(sec?'profile':x[1])+']').click()}});
q.oninput=function(){[].forEach.call(list.children,function(b){b.hidden=b.textContent.toLowerCase().indexOf(q.value.toLowerCase())<0})};
$('#find').onclick=function(){q.value='';q.oninput();dlg.showModal()};dlg.onclick=function(e){if(e.target===dlg)dlg.close()};
var story=$('#story');story.onclick=function(e){if(e.target===story||e.target.tagName==='BUTTON')story.close()};
var notes=$('#notes');notes.onclick=function(e){if(e.target===notes||e.target.textContent==='Закрыть')notes.close()};
$('#bell').onclick=async function(){var box=notes.querySelector('div');box.textContent='Загрузка…';notes.showModal();
 var a=await sb.from('notifications').select('id,title,body,link,created_at').order('created_at',{ascending:false}).limit(10),n=await sb.from('news').select('*').eq('is_published',true).order('published_at',{ascending:false}).limit(5);box.textContent='';
 (a.data||[]).forEach(function(x){el('button','note-item',x.title+(x.body?'\n'+x.body:''),box).onclick=function(){notes.close();sb.from('notifications').update({read_at:new Date().toISOString()}).eq('id',x.id).then(function(){});if(/^https:/.test(x.link||''))window.open(x.link,'_blank','noopener');else if(/^#(profile|news)/.test(x.link||'')){wanted=x.link.split('/')[1]||'';$('nav [data-tab='+x.link.slice(1).split('/')[0]+']').click()}}});
 (n.data||[]).forEach(function(x){el('button','note-item','Новость: '+x.title,box).onclick=function(){notes.close();$('nav [data-tab=news]').click();var d=$('#story');d.querySelector('h2').textContent=x.title;d.querySelector('small').textContent='';d.querySelector('p').textContent=x.body||'';d.showModal()}});
 if(!box.children.length)box.textContent='Пока тихо.'};
window.amooreBack=function(){if(notes.open){notes.close();return true}if(story.open){story.close();return true}if(dlg.open){dlg.close();return true}if($('#feed').hidden&&!$('#app').hidden){$('nav [data-tab=chat]').click();return true}return false};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
})();
