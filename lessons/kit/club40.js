'use strict'
const $=q=>document.querySelector(q),main=$('main'),dialog=$('dialog'),audio=new Audio(),key='askar.40.detective.v2',rnd=n=>Math.floor(Math.random()*n)
const rooms=['hq','hq','phone','lounge','archive','files','hq','stadium','stadium']
const titles=['Кубок №40','Телефон','Игрок','Обед','Шахматный сейф','В мастерской','Касса клуба','Пенальти','Награда']
const vault='../media/transfer-world/',clip=n=>vault+'audio/tile-'+n,chess=n=>'../media/chess-talk/'+n,fx=n=>'../media/homework-penalties/'+n
const item=(name)=>name.startsWith('item-')?vault+name+'.webp':'../media/team-studio/'+name+'.webp'
const foods=[['水','shuǐ','вода','water',10],['茶','chá','чай','tea',9],['苹果','píngguǒ','яблоко','item-apple',14],['包子','bāozi','баоцзы','bao',12],['饺子','jiǎozi','пельмени','dumplings',11],['米饭','mǐfàn','рис','rice',13]]
const objects=[['кубок',15,22],['мяч',14,54],['стол',47,66],['часы',77,15],['книги',85,46],['окно',52,26]]
const directions=[['左','zuǒ','влево'],['右','yòu','вправо']]
function fresh(){return {i:0,run:1,spot:rnd(3),country:rnd(2),pair:rnd(2),menu:[rnd(2),3+rnd(2),2+rnd(2)*3],digits:'',found:false,tray:[],at:12,jumps:0,cash:[],price:[16,18][rnd(2)],goals:0,kicks:0,errors:{},help:{},spoken:[],steps:[],done:false}}
let s=fresh(),busy=false,queue=0
try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{$('#storage').textContent='Браузер не сохраняет игру.'}}
const b=(name,id,cls='')=>`<button data-id="${id}" class="${cls}">${name}</button>`,gold=(name,id='next')=>b(name,id,'primary'),ghost=(name,id)=>b(name,id,'ghost')
const row=(...a)=>'<div class="row">'+a.join('')+'</div>',shirt=n=>`<span class="shirt">${n}</span>`,img=i=>`<img draggable="false" alt="${foods[i][2]}" src="${item(foods[i][3])}">`
const keeper=`<svg class="keeper" viewBox="0 0 120 135" aria-label="Вратарь"><g stroke="#082e28" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M47 98L35 126H24M72 98L84 126H96" fill="none" stroke="#122d43" stroke-width="14"/><path d="M37 68L16 43M83 68L104 43" stroke="#ffb02c" stroke-width="16"/><path fill="#fff9e8" d="M7 43L3 25Q9 12 16 28L24 25L24 40ZM113 43L117 25Q111 12 104 28L96 25L96 40Z"/><path fill="#ffb02c" d="M38 60L82 60L88 103H32Z"/><circle cx="60" cy="33" r="29" fill="#ffdbad"/><path d="M32 29Q27 -4 60 4Q91 0 89 30L65 14L51 25L48 16Z" fill="#16342a"/><path d="M48 33v3M72 33v3M55 46Q60 51 65 46" fill="none" stroke-width="4"/></g><text x="60" y="92" text-anchor="middle" font-size="26" font-weight="900" fill="#082e28">1</text></svg>`
function finishAudio(){queue++;audio.pause();audio.onended=null}
function say(list,slow=false){
 finishAudio();let token=queue
 const play=()=>{if(token!==queue||!list.length)return
 audio.src=list.shift()+'.mp3';audio.playbackRate=slow?.76:1;audio.volume=.93
 audio.onended=()=>setTimeout(play,300)
 audio.play().catch(()=>{if(token===queue)msg('Звук не открылся. Нажми ещё раз или используй подсказку.')})}
 play()
}
function sound(id){const a=new Audio(fx(id)+'.mp3');a.volume=.24;a.play().catch(()=>{})}
function msg(t){$('#msg').textContent=t}
function bad(t){s.errors[s.i]=(s.errors[s.i]||0)+1;save();msg(t+(s.errors[s.i]>=2?' Открой «Подсказку».':''))}
function popup(text,close='Понятно'){finishAudio();$('#inner').innerHTML=text+(text.includes('data-id="next"')?'':row(gold(close,'close')));dialog.showModal()}
function move(i){finishAudio();dialog.close();s.i=i;save();render();window.scrollTo(0,0)}
function next(){s.steps[s.i]=true;move(s.i+1)}
function split(title,copy,actions,right){return `<section class="scene split"><div><h2>${title}</h2><p>${copy}</p>${actions}</div><div class="panel">${right}</div></section>`}
const word=(w,py,ru)=>`<span class="term"><strong lang="zh">${w}</strong> <span>${py}</span> <small>(${ru})</small></span>`
const phone=word('手机','shǒujī','телефон'),jersey=word('球衣','qiúyī','футбольная майка'),horse=word('马','mǎ','конь'),thank=word('谢谢！','Xièxie!','Спасибо!'),ask=word('多少钱？','Duōshao qián?','Сколько стоит?'),want=word('我要这件球衣。','Wǒ yào zhè jiàn qiúyī.','Я хочу эту майку.')
const turn=()=>s.jumps?word('该你了。','Gāi nǐ le.','Твой ход.'):word('该我了。','Gāi wǒ le.','Мой ход.')
const nation=n=>n?word('葡萄牙人','Pútáoyá rén','португалец'):word('法国人','Fǎguó rén','француз')
const nums=[['幺零','yāo líng','10'],['零幺','líng yāo','01'],['一六','yī liù','16']]
const pair=k=>word(...nums[k])
const price=()=>!s.sale?word('二十八块','èrshíbā kuài','28 юаней'):s.price===16?word('十六块','shíliù kuài','16 юаней'):word('十八块','shíbā kuài','18 юаней')
const mom=q=>`<div class="mom"><b>Мама</b> «${q}»</div>`
const echo=(label,id)=>b('▶ '+label,id,'echo')
const cell=n=>word(...foods[n])
const phoneAudio='../media/riddle-fair/studio/phoneword'
function renderCopy(){return mom('Что звенит?')+echo(phone,'phoneSound')+'<p>Повтори и найди телефон. '+clues[s.spot]+'</p>'}

