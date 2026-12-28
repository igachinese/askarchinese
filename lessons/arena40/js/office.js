'use strict';
const $=q=>document.querySelector(q),root=$('#root'),pop=$('#pop'),key='askar.director40.v1',audio=new Audio(),rand=n=>Math.floor(Math.random()*n)
const names=['Кабинет','Шахматы','Время на входе','Сигнализация','Первый приз','Мой кабинет','Звонок агента','Трансфер','Форма №40','Код сейфа','Второй приз','Заказ в ложу','Билет на матч','Выход на поле','Матч','Прямой эфир','Новый гость','Золотой мяч']
const things={
 football:['football-signed','足球','zúqiú','футбольный мяч','football'],goldball:['gold-ball','金球','jīnqiú','золотой мяч'],cup:['silver-cup','奖杯','jiǎngbēi','кубок'],crest:['crest-40','队徽','duìhuī','герб команды'],table:['vip-table','桌子','zhuōzi','стол'],teamphoto:['team-photo','球队照片','qiúduì zhàopiàn','фото команды'],apple:['item-apple','苹果','píngguǒ','яблоко','tile-14'],tea:['tea','茶','chá','чай','tile-9'],water:['water','水','shuǐ','вода','tile-10']}
function fresh(){return {i:0,earned:[],props:{},past:[],star:'speed',cash:[],code:rand(2)?[7,8]:[8,7],entered:[],guest:7+rand(2),arrival:7+rand(2),food:rand(2)?'water':'tea',round:0,slow:false,marks:{},h:12}}
let s=fresh(),pick='',cleanup,active=[],run=0,mode='idle',seq=[],pos=0,drag=null,storage=true
try{let raw=localStorage.getItem(key);if(raw)s={...s,...JSON.parse(raw)}
else{let old=JSON.parse(localStorage['askar.arena40.neon.v1']||'{}')
for(let [n,v] of Object.entries(old.loungeItems||{}))if(things[n])s.props[n]={x:100*v.rx||45,y:100*v.ry||65,z:13*v.scale||13}}
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{storage=false}}
function later(fn,ms){let token=run;active.push(setTimeout(()=>{if(token===run)fn()},ms))}
function stop(){run++;active.forEach(clearTimeout);active=[];audio.onended=null;audio.pause();if(cleanup){cleanup();cleanup=null}}
function play(n,end){audio.pause();audio.src='audio/'+n+'.mp3';audio.playbackRate=s.slow?.78:1;audio.onended=end||null;audio.play().catch(e=>{if(e.name!=='AbortError')msg('Не слышно? Выбери подсказку и повтори с тренером.')})}
function fx(n){let a=new Audio('audio/'+n+'.mp3');a.volume=.27;a.play().catch(()=>{})}
const img=(n)=>'<img draggable="false" alt="'+things[n][3]+'" src="media/'+things[n][0]+'.webp">'
const w=(z,p,r)=>'<span class="phrase"><strong lang="zh">'+z+'</strong><i>'+p+'</i><small>('+r+')</small></span>'
const word=n=>w(...things[n].slice(1)),btn=(label,id,c='light',more='')=>'<button class="'+c+'" data-do="'+id+'" '+more+'>'+label+'</button>',go=(t,id='next')=>btn(t,id,'go'),row=(...a)=>'<div class="row">'+a.join('')+'</div>',hear=(f,...v)=>btn('▶ '+w(...v),'sound:'+f,'choice'),spoken=n=>things[n][4]?hear(things[n][4],...things[n].slice(1)):word(n)
const Q=w('现在几点？','Xiànzài jǐ diǎn?','Который сейчас час?'),time=h=>h===7?w('七点。','Qī diǎn.','Семь часов.'):w('八点。','Bā diǎn.','Восемь часов.')
const times=()=>row(hear('a20-seven','七点。现在七点。','Qī diǎn. Xiànzài qī diǎn.','Семь. Сейчас семь часов.'),hear('a20-eight','八点。现在八点。','Bā diǎn. Xiànzài bā diǎn.','Восемь. Сейчас восемь часов.'))
const point=(x,y)=>'style="--x:'+x+'%;--y:'+y+'%"'
function pin(x,y,label,id='next'){return btn('▶<span>'+label+'</span>',id,'pin'+(y<40?' top':''),point(x,y))}
function msg(t){if($('#msg'))$('#msg').textContent=t}
function modal(body){$('#inside').innerHTML=body;if(!pop.open)pop.showModal();pop.scrollTop=0}
function level(){return s.earned.length}
const unlocked=k=>k==='goldball'?s.earned.includes(3):k==='cup'?s.earned.includes(2):true
function goto(i){stop();pop.close();s.i=i;s.h=i===12?8:12;pick='';drag=null;mode='idle';pos=0;save();render();scrollTo(0,0)}
function hint(){s.marks[s.i]=true;save()}
function photo(extra='',prize=false,edit=false){
 let props=Object.entries(s.props).filter(([k])=>unlocked(k)).map(([k,v])=>'<img data-prop="'+k+'" draggable="false" alt="'+things[k][3]+'" src="media/'+things[k][0]+'.webp" class="prop '+(edit&&pick===k?'active':'')+'" style="--x:'+v.x+'%;--y:'+v.y+'%;--size:'+v.z+'%">').join('')
 return '<div class="photo">'+[3,2,1].map(n=>'<div class="awning '+(prize&&s.earned.at(-1)===n?'lift':'')+'" style="'+(s.earned.includes(n)&&!(prize&&s.earned.at(-1)===n)?'visibility:hidden':'')+'"><b>'+n+'</b></div>').join('')+(s.i>=5?props:'')+extra+'</div>'}
