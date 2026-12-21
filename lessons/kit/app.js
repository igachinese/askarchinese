(()=>{
'use strict'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)], main=$('main')
const labels=['Самостоятельно','После повтора','С опорой','Нужно повторить','Без оценки']
const goals=['Выбор словами','Вопрос о цене','Понимание суммы','Завершение']
const titles=['До первого свистка','У дверей магазина','Первая покупка','На витрине','Фраза покупателя','Цены на слух','За кассой','Кошелёк клуба','Ошибка в чеке','Смена ролей','Снова в магазине','Другая цена','До выхода на поле','Итоги встречи','Задание капитана','Записка','Магазин на выезде','Голосовое','Итоги дома']
const notes=[
'0–2 мин. Запишите отдельно две привычные реплики по картинкам до разминки. Спросите про эскиз VIP-зала. Где будет висеть форма?',
'2–3 мин. День матча. Без формы капитана не выпустят на поле. Смотрите первый раз без текста. Обсудите, куда пришёл мальчик. Остальные режимы пока пропустите.',
'3–6 мин. Играйте продавца. Не называйте цену до вопроса. Выдержите паузу 5–8 секунд. Примите жест, но отметьте его отдельно от речи. Если справился, спросите 你有多少钱？',
'6–10 мин. Покажите майку. Дайте 球衣 на слух, активно нужны 我要这件 и 多少钱. Сначала жест, затем первое слово, только потом модель. Сравните с 我要茶.',
'10–13 мин. Сначала сказать, потом собрать. Я хочу, а не у меня есть. После сборки закройте текст рукой или вернитесь к картинке.',
'13–16 мин. Назовите код 26 по цифрам 二六, затем сумму 二十六块. Два десятка и шесть. Код 10 по телефону 幺零, сумма 十块.',
'16–20 мин. Посмотрите сцену без титров. Включите разбор и затем отключите голос покупателя. Вторая попытка с другим номером. Спросите 哪件？',
'20–23 мин. Пусть покажет пальцами четыре юаня сдачи. Попросите вслух назвать цену и остаток. Движение — передать деньги из руки в руку.',
'23–25 мин. В коротком маршруте пропустить. Найдите 十 и проверьте, где десятки. Для быстрого темпа попросите написать 二十八 и прочитать его как число.',
'25–29 мин. Теперь ребёнок продавец. Он выбирает цену, учитель ошибается и просит повторить. Резерв — 你有多少钱？ и бюджет 20.',
'29–34 мин. Те же условия, что в начале. Разрешите 我要这个, 这个多少钱, 这件多少钱 или название товара и указание рукой. Оценивайте смысл. При трудности дайте одну опору и повторите без экрана с образцом.',
'34–37 мин. Теперь первая вещь дороже бюджета. Дайте отказаться, выбрать другую и снова спросить цену. Возможны 不要了，谢谢 или жест и вопрос о другом товаре. Спросите, сколько осталось.',
'37–38 мин. Покажите финал как историю героя. Что сказал бы Аскар на месте покупателя? Если времени мало, только первый просмотр.',
'38–40 мин. Сравните две попытки, отметьте одну наблюдаемую удачу и один следующий шаг. Прогресс хранится на этом устройстве. Печать только после проверки.',
'Дома 2–3 мин. Послушать две цены. Повтор разрешён.','2 мин. Найти предложение в записке и назвать сумму.','3 мин. Уложиться в бюджет, назвать остаток.','3–4 мин. Отправить учителю голосовое отдельно. Оцените после прослушивания.','Учитель сверяет результат с голосовым.']
const lines={
hello:['你好！','Nǐ hǎo!','Здравствуйте!'],want:['我要这件球衣。','Wǒ yào zhè jiàn qiúyī.','Я хочу эту футбольную майку.'],price:['多少钱？','Duōshao qián?','Сколько стоит?'],buy:['好，我买了。谢谢！','Hǎo, wǒ mǎi le. Xièxie!','Хорошо, беру. Спасибо!'],welcome:['不客气！','Bú kèqi!','Пожалуйста!'],p26:['二十六块。','Èrshíliù kuài.','26 юаней.'],ask:['这件球衣多少钱？','Zhè jiàn qiúyī duōshao qián?','Сколько стоит эта майка?'],thanks:['谢谢！','Xièxie!','Спасибо!'],jersey:['球衣','qiúyī','Футбольная майка'],this:['这件','zhè jiàn','Эта вещь']}
const scripts=[[[1,'hello',0]],[[.6,'want',1],[3.3,'price',1],[6,'p26',0],[8.6,'buy',1],[11,'welcome',0]],[[.7,'buy',1],[4,'welcome',0]]]
const movies=[1,6,12],gameIds=[4,5,7,8,14,15,16,17]
const key='askar.kit.block4.v1', blank=()=>({at:0,items:{}});let db=blank()
try{db=JSON.parse(localStorage.getItem(key))||blank()}catch{}
if(location.hash==='#homework'&&(db.at<14||db.at===18))db.at=14
let at,rec,voice,mode=0,level=0,bad=[],done=0,version=0
const media={},img=i=>media[i+'.webp']||i+'.webp'
const paths=[0,1,2,3].map(i=>i+'.webp').concat([0,1,2].map(i=>'film'+i+'.mp4'),[...Object.keys(lines),'p16','p36','p28','p18','p8','p12'].map(k=>'audio/'+k+'.mp3'))
function status(){$('#status').textContent=bad.length?'Не загрузилось файлов: '+bad.length+' · повторить':done===paths.length?'Все материалы загружены':'Загрузка '+done+' / '+paths.length}
async function preload(path){
 try{
 const src=location.protocol==='file:'?path:URL.createObjectURL(await fetch(path).then(r=>{if(!r.ok)throw Error();return r.blob()}))
 await new Promise((ok,no)=>{const a=path.endsWith('webp')?new Image():document.createElement(path.endsWith('mp4')?'video':'audio');a.onload=a.oncanplay=ok;a.onerror=no;a.preload='auto';a.src=src})
 media[path]=src;done++
 }catch{bad.push(path)}status()
}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
paths.forEach(preload);$('#status').onclick=()=>bad.splice(0).forEach(preload)
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{$('#status').textContent='Хранилище недоступно'}}
function stop(){if(voice)voice.pause();voice=null;$('video')?.pause()}
function play(k,slow=false){if(voice)voice.pause();const path='audio/'+k+'.mp3';voice=new Audio(media[path]||path);voice.playbackRate=slow?.74:1;voice.play().catch(()=>{$('#status').textContent='Повтори звук кнопкой'})}
function hint(t){rec.help??=[];if(!rec.help.includes(t))rec.help.push(t);save()}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(txt,id,cls='')=>`<button class="${cls}" data-do="${id}">${txt}</button>`
function grade(){return `<div class="grades">${labels.map((l,i)=>`<button data-grade="${i}" aria-pressed="${rec.g===i}">${l}</button>`).join('')}</div>`}
function popup(t){$('#inside').innerHTML=t;$('dialog').showModal()}
$('#close').onclick=()=>$('dialog').close()
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
$('#menu').onclick=()=>popup(`<h2>Маршрут</h2><div class="chapters">${titles.map((t,i)=>button((i+1)+'　'+t,'go'+i,i===at?'primary':'')).join('')}</div>`+button('Сбросить прохождение','reset'))
$('#coach').onclick=()=>popup(`<h2>${titles[at]}</h2><p>${notes[at]}</p><p>Быстрый маршрут для уставшего игрока — главы 1–8, 11, 12 и 14. Дополнительно поменяйтесь ролями или запишите цену от руки.</p><p>В Zoom управляйте экраном сами. Озвучку ребёнка записывайте отдельно, только с согласия семьи. Не выводите эту панель при первой попытке.</p><details><summary>Весь план</summary>${notes.map((n,i)=>`<p>${i+1}. ${n}</p>`).join('')}</details>`)
function go(i){stop();$('dialog').close();db.at=i;mode=level=0;render();window.scrollTo(0,0)}
function render(){
 stop();version++;at=db.at;rec=db.items[at]??={};save()
 $('#title').textContent=at===0?'Аскар FC':titles[at]
 $('#prev').disabled=at===0;$('#rail i').style.width=((at>=14?(at-13)/5:(at+1)/14)*100)+'%'
 $('#next').textContent=at===0?'Войти в магазин':at===13?'К домашней работе':at===18?'К началу':movies.includes(at)&&mode===0?'Обсудить':at===6&&mode<4?['','Разбор','Дубляж','Свободная речь'][mode]:'Дальше'
 main.className='';main.innerHTML=''
 if(at===0){main.innerHTML=`<section class="cover"><div><h1>До первого свистка</h1><p>Капитан, матч скоро начнётся! Купи зелёную майку в магазине у стадиона. У тебя 30 юаней.</p>${button('Разминка с тренером','warm')}${button('Домашняя миссия','go14')}</div></section>`}
 else if(at===3){
 main.innerHTML=`<section class="talk"><img src="${img(1)}" alt="Продавец показывает майку"><div><h2>Как узнать цену?</h2><p>Покажи вещь, попроси её и найди вопрос о цене. Нажми на слова, чтобы послушать.</p>${['jersey','this','want','price'].map(k=>button(lines[k][0],'a:'+k,'han')).join('')}<p>Покажи на другую майку. Что спросишь?</p>${button('Пиньинь слова','words')}${button('Открыть значение','meaning')}<div id="meaning"></div></div></section>`
 }
 else if(movies.includes(at))studio(movies.indexOf(at))
 else if(gameIds.includes(at))games(gameIds.indexOf(at),main,{img,grade,play,save,hint,state:rec.game??={},mark:t=>{rec.result=t;save()}})
 else if([13,18].includes(at))report()
 else oral()
}