function render(){
 let i=s.i,html=''
 $('nav').innerHTML=i>0&&i<8?`<b>${i} / 7　${titles[i]}</b>`+Array.from({length:7},(_,j)=>`<span class="${j<i-1?'past':j===i-1?'on':''}"></span>`).join(''):''
 $('#help').hidden=!(i>0&&i<8);msg('')
 if(i===0||i===8){
 let win=i===8
 html=`<section class="scene cover"><div class="copy"><h1>${win?'Кубок наш!':'Кубок №40'} <span>${win?'Два гола!':'Игра с мамой'}</span></h1>
 <p>${win?'Ударов за матч — '+s.kicks+'. Золотая майка твоя!':'Собери команду, забери форму и забей маме два гола. Она спрашивает, ты нажимаешь и повторяешь за диктором. Хватит одного слова!'}</p>
 ${win?`<p>Запиши Игорю два коротких ответа вместе с мамой. В «Микрофоне» есть образец.</p>${row(gold('Микрофон','recap'),ghost('Бонус · Покажи без слов','bonus'),ghost('Ещё матч','again'))}`:row(gold('Играть!'),ghost('Маме','rules'))}
 <small>${win?'Капитан команды №40':'7 мини-игр · 10–15 минут'}</small></div><div class="heroShirt">${shirt(40)}</div></section>`}
 if(i===1)html=`<section class="hunt"><div class="map">${objects.map(([n,x,y],j)=>`<button style="--x:${x}%;--y:${y}%" data-id="spot${j}" class="spot">${n}</button>`).join('')}</div><div><h2>Дзынь-дзынь!</h2>${renderCopy()}${row(ghost('Маме','secret'),ghost('Показать место','solo'))}${s.note?'<p>'+objects[[1,3,5][s.spot]][0]+'</p>':''}</div></section>`
 if(i===2)html=split('Звонок игрока','Слушай, нажми флаг и повтори слово. Затем нажми две пары цифр по порядку.',mom('Кто звонит?')+row(gold('▶ Звонок игрока','listen'),ghost('Медленно','slow'))+row(...nums.map((_,k)=>b(pair(k),'pair'+k,'pair')))+b('Показать код','light'),row(...[0,1].map(j=>b(`<span class="flag f${j}"></span>`+nation(j),'flag'+j,s.flag===j?'primary':'')))+`<div class="code">${s.digits.padEnd(4,'·')}</div><div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>b(n,'n'+n)).join('')}${b('Стереть','erase')}${b(0,'n0')}${gold('Звонок','call')}</div>`)
 if(i===3)html=split('Кафе команды','Послушай заказ. Перетащи еду на поднос или нажми на неё. Повтори за диктором.',mom('Что будем пить?')+row(gold('▶ Заказ','listen'),ghost('Медленно','slow'))+b('Показать заказ','light'),`<div class="food">${foods.map((_,n)=>`<button draggable="true" data-id="food${n}">${img(n)}${cell(n)}</button>`).join('')}</div><div id="tray" class="tray">${s.tray.map(img).join('')||'Поднос на три места'}</div>`+row(b('Убрать','undo'),gold('Передать','serve')))
 if(i===4)html=split('Прыжок коня','Прыгни в оранжевую рамку. Передай ход маме. Вместе доберитесь до ключа!',mom('Чей ход?')+echo(turn(),'listen')+row(echo(horse,'knight')),`<div class="board">${Array.from({length:16},(_,n)=>b(n===s.at?'♞':n===3?'🔑':'', 'sq'+n,(n===s.at?'piece':(Math.floor(n/4)+n)%2?'dark':'')+(legal(n)&&(!s.jumps||n===3||s.show)?' hint':''))).join('')}</div>`+row(b('Вернуть коня','return'),b('Все ходы','legal')))
 if(i===5)html=split('Твоя форма','Повтори слово и нажми на майку капитана №40.',mom('Что ты хочешь?')+echo(jersey,'jersey')+'<p>Номер '+word('四十','sìshí','сорок')+'</p>',`<div class="offers">${[14,40,4].map(n=>b(shirt(n),'pick'+n)).join('')}</div>`)
 if(i===6)html=split('Магазин клуба',s.sale?'Теперь без упаковки. Послушай цену и набери её монетами.':'У тебя 20 юаней. Послушай цену. Хватит на набор с подарочной коробкой?',mom('Сколько стоит?')+row(echo(ask,'question'))+row(gold('▶ Цена','listen'),ghost('Медленно','slow'))+'<div id="quote">'+(s.quoted?price():'')+'</div>'+ghost('Маме','seller'),shirt(40)+(s.sale?row(...[10,5,2,1].map(n=>b(n+' ¥','coin'+n)))+`<p class="zh">${sum()} ¥</p>`+row(b('Сброс','clear'),gold('Оплатить','pay')):row(gold('Убрать коробку','cheaper'),b('Взять за 28 ¥','pay'))))
 if(i===7)html=`<section class="pitch"><h2>Пенальти за кубок</h2><p>${s.goals} из 2 голов　 Мама спрашивает «Куда бьёшь?»</p>${row(gold(s.keep===undefined?'Мама выбирает угол':'Угол засекречен','goalie'),ghost('Помощь тренера','hint'))}<div class="net">${b(word(...directions[0]),'shoot0')}${keeper}${b(word(...directions[1]),'shoot1')}</div><div class="kick"><button id="kick" aria-label="Удар по мячу" data-id="kick"><span class="ball"></span><b>Назови сторону и бей!</b></button></div></section>`

 main.innerHTML=html;main.style.setProperty('--bg','url('+vault+rooms[i]+'.webp)')
 if(i===3){for(let el of document.querySelectorAll('.food button'))el.ondragstart=e=>e.dataTransfer.setData('text/plain',el.dataset.id)
 $('#tray').ondragover=e=>e.preventDefault();$('#tray').ondrop=e=>{e.preventDefault();const n=e.dataTransfer.getData('text/plain');if(/^food[0-5]$/.test(n))act(n)}}
 if(i===7){const el=$('#kick');let x
 el.onpointerdown=e=>{x=e.clientX;el.setPointerCapture(e.pointerId)}
 el.onpointerup=e=>{if(Math.abs(e.clientX-x)>25)shoot(+(e.clientX>x))}}
}
const sum=()=>s.cash.reduce((x,y)=>x+y,0)
const legal=n=>Math.abs(n%4-s.at%4)*Math.abs(Math.floor(n/4)-Math.floor(s.at/4))===2
const code=()=>s.pair?'0116':'1001'
const order=()=>s.menu.map(cell).join(' → ')
const digits=()=>pair(+s.pair)+' → '+pair(+s.pair+1)