const status='<div id="msg" class="hint" role="status"></div>'
function panel(k,title,body){return '<div class="eyebrow">'+k+'</div><h1>'+title+'</h1>'+body+status}
function room(extra,k,title,body,prize=false,edit=false){return '<div class="room">'+photo(extra,prize,edit)+'<div class="panel">'+panel(k,title,body)+'</div></div>'}
function stage(toy,k,title,body){return '<div class="stage"><div class="toy">'+toy+'</div><div class="paper">'+panel(k,title,body)+'</div></div>'}
function clock(h,fixed=false){return '<div class="clock" id="dial">'+Array.from({length:12},(_,i)=>{let n=i+1,r=n*Math.PI/6;return btn(n,'hour:'+n,'',point(50+40*Math.sin(r),50-40*Math.cos(r))+(fixed?' disabled':''))}).join('')+'<div class="minute"></div><div class="hour" style="transform:rotate('+h*30+'deg)"></div></div>'+(fixed?'':'<div class="readout" id="readout">'+digits(h)+'</div>')}
const digits=h=>String(h).padStart(2,'0')+':00'
const tray=ids=>'<div class="tray">'+ids.map(k=>btn(img(k),'pick:'+k,pick===k?'chosen':'choice','aria-label="'+things[k][3]+'"')).join('')+'</div>'
function jersey(n,col){return '<svg viewBox="0 0 220 205" aria-hidden="true"><path fill="'+col+'" stroke="#fac662" stroke-width="4" d="M66 14 92 8Q110 36 128 8L154 14 214 55 189 98 161 82 164 193H56L59 82 31 98 6 55Z"/><path d="M83 11Q110 57 137 11M15 50 42 91M205 50 178 91M59 179H162" fill="none" stroke="#fff4cc" stroke-width="7"/><text text-anchor="middle" x="110" y="130" font-family="Impact,Arial" font-weight="900" font-size="80" fill="#fff5d5">'+n+'</text></svg>'}
const star=()=>s.star==='speed'?'Молния':'Гром'
const slots=()=>'<div class="row">'+s.entered.map(n=>'<b class="readout">'+n+'</b>').join('')+Array(2-s.entered.length).fill('<b class="readout">?</b>').join('')+'</div>'
function bus(n){
const color=n===7?'#b51326':'#174574'
return '<svg viewBox="0 0 360 148" aria-hidden="true"><ellipse cx="176" cy="127" rx="162" ry="12" fill="#130d09" opacity=".4"/><path d="M22 116V36Q22 12 46 12H291Q318 12 322 27L340 80V115Z" fill="'+color+'" stroke="#2b1813" stroke-width="4"/><path fill="#d5edfa" d="M34 27H168V72H34ZM254 27H308L323 72H254Z"/><path stroke="'+color+'" stroke-width="6" d="M80 24V74M124 24V74M273 24V74"/><path stroke="#ffd573" stroke-width="5" d="M24 89H337"/><path fill="#fff0b0" d="M318 99H340V109H318Z"/><rect x="177" y="18" width="70" height="65" rx="10" fill="#fff0c8"/><text x="212" y="60" fill="#251616" text-anchor="middle" font-family="Arial" font-weight="900" font-size="23" textLength="61" lengthAdjust="spacingAndGlyphs">'+digits(n)+'</text><text x="130" y="109" fill="#fff" font-size="15" font-weight="bold">АСКАР 40</text>'+[74,277].map(x=>'<circle fill="#241f1d" cx="'+x+'" cy="114" r="23"/><circle fill="#eee7db" cx="'+x+'" cy="114" r="11"/>').join('')+'</svg>'
}
function render(){
 let i=s.i,html='',n=level(i)
 $('#score').innerHTML='Трофеи '+n+'/3 '+[1,2,3].map(k=>'<b class="'+(s.earned.includes(k)?'won':'')+'">★</b>').join('')
 if(i===0)html=room(pin(66,70,'Открыть ноутбук'),'Манчестер • Клуб №40','Аскар, <em>ты директор!</em>','<p>Завтра финал. У команды нет нападающего, а в твоём кабинете заперты три трофея.</p><p class="blurb">На столе мигает ноутбук. Нажми на него!</p>')
 if(i===1)html=room('','Сообщение от агента','Сначала твой ход','<p>Агент ждёт за шахматной доской. Сделайте по ходу и вернитесь к переговорам.</p><a class="go" href="https://igachinese.github.io/askarchinese/lessons/chess-talk.html" target="_blank" rel="noopener">Открыть партию ↗</a>'+row(hear('my-turn','该我了。','Gāi wǒ le.','Мой ход.'),hear('your-turn','该你了。','Gāi nǐ le.','Твой ход.'))+row(btn('Готово →','next'),btn('Нет партии','bishop')))
 if(i===2||i===15)html=stage(clock(8,true),i===2?'Агент на связи':'Эфир после матча',i===2?'Успели к звонку?':'Капитан в эфире','<p>'+(i===2?'Агент спрашивает время.':'Комментатор задаёт тот же вопрос.')+' Посмотри на часы и ответь вслух.</p>'+Q+row(btn('▶ Два ответа','samples'),go(i===2?'В кабинет →':'Встретить гостя →')))
 if(i===3)html=room([[48,23,'Герб'],[75,39,'Вымпел'],[89,62,'Лампа']].map(([x,y,t],j)=>btn(t,'flash:'+j,'pin hot',point(x,y))).join(''),'Замок витрины • '+(s.round+1)+' / 2','Повтори огни','<p id="cue">Смотри, что загорится. Потом нажми на эти же предметы по порядку.</p>'+go('Зажечь огни','lights')+row(btn('Медленнее','slowlights'),hear('tile-31','我忘了。','Wǒ wàng le.','Я забыл.')))
 if([4,10,17].includes(i)){n={4:1,10:2,17:3}[i];html=room('', 'Трофей '+n+' из 3', ['','Мяч с автографом!','Кубок клуба!','Золотой мяч твой!'][n],'<p>'+['','Первая шторка открылась. Теперь расставь вещи в кабинете.','Сейф открыт! Контракт подписан. '+star()+' выходит на поле за твою команду.','Гость приехал! '+star()+' в твоей команде. Сыграем ещё матч?'][n]+'</p>'+spoken(['','football','cup','goldball'][n])+(i===17?row(go('Поставить награду','decorate'),btn('Ещё матч','replay'),btn('Новый сезон','restart')):i===4?go('Обустроить кабинет →'):row(btn('Поставить кубок','decorate'),go('Позвать игрока →'))),true)}
 if(i===5)html=room('','Твой VIP-зал','Обставь кабинет','<p>Нажми на вещь и поставь её в комнате. Можно взять три.</p>'+tray(['football','crest','teamphoto','apple','tea','water','goldball','cup'].filter(unlocked))+(pick?spoken(pick)+row(btn('−','less'),btn('+','more'),btn('Убрать','remove')):row(hear('tile-37','这是什么？','Zhè shì shénme?','Что это?')))+row(btn('Отменить','undo'),go(s.decor?'Готово':'К агенту →','furnished')),false,true)
 if(i===6)html=room(pin(75,38,'Взять конверт'),'Трансферное окно','Два предложения','<p>Агент оставил два контракта за красным вымпелом. Можно подписать только один!</p>'+hear('tile-1','球员','qiúyuán','игрок'))
 if(i===7)html=stage('<div class="cards">'+btn(jersey(7,'#ad1022')+'<b>Молния</b><span>Обойдёт защитника</span><small>Выбрать №7</small>','star:speed','card')+btn(jersey(8,'#202e58')+'<b>Гром</b><span>Пробьёт блок вратаря</span><small>Выбрать №8</small>','star:power','card')+'</div>','Выбор директора','Кого берём?','<p>Молния один раз обойдёт защитника даже при ошибке. Гром один раз пробьёт блок вратаря.</p><p class="blurb">Нажми на майку своего игрока.</p>'+hear('tile-2','签合同','qiān hétong','подписать контракт'))
 if(i===8)html=stage('<div class="ticket"><div class="eyebrow">Для капитана</div>'+jersey(40,'#b61726')+'</div><div class="readout">В кошельке '+(20-total())+' ¥</div>','В клубном магазине','Купи майку №40','<p>Нажми «Продавец». Повтори цену и набери её монетами.</p>'+row(hear('price','多少钱？','Duōshao qián?','Сколько стоит?'),btn('▶ Продавец','sound:p18','listen'))+row(...[10,5,2,1].map(n=>btn(n+'¥','coin:'+n,'coin')))+row(go('Заплатить '+total()+' ¥','pay'),btn('Вернуть монеты','resetcash'),btn('Подсказка','price')))
 if(i===9)html=stage('<div class="ticket"><b>№40</b><p>Сейф агента</p></div>'+clock(s.h)+slots(),'Контракт под замком','Открой сейф','<p>Два сообщения — две цифры. Послушай время. Нажми цифру на часах, потом закрепи её.</p>'+go('▶ Сообщение '+(s.entered.length+1),'codevoice')+row(btn('Закрепить цифру','lock'),btn('Сравнить 7 и 8','samples')))
 if(i===11)html=stage('<div class="feed '+(s.h===s.arrival?'lit':'')+'"><img src="media/captain-jersey.webp" alt="Майка капитана"></div>'+clock(s.h),'Тренировка • '+star(),'Включи свет','<p>Послушай, когда игрок придёт и что будет пить. Выбери напиток и поверни стрелку на нужный час.</p>'+go('▶ Время и заказ','order')+tray(['water','tea','apple'])+(pick?spoken(pick):'')+row(btn('Открыть стадион','serve'),btn('Помощь','orderhelp')))
 if(i===12)html=stage('<div class="ticket"><small>Билет №40　<s>08:00</s></small><br><b id="ticket">'+digits(s.h)+'</b></div>'+clock(s.h),'Завтра • Финал','Матч перенесли!','<p>Игорь назовёт новое время матча вслух. Поверни стрелку и поставь печать на билете.</p>'+btn('Что сказал тренер?','matchhelp')+w('几点比赛？','Jǐ diǎn bǐsài?','Во сколько матч?')+go('Поставить печать','stamp'))
 if(i===13)html=room(pin(89,22,'На поле'),'Билет 07:00 • '+star(),'Команда готова','<p>За окном твой стадион. Нажми на окно, чтобы вывести игрока на поле.</p>'+time(7))
 if(i===14)html='<div class="matchtop"><b>'+star()+' • Финал</b>'+btn('Как играть?','how')+'</div><div id="field"></div>'
 if(i===16)html=stage('<div class="road" id="road">'+[7,8].map(n=>btn(bus(n),'bus:'+n,'bus','aria-label="Автобус на '+digits(n)+'"')).join('')+'</div>','Последний ключ','Встречай гостя!','<p>Гость скажет, который сейчас час. Какой автобус отправляется прямо сейчас? Назови время и нажми на автобус.</p>'+go('▶ Звонок гостя','guestvoice')+btn('Сравнить ответы','samples'))
 root.innerHTML=html
 if(i===5)editRoom()
 if([9,11,12].includes(i))bindDial()
 if(i===14)cleanup=window.mountPitch($('#field'),{player:s.star,sound:fx,onWin:()=>{later(()=>goto(15),1100)}})
 if(!storage)msg('Браузер не сохраняет игру.')
}
const total=()=>s.cash.reduce((a,b)=>a+b,0)
function remember(){s.past.push(JSON.stringify(s.props));if(s.past.length>15)s.past.shift()}
function editRoom(){
 const el=$('.photo')
 function place(e){if(!pick)return
 const r=el.getBoundingClientRect(),v=s.props[pick],pad=v.z/2
 v.x=Math.min(100-pad,Math.max(26+pad,100*(e.clientX-r.left)/r.width))
 v.y=Math.min(100-pad*1.35,Math.max(pad*1.35,100*(e.clientY-r.top)/r.height))
 let im=$('[data-prop="'+pick+'"]');im.style.setProperty('--x',v.x+'%');im.style.setProperty('--y',v.y+'%')}
 el.onpointerdown=e=>{if(e.target.dataset.prop)pick=e.target.dataset.prop;if(!pick){msg('Выбери предмет на светлой панели.');return}remember();drag=e.pointerId;el.setPointerCapture(drag);place(e)}
 el.onpointermove=e=>{if(drag===e.pointerId)place(e)}
 el.onpointerup=el.onpointercancel=()=>{drag=null;save();render()}
}
function hour(n){
 s.h=n;save();$('.hour').style.transform='rotate('+n*30+'deg)';$('#readout').textContent=digits(n)
 if($('#ticket'))$('#ticket').textContent=digits(n)
 if($('.feed'))$('.feed').classList.toggle('lit',n===s.arrival)
 msg('')
}
function bindDial(){
 let d=$('#dial')
 function rot(e){
 let r=d.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 if(Math.hypot(x,y)>r.width*.085)hour((Math.round(Math.atan2(x,-y)*6/Math.PI)+12)%12||12)}
 d.onpointerdown=e=>{elCapture(e);rot(e)}
 function elCapture(e){drag=e.pointerId;d.setPointerCapture(drag)}
 d.onpointermove=e=>{if(drag===e.pointerId)rot(e)}
 d.onpointerup=d.onpointercancel=()=>drag=null
}
function lights(slow){
 if(mode==='watch')return
 if(!seq.length){seq=[rand(3)];while(seq.length<2+s.round)seq.push((seq.at(-1)+1+rand(2))%3)}
 mode='watch';pos=0;let interval=slow?1500:880
 $('#cue').textContent='Смотри на огни…'
 seq.forEach((v,j)=>later(()=>{let el=$('[data-do="flash:'+v+'"]');el.classList.add('flash');fx('kick');later(()=>el.classList.remove('flash'),interval*.72)},j*interval+120))
 later(()=>{mode='input';$('#cue').textContent='Теперь нажми по порядку. '+seq.map(()=> '○').join(' ')},interval*seq.length+120)
}
function reward(n){let prize={4:1,10:2,17:3}[n];s.earned=[...s.earned.filter(k=>k!==prize),prize];goto(n);fx('goal')}
function action(a,k){
 let i=s.i
 if(a==='sound'){if(k==='p18'){s.seller=true;save()}return play(k)}
 if(a==='next'){if(i===2){s.round=0;seq=[]}return goto(i+1)}
 if(a==='samples'){hint();return modal('<h2>Выбери и повтори</h2>'+times())}
 if(a==='bishop')return modal('<h2>Какая фигура?</h2><h1>♝</h1>'+hear('bishop','象','xiàng','шахматный слон')+go('Вернуться к агенту →'))
 if(a==='lights'||a==='slowlights'){msg('');return lights(a==='slowlights')}
 if(a==='flash'){
 if(mode!=='input')return msg(mode==='watch'?'Ещё секунду. Смотри на огни.':'Сначала нажми «Зажечь огни».')
 if(+k!==seq[pos]){msg('没关系。 Méi guānxi. (Ничего страшного.)');play('tile-32');hint();return lights(true)}
 msg('');pos++;fx('fx-clear');$('#cue').textContent='● '.repeat(pos)+'○ '.repeat(seq.length-pos)
 if(pos===seq.length){seq=[];mode='idle';if(s.round){s.round=0;reward(4)}else{s.round=1;save();render();msg('Есть! Теперь три огня. Нажми «Зажечь огни».')}}return}
 if(a==='pick'){
 if(i===5&&!s.props[k]){let n=Object.keys(s.props).length;if(n>=3)return msg('Уже три предмета. Нажми на один и убери его.');remember();s.props[k]={x:37+n*20,y:69,z:14}}
 pick=k;save();render();if(things[k][4])play(things[k][4]);return}
 if(a==='more'||a==='less'){remember();s.props[pick].z=Math.max(9,Math.min(24,s.props[pick].z+(a==='more'?3:-3)))}
 if(a==='remove'){remember();delete s.props[pick];pick=''}
 if(a==='undo'){if(s.past.length)s.props=JSON.parse(s.past.pop());pick=''}
 if(a==='furnished'){if(!Object.keys(s.props).length)return msg('Поставь хотя бы один предмет.');let n=s.decor?s.returnTo:6;s.decor=false;return goto(n)}
 if(a==='star'){s.star=k;fx('fx-open');return goto(8)}
 if(a==='coin'){if(total()+(+k)>20)return msg('Денег не хватит. Нажми «Вернуть».');s.cash.push(+k);fx('kick')}
 if(a==='resetcash')s.cash=[]
 if(a==='price'){hint();return modal(hear('jersey','球衣','qiúyī','футбольная майка')+hear('p18','十八块。','Shíbā kuài.','18 юаней.')+'<p>Попробуй 10 + 5 + 2 + 1.</p>')}
 if(a==='pay'){if(!s.seller){action('sound','p18');return msg('Повтори цену и нажми оплату.')}if(total()!==18)return msg(total()<18?'Не хватает. Добавь монету.':'Слишком много. Верни монеты и послушай цену.');play('thanks');return modal('<h2>Майка наша!</h2>'+hear('thanks','谢谢！','Xièxie!','Спасибо!')+go('Взять контракт →'))}
 if(a==='hour')return hour(+k)
 if(a==='codevoice'){s.heard=s.entered.length;save();msg('Теперь нажми цифру на часах.');return play(s.code[s.entered.length]===7?'a20-clock':'a3')}
 if(a==='lock'){
 if(s.heard!==s.entered.length){action('codevoice');return}if(s.h!==s.code[s.entered.length]){hint();action('codevoice');return msg('Замок не щёлкнул. Послушай ещё раз.')}
 if(s.entered.length===1){s.entered=[];delete s.heard;reward(10);return}
 s.entered.push(s.h);s.h=12;save();fx('fx-open');render();return msg('Первый замок открыт! Слушай второе сообщение.')}
 if(a==='order'){s.orderHeard=true;save();return play(s.arrival===7?'a20-clock':'a3',()=>play(things[s.food][4]))}
 if(a==='orderhelp'){hint();return modal(time(s.arrival)+spoken(s.food)+times())}
 if(a==='serve'){
 if(!s.orderHeard){action('order');return}if(s.h!==s.arrival)return msg('Пока темно. Нажми «Время и заказ» и поверни стрелку.')
 if(pick!==s.food){msg('Свет есть! Какой напиток просил игрок?');return play(things[s.food][4])}
 fx('fx-clear');return modal('<h2>Стадион ожил!</h2>'+spoken(s.food)+'<p>Игрок получил напиток. Завтра финал!</p>'+go('Забрать билет →'))}
 if(a==='matchhelp'){hint();return modal(w('七点比赛。','Qī diǎn bǐsài.','Матч в семь.'))}
 if(a==='guestvoice'){play(s.guest===7?'a20-clock':'a3');$('#road').classList.add('arrive');return}
 if(a==='bus'){
 if(!$('#road').classList.contains('arrive')){action('guestvoice');return msg('Послушай и выбери рейс.')}
 if(+k!==s.guest){hint();msg('Здесь другая команда. Слушай ещё раз!');return action('guestvoice')}
 if(mode==='drive')return;mode='drive';let b=$('[data-do="bus:'+k+'"]');b.classList.add('drive');fx('fx-open');msg('Гость едет к тебе!');later(()=>reward(17),1250);return}
 if(a==='stamp'){
 if(s.h!==7){fx('whistle');return msg('Ворота закрыты. Послушай тренера ещё раз.')}

 fx('fx-open');return modal('<div class="ticket"><b>07:00 ✔</b><p>Билет №40 • Вход открыт</p></div>'+go('На стадион →'))}
 if(a==='how')return modal('<h2>Пройди защиту</h2><p>Смотри, с какой стороны стоит защитник. Выбери свободную сторону и скажи её вслух. Последний удар — мимо вратаря.</p>'+row(w('左','zuǒ','влево'),w('右','yòu','вправо')))
 if(a==='decorate'){s.returnTo=i;s.decor=true;return goto(5)}
 if(a==='replay')return goto(14)
 if(a==='restart')return modal('<h2>Новый сезон?</h2><p>Твой кабинет останется. Трофеи придётся выиграть снова.</p>'+go('Сыграть заново','confirm'))
 if(a==='confirm'){let old=s;s=fresh();s.props=Object.fromEntries(Object.entries(old.props).filter(([k])=>!['cup','goldball'].includes(k)));s.guest=old.guest===7?8:7;s.arrival=old.arrival===7?8:7;s.code=old.code.slice().reverse();s.food=old.food==='tea'?'water':'tea';s.slow=old.slow;return goto(0)}
 if(a==='slow'){s.slow=!s.slow;save();audio.playbackRate=s.slow?.78:1;return menu()}
 if(a==='jump'){let n=+$('#jump').value;s.decor=false;if([4,10,17].includes(n)&&!s.earned.includes({4:1,10:2,17:3}[n]))n--;if(n===3){seq=[];s.round=0}return goto(n)}
 if(a==='repeat')return goto(i)
 if(a==='print')return window.print()
 save();render()
}
function menu(){modal('<h2>Меню тренера</h2><label for="jump">Перейти к моменту урока</label><select id="jump">'+names.map((n,j)=>'<option value="'+j+'" '+(j===s.i?'selected':'')+'>'+(j+1)+' · '+n+'</option>').join('')+'</select>'+row(go('Перейти','jump'),btn('Звук '+(s.slow?'×0,78':'×1'),'slow'))+row('<a class="light" href="training.html">Тренажёр</a>','<a class="light" href="../../index.html">В кабинет</a>')+btn('Новый сезон','restart'))}
$('#options').onclick=menu
document.addEventListener('click',e=>{let b=e.target.closest('[data-do]');if(!b)return;let [a,k]=b.dataset.do.split(':');action(a,k)})
document.addEventListener('keydown',e=>{if(pop.open){e.stopImmediatePropagation();return}
if($('#dial')&&[9,11,12,16].includes(s.i)&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();hour((s.h+(e.key==='ArrowRight'?0:10))%12+1)}},true)
render()