function studio(i){
 const path='film'+i+'.mp4',q=['Куда пришёл игрок? Что ему нужно?','Сколько попросили за майку? Кто первым заговорил?','Как закончилась покупка? Что сказали друг другу?'][i],seq=scripts[i]
 const label=['Смотреть','Обсудить','Реплики','Дубляж','Свои слова']
 main.innerHTML=`<section class="studio"><div><video playsinline preload="auto" poster="${img(i)}" src="${media[path]||path}"></video><div class="row">${button(mode===3?'Начать дубляж':'Смотреть сцену','film','primary')}${button('Пауза','pause')}${button('Сначала','rewind')}</div></div><div><h2>${q}</h2><div class="row">${label.map((x,j)=>button(x,'m'+j,mode===j?'active':'')).join('')}</div><div id="script"></div></div></section>`
 const v=$('video'),box=$('#script')
 if(mode===0)box.innerHTML='<p>Сначала только слушай и смотри. Что удалось услышать?</p>'
 if(mode===1)box.innerHTML='<p>Кто говорил? Покажи нужную вещь и расскажи, что произошло. Попробуй вспомнить одно слово.</p>'+grade()
 if(mode===2)box.innerHTML=seq.map(([,k,r])=>`<div class="line"><small>${r?'Игрок':'Продавец'}</small><div class="han">${lines[k][0]}</div>${button('Слушать','a:'+k)}${button('Медленно','s:'+k)}${button('Пиньинь','py:'+k)}${button('Перевод','ru:'+k)}<div id="ex${k}"></div></div>`).join('')
 if(mode===3){let role=rec.role??(i===0?0:1);box.innerHTML='<p>Выбери роль. Говори на месте выделенной реплики.</p>'+[0,1].map(r=>seq.some(t=>t[2]===r)?button(r?'Игрок':'Продавец','role'+r,r===role?'active':''):'').join('')+seq.map(([,k,r],j)=>`<div class="cue" id="cue${j}">${r===role?'Ты':'Партнёр'}　${lines[k][0]}</div>`).join('')}
 if(mode===4)box.innerHTML=`<p>${['Поздоровайся и покажи, какую вещь хочешь.','Измени покупку. Спроси цену другой майки. Что скажешь, если денег мало?','Поблагодари продавца по-своему. Сколько денег осталось?'][i]}</p>`+grade()
 let last=-1;let filmVoice=null
 v.ontimeupdate=()=>{let j=seq.findLastIndex(([t])=>v.currentTime>=t);if(j<0||j===last||v.paused)return;last=j
 let [,k,r]=seq[j];$$('.cue').forEach((el,n)=>el.classList.toggle('active',n===j))
 if(mode!==3||r!==(rec.role??(i===0?0:1))){play(k);filmVoice=voice}}
 v.onended=()=>{$$('.cue').forEach(el=>el.classList.remove('active'));last=-1;rec.seen=true;save()}
 v.onpause=()=>filmVoice?.pause()
 v.onplay=()=>{if(last>=0&&filmVoice?.paused&&!filmVoice.ended)filmVoice.play().catch(()=>{})}
 v.onseeked=()=>{if(v.currentTime<.5){last=-1;filmVoice=null}}
}
const pyWords=[['我','wǒ'],['要','yào'],['这','zhè'],['件','jiàn'],['球衣','qiúyī'],['多少','duōshao'],['钱','qián'],['块','kuài']]
const criteria=i=>i===9?['Назвал цену','Проверил сумму','Исправил ошибку','Попрощался']:goals
function oral(){
 const swap=at===9,alt=at===11,other=!!rec.other
 let txt=swap?'Ты продавец. Назови свою цену':alt?'Хватит ли 30 юаней?':'Купи зелёную майку за 30 юаней или дешевле'
 let aid=['','Подумай ещё немного. Можно снова послушать продавца.','Покажи майку. Затем покажи на ценник.','我要…　多少…？','我要这件球衣。多少钱？　谢谢！']
 if(swap)aid=['','Сделай паузу и послушай покупателя.','Покажи цену пальцами.','二十…','二十六块。']
 main.innerHTML=`<section class="talk"><div><img src="${img(swap?2:1)}" alt="Магазин футбольной формы"><div class="row">${swap?button('Вопрос покупателя','a:ask'):button('Приветствие','a:hello')}${swap?'':button('Услышать цену','quote','primary')}${alt&&!other&&rec.heard?button('Выбрать другую','other'):''}</div></div><div><h2>${txt}</h2><p>${swap?'Назови сумму. Проверь, правильно ли покупатель повторил её. Попрощайся.':(other?'Нашли запасную майку. Спроси новую цену. ':'')+'Выбери вещь словами. Спроси цену. Реши, покупать ли её, и ответь продавцу.'}</p>
 ${button(level===4?'Убрать образец и попробовать снова':'Помощь','help')}${button('Слово','words')}
 ${level?`<p class="aid">${aid[level]} ${level===4?button('Послушать',swap?'a:p26':'model'):''}</p>`:''}
 ${button('Попробовать ещё раз','retry')}</div></section>${grade()}
 <details><summary>Наблюдения преподавателя</summary>${criteria(at).map((g,j)=>`<label>${g}<select data-skill="${j}">${labels.map((l,i)=>`<option value="${i}" ${(rec.skills?.[j]??4)===i?'selected':''}>${l}</option>`).join('')}</select></label>`).join('')}
 <label>Слова, которые прозвучали, и трудности<input id="memo" value="${esc(rec.memo)}" placeholder="Только наблюдения за этой попыткой"></label></details>`
}
function report(){
 const home=at===18,ids=home?[14,15,16,17]:[2,10,11,4,5,7,8,9,6,12]
 const result=i=>{const cur=db.items[i]||{},a=i===2&&cur.tries?.length?cur.tries[0]:cur
 return `<section class="result"><h3>${({2:'В начале',10:'В конце',11:'Новая ситуация'})[i]||titles[i]}</h3><b>${esc(a.result? a.result+(a.g!==undefined?" / Речь: "+labels[a.g]:""):labels[a.g??4])}</b>${a.help?.length?'<p>Помощь: '+esc(a.help.join(', '))+'</p>':''}${a.skills?criteria(i).map((x,j)=>`<div>${x} — ${labels[a.skills[j]??4]}</div>`).join(''):''}${a.memo?'<p>'+esc(a.memo)+'</p>':''}${cur!==a?'<p>Повторная попытка — '+labels[cur.g??4]+' '+esc(cur.memo)+' '+esc(cur.help?.join(', '))+'</p>':''}${a.tries?.length?'<p>Прежние попытки: '+esc(a.tries.map(x=>labels[x.g??4]+(x.help?.length?' ('+x.help.join(', ')+')':'')).join(', '))+'</p>':''}${button('Уточнить','go'+i)}</section>`}
 const observed=db.items[home?17:10]||{}
 const feedback=observed.g===0&&!observed.help?.length&&!observed.tries?.length?'По оценке преподавателя ты провёл разговор самостоятельно.':observed.g===1?'Удалось продолжить после повтора.':observed.g===2?'Разговор получился с опорой.':observed.g===3?'Ещё раз потренируем вопрос о цене.':'Вместе с тренером отметь, что получилось без помощи.'
 const good=ids.filter(i=>!db.items[i]?.tries?.length&&(db.items[i]?.g===0||db.items[i]?.game?.complete)&&!db.items[i]?.game?.misses&&!db.items[i]?.help?.length)
 const work=ids.filter(i=>db.items[i]?.tries?.length||[1,2,3].includes(db.items[i]?.g)||db.items[i]?.result?.startsWith("Ещё")||db.items[i]?.game?.misses||db.items[i]?.help?.length)
 main.innerHTML=`<article><h2>Посмотри, чему ты сегодня научился!</h2><p class="aid">${feedback}</p><p>Аскар FC / Покупки и числа. Цель — попросить майку, узнать цену, понять сумму и закончить разговор.</p><div class="grid">${ids.map(result).join('')}</div>
 <p><b>Самостоятельно или без ошибок в игре</b>　${good.map(i=>titles[i]).join(', ')||'Пока нет отметок'}</p>
 <p><b>Вернуться к заданиям</b>　${work.map(i=>titles[i]).join(', ')||'По решению преподавателя'}</p>
 <p>Примеры урока, не цитаты ученика: 我要这件球衣。多少钱？二十六块。谢谢！</p>
 <p>На следующей встрече уточним, когда забрать форму, и проверим, как различать цену и время. ${home?'Пришли голосовое Игорю.':'Дома купи майку для запасного игрока. Сначала послушай две цены, потом прочитай записку и проверь сдачу. В конце запиши голосовое. Всего 10–12 минут.'}</p>
 ${button('Печать / PDF','print','primary')}${button('Исправить отметку','menu')}</article>`
}
document.addEventListener('input',e=>{if(e.target.id==='memo')rec.memo=e.target.value;if(e.target.dataset.skill!==undefined)(rec.skills??={})[e.target.dataset.skill]=Number(e.target.value);save()})
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.grade!==undefined){rec.g=Number(b.dataset.grade);$$('[data-grade]').forEach(x=>x.setAttribute('aria-pressed',x===b));save();if(rec.g===3&&[2,9,10,11].includes(at))$('#status').textContent='Возьми одну подсказку и попробуй снова';return}
 const a=b.dataset.do;if(!a)return
 const k=a.split(':')[1],v=$('video')
 if(/^go\d/.test(a))go(+a.slice(2))
 else if(/^m\d/.test(a)){mode=+a[1];render()}
 else if(a.startsWith('role')){rec.role=+a.slice(4);render()}
 else if(a==='film'){stop();voice=null;v.currentTime=0;v.play().catch(()=>$('#status').textContent='Повтори запуск')}
 else if(a==='rewind'){stop();v.currentTime=0}
 else if(a==='pause'){if(v.paused)v.play();else v.pause()}
 else if(a==='quote'){if(rec.heard)hint('Повтор цены');rec.heard=true;if(at===11)render();play(at===11?rec.other?'p18':'p36':'p26');save()}
 else if(a==='other'){rec.other=true;rec.heard=false;render()}
 else if(a==='meaning'){hint('Перевод');$('#meaning').textContent='球衣 — футбольная майка. 这件 — вот эта. 我要这件球衣 — хочу эту майку. 多少钱 — сколько стоит?'}
 else if(a==='model'){let j=0;const rev=version;const speak=()=>{if(version!==rev||j===3)return;play(['want','price','thanks'][j++]);voice.onended=speak};speak()}
 else if(a==='help'){level=(level+1)%5;if(level)hint(['','Пауза','Жест','Начало фразы','Полный пример'][level]);render()}
 else if(a==='retry'){const {tries,...old}=rec;db.items[at]={tries:[...(tries||[]),old]};go(at)}
 else if(a==='words')popup('<h2>Открой одно слово</h2>'+pyWords.map(([w],j)=>button(w,'word:'+j,'han')).join('')+'<p id="reveal"></p>')
 else if(a.startsWith('word:')){let [w,p]=pyWords[k];hint('Пиньинь '+w);$('#reveal').textContent=w+' '+p}
 else if(a.startsWith('a:')||a.startsWith('s:')){v?.pause();play(k,a.startsWith('s:'))}
 else if(k){hint(a.startsWith('py')?'Пиньинь':'Перевод');$('#ex'+k).textContent=lines[k][a.startsWith('py')?1:2]}
 else if(a==='reset'&&confirm('Очистить только этот урок и его домашнее задание на этом устройстве?')){db=blank();go(0)}
 else if(a==='menu')$('#menu').click()
 else if(a==='print')print()
 else if(a==='warm')popup(`<h2>Две фразы капитана</h2><div class="warm"><div><img src="${img(3)}" alt="Игрок">Что ты умеешь делать?</div><div><svg viewBox="0 0 200 112" aria-label="Чашка чая"><path fill="#d2a35a" d="M56 52h88q0 52-44 52T56 52"/><ellipse fill="#84421e" cx="100" cy="52" rx="44" ry="9"/><path stroke="#23664a" fill="none" stroke-width="5" d="M142 60q34 0-5 25M88 37q-9-6 0-15t0-17M108 37q-9-6 0-15t0-17"/></svg>Что ты хочешь выпить?</div></div><p>А теперь расскажи, что ты придумал для VIP-зала.</p>`)
})
window.addEventListener('hashchange',()=>{if(location.hash==='#homework')go(14)})
 $('#prev').onclick=()=>go(Math.max(0,at-1))
$('#next').onclick=()=>{if(movies.includes(at)&&(mode===0||at===6&&mode<4)){mode++;render()}else go((at+1)%titles.length)}
render()

})()