const clues=['Слева. Он круглый, но это не кубок.','Справа. Этот предмет показывает время.','Между левыми и правыми полками. Отсюда видно поле.']
function secret(title,body){popup(`<h2>${title}</h2><p>Капитан, закрой глаза!</p>${gold('Показать маме','peek')}<div id="secret" hidden>${body}</div>`,'Спрятать')}
function suggest(){
 const tips=['',phone+' · '+clues[s.spot],nation(s.country)+'<br>'+digits(),order(),horse+' · Две клетки прямо и одна в сторону. Нажми клетку с оранжевой рамкой.',jersey+' · '+word('四十','sìshí','40'),price()+(s.sale?' · Нажми '+(s.price===16?'10, 5, 1':'10, 5, 2, 1'):' · Убери коробку.'),directions.map(x=>word(...x)).join(' / ')+'<p>Сначала мама прячет свой выбор. Потом назови сторону и нажми на неё.</p>']
 s.help[s.i]=true;save()
 popup('<h2>Подсказка тренера</h2><p>'+tips[s.i]+'</p>')
}

function listen(slow){
 if(s.i===6){s.quoted=true;save();$('#quote').innerHTML=price()}
 say(({2:[clip(s.country?3:4),clip(s.pair?41:42),clip(s.pair?40:41)],3:s.menu.map(n=>clip(foods[n][4])),4:[chess(s.jumps?'your-turn':'my-turn')],6:['audio/p'+(s.sale?s.price:28)]})[s.i],slow)
}
function shoot(side){
 if(busy)return
 busy=true
 const el=$('.ball'),net=$('.net'),g=$('.keeper'),keeperSide=s.keep??rnd(2),hit=keeperSide!==side
 const a=el.getBoundingClientRect(),r=net.getBoundingClientRect(),x=r.left+r.width*(side?.83:.17)-a.left-a.width/2,y=r.top+r.height*.46-a.top
 let dur=matchMedia('(prefers-reduced-motion: reduce)').matches?30:780
 sound('kick')
 el.animate([{transform:'none'},{transform:`translate(${x*.48}px,${y*.8}px) scale(.8) rotate(200deg)`,offset:.52},{transform:`translate(${x}px,${y}px) scale(.5) rotate(420deg)`}],{duration:dur,fill:'forwards'})
 g.animate([{transform:'translateX(-50%)'},{transform:`translateX(${keeperSide?100:-200}%) rotate(${keeperSide?56:-56}deg)`}],{duration:dur,fill:'forwards'})
 setTimeout(()=>{s.kicks++;if(hit){s.goals++;sound('goal')}delete s.keep;save()
 msg(hit?'Гол!':'Вратарь поймал. Бей ещё!')

 setTimeout(()=>{busy=false;if(s.goals===2){s.done=true;next()}else{render();msg(hit?'Ещё один гол до кубка!':'Вратарь поймал мяч. Бей ещё!')}},1050)},dur)
}
function act(id){
 if(busy)return
 if(id==='close'){finishAudio();dialog.close();return}
 if(id==='rules')return popup('<h2>Мама и капитан</h2><p>Читайте вопрос вслух по-русски. Нажмите ▶ или картинку еды. Повторите слово вместе. Задайте тот же вопрос ещё раз и дайте Аскару ответить одним словом. Можно слушать сколько угодно.</p><p>Ваша цель — услышать знакомые слова в игре и повторить их. В конце запишите два ответа для Игоря. Бонус по желанию.</p><p>Если играешь один, нажимай на образцы. В воротах компьютер сыграет за маму.</p>')
 if(id==='phoneSound')return say([phoneAudio])
 if(id==='jersey')return say(['audio/jersey'])
 if(id==='light')return suggest()
 if(id.startsWith('pair')){const k=+id[4];s.digits=(s.digits.length===2?s.digits:'')+nums[k][2];save();render();say([clip(42-k)]);return}


 if(id==='again')return popup('<h2>Новый матч?</h2><p>Тайники, цены и заказ могут измениться. Текущий раунд начнётся заново.</p>'+gold('Начать заново','restart'),'Отмена')
 if(id==='restart'){const old=s;s=fresh();s.run=old.run+1;s.spot=(old.spot+1+rnd(2))%3;s.pair=1-old.pair;s.price=old.price===16?18:16;move(0);return}
 if(id==='next')return next()
 if(id==='bonus'){
 const choices=[[0,1],[2,4],[1,5],[2,0],[4,3]],n=s.bonus||0
 popup('<h2>Покажи без слов</h2><details><summary>Только для мамы</summary>Изобразите, как '+['пьёте воду после матча','откусываете яблоко','дуете на горячий чай','пьёте воду','лепите пельмени'][n]+'.</details>'+mom('Что у меня?')+'<p>Выбери, послушай и повтори.</p>'+row(...choices[n].map(j=>echo(cell(j),'answer'+foods[j][4])))+row(b('Другой раунд','moreBonus')));return}
 if(id==='moreBonus'){s.bonus=((s.bonus||0)+1)%5;save();return act('bonus')}
 if(id.startsWith('answer'))return say([clip(+id.slice(6))])

 if(id==='hint')return suggest()
 if(id==='peek'){$('#secret').hidden=false;dialog.querySelector('[data-id=peek]').hidden=true;return}
 if(id==='secret')return secret('Маме','<p>Изобразите звонок. Спросите «Что звенит?» и нажмите на слово. Ответьте вместе, потом дайте Аскару повторить.</p>'+echo(phone,'phoneSound')+'<p>Телефон там, где '+objects[[1,3,5][s.spot]][0]+'.</p>')

 if(id==='solo'){s.note=clues[s.spot];save();render();return}
 if(id.startsWith('spot')){
 if(+id.slice(4)!==[1,3,5][s.spot]){bad('Тут пусто. Нажми «Показать место».');return}
 popup('<h2>Есть телефон!</h2>'+mom('Что ты нашёл?')+echo(phone,'phoneSound')+gold('Ответить на звонок','next'));return}

 if(id==='listen'||id==='slow'){if(id==='slow'){s.help[s.i]=true;save()}listen(id==='slow');return}
 if(id.startsWith('flag')){s.flag=+id[4];save();render();say([clip(s.flag?3:4)]);return}
 if(/^n[0-9]$/.test(id)||id==='erase'){s.digits=id==='erase'?s.digits.slice(0,-1):(s.digits+id[1]).slice(0,4);save();$('.code').textContent=s.digits.padEnd(4,'·');return}
 if(id==='call'){
 if(s.flag!==s.country)return bad('Проверь страну по первому слову в записи.')
 if(s.digits!==code()){s.digits='';save();render();return bad('Перезвони. Послушай отдельно каждую пару цифр.')}
 return popup('<h2>Игрок в команде!</h2>'+mom('Кто звонил?')+echo(nation(s.country),'answer'+(s.country?3:4))+gold('В кафе','next'))}

 if(id.startsWith('food')||id==='undo'){if(id==='undo')s.tray.pop();else{let j=+id[4];say([clip(foods[j][4])]);if(j!==s.menu[s.tray.length])return msg('Попробуй ещё! Нажми «Показать заказ».');s.tray.push(j)}save();render();return}

 if(id==='serve'){if(s.tray.join()!=s.menu.join())return bad('Проверь поднос слева направо. Начни с напитка.')
 return popup('<h2>Заказ готов!</h2>'+mom('Что у нас на обед?')+echo(cell(s.menu[1]),'answer'+foods[s.menu[1]][4])+gold('К шахматам','next'))}

 if(id==='knight'){say([chess('knight')]);msg('马 mǎ (конь). Конь ходит буквой Г.');return}
 if(id==='legal'){s.show=true;s.help[4]=true;save();render();return}
 if(id==='return'){s.at=12;s.jumps=0;s.show=false;save();render();return}
 if(id.startsWith('sq')){
 const n=+id.slice(2)
 if(!legal(n))return bad('Конь прыгает буквой Г. Попробуй другой ход.')
 s.show=false;s.at=n;s.jumps++
 if(n===3)return popup('<h2>Ключ твой!</h2><p>Открой шкафчик с формой.</p>'+gold('К майкам','next'))

 if(s.jumps===2){act('return');bad('За два хода не вышло. Попробуйте через другую клетку.');return}
 save();render();say([chess('your-turn')]);return}
 if(id.startsWith('pick')){if(id!=='pick40')return bad('Найди четвёрку с нулём.');next();return}

 if(id==='seller')return secret('Мама за кассой','<p>Нажмите вопрос. Потом закройте карточку, нажмите «Цена» и вместе повторите сумму.</p>'+echo(ask,'question')+'<p>'+price()+'</p>')

 if(id==='cheaper'){if(!s.quoted)return bad('Нажми «Цена».');s.sale=true;s.quoted=false;s.cash=[];save();render();msg('Продавец убрал упаковку. Сколько теперь?');return}
 if(id.startsWith('coin')||id==='clear'){if(id==='clear')s.cash=[];else{let v=+id.slice(4);if(sum()+v>20)return bad('У клуба всего 20 юаней.');s.cash.push(v)}save();render();return}
 if(id==='pay'){
 if(!s.quoted)return bad('Нажми «Цена» и повтори сумму.')
 if(!s.sale)return bad('Комплект дороже 20 юаней. Как поступишь?')
 if(sum()!==s.price)return bad(sum()<s.price?'Пока мало. Послушай цену ещё раз.':'Переплата! Сбрось монеты и собери точную сумму.')
 return popup('<h2>Майка №40 у тебя!</h2>'+mom('Что скажем продавцу?')+echo(thank,'thanks')+gold('На поле','next'))}

 if(id==='goalie')return secret('Мама, ты вратарь',`<p>Выбери сторону тайком от капитана. Когда он назовёт свой угол, пусть нажмёт на него в воротах или смахнёт мяч в эту сторону.</p>`+row(b('Влево','keep0'),b('Вправо','keep1')))
 if(id.startsWith('keep')){s.keep=+id[4];dialog.close();save();render();return}
 if(id==='kick'){msg('Назови сторону и нажми на неё в воротах.');return}
 if(id.startsWith('shoot'))return shoot(+id[5])
 if(id==='recap')return popup('<h2>Микрофон капитана</h2><p>Потренируйся с мамой. Потом запишите ответы в мессенджере и отправьте Игорю. Можно повторять за диктором.</p>'+mom('Что купил?')+echo(jersey,'jersey')+mom('Сколько стоит?')+echo(price(),'finalPrice')+'<details><summary>Бонус · Фраза целиком</summary>'+echo(want,'sample')+echo(ask,'question')+echo(thank,'thanks')+'</details>')
 if(id==='finalPrice')return say(['audio/p'+s.price])


 if(['sample','question','thanks'].includes(id))say(['audio/'+({sample:'want',question:'price',thanks:'thanks'})[id]])
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-id]');if(el)act(el.dataset.id)})
dialog.onclose=()=>finishAudio()
render()

if(location.protocol==='https:' && 'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
