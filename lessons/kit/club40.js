'use strict'
const $=q=>document.querySelector(q),main=$('main'),dialog=$('dialog'),audio=new Audio(),key='askar.40.detective.v2',rnd=n=>Math.floor(Math.random()*n)
const rooms=['hq','hq','phone','lounge','archive','files','hq','stadium','stadium']
const titles=['Дело №40','Обыск штаба','Звонок агента','Заказ свидетеля','Шахматный сейф','В мастерской','Касса клуба','Пенальти','Награда']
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
function render(){
 let i=s.i,html=''
 $('nav').innerHTML=i>0&&i<8?`<b>${i} / 7　${titles[i]}</b>`+Array.from({length:7},(_,j)=>`<span class="${j<i-1?'past':j===i-1?'on':''}"></span>`).join(''):''
 $('#help').hidden=!(i>0&&i<8);msg('')
 if(i===0||i===8){
 let win=i===8
 html=`<section class="scene cover"><div class="copy"><h1>${win?'Капитан, мы в финале!':'Кто спрятал'} <span>${win?'我们赢了！':'форму №40?'}</span></h1>
 <p>${win?'Агент спрятал майку в мастерской, чтобы пришить твой номер. Ты нашёл её и забил два гола!':'На вешалке остался только крючок. До матча один час. Мама — тайный агент. Только она знает, где искать первую улику.'}</p>
 ${win?`<p>Голов 2　 Ударов ${s.kicks}</p><p>Запиши Игорю голосовое. Попроси майку по-китайски, спроси цену и скажи спасибо.</p>${row(gold('Вспомнить слова','recap'),ghost('Пантомима с мамой','bonus'),ghost('Новое дело','again'))}`:row(gold('В штаб!'),ghost('Играем вдвоём','rules'))}
 <small>${win?'Золотая форма №40 в коллекции клуба':'10–15 минут　 /　 Можно играть одному'}</small></div><div class="heroShirt ${win?'':'lost'}">${shirt(win?'40':'?')}</div></section>`}
 if(i===1){
 html=`<section class="hunt"><div class="map">${objects.map(([n,x,y],j)=>`<button style="--x:${x}%;--y:${y}%" data-id="spot${j}" class="spot">${n}</button>`).join('')}</div><div><h2>Где телефон?</h2><p>Спроси маму по-китайски, где телефон. Она выдаст две улики. Обыщи штаб!</p>${row(gold('Секрет мамы','secret'),ghost('Играю один','solo'))}${s.note?`<div class="evidence">${s.note}</div>`:''}</div></section>`
 }
 if(i===2)html=split('Алло, это агент!','В голосовом прячутся страна игрока и две пары цифр. Выбери флаг, набери код и позвони. В телефоне единица звучит как 幺.',row(gold('Слушать','listen'),ghost('Медленно','slow'))+`<p>Скажи маме, кто звонил. Начни с <span lang="zh">他是…</span></p>`,row(...['Франция','Португалия'].map((l,j)=>b(`<span class="flag f${j}"></span>${l}`,'flag'+j,s.flag===j?'primary':'')))+`<div class="code">${s.digits.padEnd(4,'·')}</div><div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>b(n,'n'+n)).join('')}${b('Стереть','erase')}${b(0,'n0')}${gold('Звонок','call')}</div>`)
 if(i===3)html=split('Свидетель в VIP-зале','Агент видел посыльного. Пока мама берёт у него интервью, собери заказ по записи. Нажимай на продукты по порядку или перетащи их на поднос.',row(gold('Заказ','listen'),ghost('Медленно','slow'))+`<p>Мама спрашивает <span lang="zh">你喝什么？</span> Что ты пьёшь? Ответь про себя.</p>`,`<div class="food">${foods.map(([w],n)=>`<button draggable="true" data-id="food${n}">${img(n)}${w}</button>`).join('')}</div><div id="tray" class="tray">${s.tray.map(img).join('')||'Поднос на три места'}</div>`+row(b('Убрать','undo'),gold('Передать','serve')))
 if(i===4)html=split('Сейф на шахматной доске','Посыльный спрятал квитанцию под ключом. Доведи коня до ключа за два хода. Сначала капитан, потом мама. Передавай ход по-китайски.',row(gold('Чей ход?','listen'),ghost('Как ходит конь','knight'))+`<p>${s.jumps?'Теперь ход мамы.':'Первый ход твой.'}</p>`,`<div class="board">${Array.from({length:16},(_,n)=>b(n===s.at?'♞':n===3?'🔑':'', 'sq'+n,(n===s.at?'piece':(Math.floor(n/4)+n)%2?'dark':'')+(s.show&&legal(n)?' hint':''))).join('')}</div>`+row(b('Вернуть коня','return'),b('Показать ходы','legal')))
 if(i===5)html=split('Кто забрал форму?','Сейф открыт! В записке написано, что майку забрал мастер. Он пришивает номера. Найди свою квитанцию и прочитай номер вслух.',`<div class="evidence zh" lang="zh">四十号球衣</div><p>Слева и справа есть похожие майки. Почему они не подходят?</p>`,`<div class="offers">${[14,40,4].map(n=>b(shirt(n),'pick'+n)).join('')}</div><p>Мама выбирает другую майку и спрашивает, чей это номер.</p>`)
 if(i===6)html=split('Договорись с продавцом','Заказ ещё не оплачен. Попроси майку и спроси цену по-китайски. Бюджет клуба 20 юаней. Если дорого, попроси другой вариант.',row(gold('Мама за кассой','seller'),ghost('Ответ продавца','listen'))+`<p>${s.sale?'Теперь у тебя майка без дорогой упаковки. Снова спроси цену.':'На витрине подарочный комплект.'}</p>`,shirt(40)+`<p>Отдай точную сумму</p>`+row(...[10,5,2,1].map(n=>b(n+' ¥','coin'+n)))+`<p class="zh">${sum()} ¥</p>`+row(b('Сброс','clear'),gold('Оплатить','pay'))+(s.sale?'':b('Слишком дорого','cheaper')))
 if(i===7)html=`<section class="pitch"><h2>Пенальти за кубок</h2><p>${s.goals} из 2 голов　 Аскар бьёт, мама ловит</p><div class="net">${b('左','shoot0')}${keeper}${b('右','shoot1')}</div><div class="kick"><button id="kick" aria-label="Удар по мячу" data-id="kick"><span class="ball"></span><b>Назови сторону и бей!</b></button></div>${row(gold(s.keep===undefined?'Мама выбирает угол':'Угол засекречен','goalie'),ghost('Помощь тренера','hint'))}</section>`
 main.innerHTML=html;main.style.setProperty('--bg','url('+vault+rooms[i]+'.webp)')
 if(i===3){for(let el of document.querySelectorAll('.food button'))el.ondragstart=e=>e.dataTransfer.setData('text/plain',el.dataset.id)
 $('#tray').ondragover=e=>e.preventDefault();$('#tray').ondrop=e=>{e.preventDefault();const n=e.dataTransfer.getData('text/plain');if(/^food[0-5]$/.test(n))act(n)}}
 if(i===7){const el=$('#kick');let x
 el.onpointerdown=e=>{x=e.clientX;el.setPointerCapture(e.pointerId)}
 el.onpointerup=e=>{if(Math.abs(e.clientX-x)>25)shoot(+(e.clientX>x))}}
}
const sum=()=>s.cash.reduce((x,y)=>x+y,0)
const legal=n=>Math.abs(n%4-s.at%4)*Math.abs(Math.floor(n/4)-Math.floor(s.at/4))===2
const country=()=>s.country?'葡萄牙人':'法国人',code=()=>s.pair?'0116':'1001'
const foodText=()=>s.menu.map(n=>foods[n][0]).join('、')
const clues=['Слева. Он круглый, но это не кубок.','Справа. Этот предмет показывает время.','Между левыми и правыми полками. Отсюда видно поле.']
function secret(title,body){popup(`<h2>${title}</h2><p>Капитан, закрой глаза!</p>${gold('Показать маме','peek')}<div id="secret" hidden>${body}</div>`,'Спрятать')}
function suggest(){
 const tips=['','手机在哪儿？ Shǒujī zài nǎr? Где телефон?','Сначала страна. 法国人 — француз, 葡萄牙人 — португалец. 幺零 — 10, 零幺 — 01, 一六 — 16.','Слушай по частям. 水 shuǐ, 茶 chá, 苹果 píngguǒ, 包子 bāozi, 饺子 jiǎozi, 米饭 mǐfàn.','马 mǎ — конь. Две клетки прямо и одна в сторону. 该我了 — мой ход. 该你了 — твой ход.','四 sì — четыре. 十 shí — десять. 四十 sìshí — четыре десятка.','Покажи на майку. Начни с 我要… Затем спроси 多少…','左 zuǒ — влево. 右 yòu — вправо. Выбирай сторону со своей точки зрения.']
 const extra=['',clues[s.spot],country()+'　'+code(),foodText(),'От старта сначала прыгни на вторую клетку второго ряда сверху.','Номер 40. Скажи 四十号。','我要这件球衣。多少钱？ Wǒ yào zhè jiàn qiúyī. Duōshao qián?','门将 ménjiàng — вратарь. После гола крикни 进球了！ Jìn qiú le!']
 s.help[s.i]=true;save()
 popup(`<h2>Подсказка тренера</h2><p>${tips[s.i]}</p><details><summary>Ещё помощь</summary><p>${extra[s.i]}</p>${s.i===6?row(b('Просьба','sample'),b('Вопрос','question')):''}</details>`)
}
function listen(slow){
 if(s.i===6){s.quoted=true;save()}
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
 msg(hit?'进球了！ Гол!':'门将！ Вратарь поймал. Попробуй другой угол.')
 setTimeout(()=>{busy=false;if(s.goals===2){s.done=true;next()}else{render();msg(hit?'Ещё один гол до кубка!':'Вратарь поймал мяч. Бей ещё!')}},1050)},dur)
}
function act(id){
 if(busy)return
 if(id==='close'){finishAudio();dialog.close();return}
 if(id==='rules')return popup('<h2>Дело для двоих</h2><p>Аскар управляет штабом, слушает китайские улики и говорит за капитана. Мама получает секретные задания. Китайский знать не нужно.</p><p>Прежде чем открыть подсказку, дайте Аскару пять секунд. Если слово забыто, включите запись ещё раз. Ходы не сгорают.</p><p>В конце попросите Аскара прислать Игорю голосовое с просьбой, вопросом о цене и благодарностью. Бонус по желанию — назвать цену и рассказать, чей ход.</p><p>Если играешь один, нажми «Играю один», послушай продавца и бей без выбора мамы. Вратарь сыграет сам.</p>')
 if(id==='again')return popup('<h2>Новый матч?</h2><p>Улики, цены и заказ могут измениться. Текущий раунд начнётся заново.</p>'+gold('Начать заново','restart'),'Отмена')
 if(id==='restart'){const old=s;s=fresh();s.run=old.run+1;s.spot=(old.spot+1+rnd(2))%3;s.pair=1-old.pair;s.price=old.price===16?18:16;move(0);return}
 if(id==='next')return next()
 if(id==='bonus'){
 const cards=[
 ['他是谁？','Tā shì shéi?','Кто он?',36,'Покажите на фото футболиста и вопросительно разведите руками.'],
 ['这是什么？','Zhè shì shénme?','Что это?',37,'Возьмите необычный предмет и с любопытством разглядывайте его.'],
 ['他在哪儿？','Tā zài nǎr?','Где он?',35,'Спрячьте игрушечного игрока и покажите, как ищете его.'],
 ['我忘了。','Wǒ wàng le.','Я забыл.',31,'Начните вводить воображаемый код, замрите и хлопните себя по лбу.'],
 ['生日快乐！','Shēngrì kuàilè!','С днём рождения!',34,'Изобразите торт со свечками и задуйте их.']
 ]
 const n=s.bonus||0,x=cards[n]
 popup('<h2>Пантомима для мамы</h2><p>Аскар отворачивается. Мама читает задание и изображает его без слов. Аскар угадывает реплику по-китайски.</p><details><summary>Только для мамы</summary><p>'+x[2]+'</p><p>'+x[4]+'</p></details>'+row(b('Слушать ответ','answer'+x[3]),b('Другая карточка','moreBonus'))+'<details><summary>Проверить слова</summary><p class="zh">'+x[0]+'</p>'+x[1]+' '+x[2]+'</details>');return}
 if(id==='moreBonus'){s.bonus=((s.bonus||0)+1)%5;save();return act('bonus')}
 if(id.startsWith('answer'))return say([clip(+id.slice(6))])
 if(id==='hint')return suggest()
 if(id==='peek'){$('#secret').hidden=false;dialog.querySelector('[data-id=peek]').hidden=true;return}
 if(id==='secret')return secret('Только для мамы',`<p>Аскар ищет телефон. Пусть спросит «Где телефон?» по-китайски. Затем скажите только первую улику.</p><b>${['左边 zuǒbian — слева','右边 yòubian — справа','中间 zhōngjiān — посередине'][s.spot]}</b><p>Вторая улика, если попросит: ${clues[s.spot]}</p><p>Примите 手机在哪儿？или короткое 在哪儿？ с жестом.</p>`)
 if(id==='solo'){s.note=clues[s.spot];save();render();return}
 if(id.startsWith('spot')){
 if(+id.slice(4)!==[1,3,5][s.spot]){bad('Здесь только след от бутсы. Попроси ещё одну улику.');return}
 popup('<h2>Есть телефон!</h2><p>На экране пропущенный звонок. Агент спрятал код в сообщении от футболиста.</p>'+gold('Прослушать дело','next'));return}
 if(id==='listen'||id==='slow'){if(id==='slow'){s.help[s.i]=true;save()}listen(id==='slow');return}
 if(id.startsWith('flag')){s.flag=+id[4];save();render();return}
 if(/^n[0-9]$/.test(id)||id==='erase'){s.digits=id==='erase'?s.digits.slice(0,-1):(s.digits+id[1]).slice(0,4);save();$('.code').textContent=s.digits.padEnd(4,'·');return}
 if(id==='call'){
 if(s.flag!==s.country)return bad('Проверь страну по первому слову в записи.')
 if(s.digits!==code()){s.digits='';save();render();return bad('Перезвони. Послушай отдельно каждую пару цифр.')}
 return popup(`<h2>Агент на связи!</h2><p>Звонил ${s.country?'португалец':'француз'}. Он видел посыльного в VIP-зале. Там тебя ждёт свидетель.</p>`+gold('Бегом в зал','next'))}
 if(id.startsWith('food')||id==='undo'){if(id==='undo')s.tray.pop();else if(s.tray.length<3)s.tray.push(+id[4]);save();render();return}
 if(id==='serve'){if(s.tray.join()!=s.menu.join())return bad('Проверь поднос слева направо. Начни с напитка.')
 return popup('<h2>Под подносом записка!</h2><p>«Квитанция в шахматном сейфе. Ключ возьмёт только конь».</p>'+gold('К сейфу','next'))}
 if(id==='knight'){say([chess('knight')]);msg('马 mǎ. Конь ходит буквой Г.');return}
 if(id==='legal'){s.show=true;s.help[4]=true;save();render();return}
 if(id==='return'){s.at=12;s.jumps=0;s.show=false;save();render();return}
 if(id.startsWith('sq')){
 const n=+id.slice(2)
 if(!legal(n))return bad('Конь прыгает буквой Г. Попробуй другой ход.')
 s.show=false;s.at=n;s.jumps++
 if(n===3)return popup('<h2>Ключ твой!</h2><p>Майки в сейфе нет. Зато здесь три квитанции из мастерской. На какой твой номер?</p>'+gold('Проверить квитанции','next'))
 if(s.jumps===2){act('return');bad('За два хода не вышло. Попробуйте через другую клетку.');return}
 save();render();say([chess('your-turn')]);return}
 if(id.startsWith('pick')){if(id!=='pick40')return bad('Проверь, где стоит 十. Нужно четыре десятка.');next();return}
 if(id==='seller')return secret('Мама за кассой',`<p>Пусть Аскар попросит майку и спросит цену. Подходит и 我要这个。多少钱？</p><p>${s.sale?'Без упаковки цена '+s.price+' юаней.':'С упаковкой стоит 28 юаней. Денег не хватит. Дайте ему самому отказаться от упаковки.'}</p><p>Закройте карточку и нажмите «Ответ продавца». После оплаты дождитесь «спасибо».</p>`)
 if(id==='cheaper'){if(!s.quoted)return bad('Сначала спроси цену и послушай продавца.');s.sale=true;s.quoted=false;s.cash=[];save();render();msg('Продавец убрал упаковку. Сколько теперь?');return}
 if(id.startsWith('coin')||id==='clear'){if(id==='clear')s.cash=[];else{let v=+id.slice(4);if(sum()+v>20)return bad('У клуба всего 20 юаней.');s.cash.push(v)}save();render();return}
 if(id==='pay'){
 if(!s.quoted)return bad('Сначала задай вопрос и включи ответ продавца.')
 if(!s.sale)return bad('Комплект дороже 20 юаней. Как поступишь?')
 if(sum()!==s.price)return bad(sum()<s.price?'Пока мало. Послушай цену ещё раз.':'Переплата! Сбрось монеты и собери точную сумму.')
 return popup('<h2>Майка №40 у тебя!</h2><p>Поблагодари продавца. Команда ждёт два точных удара. Мама может тайно выбрать, куда прыгнет вратарь, а ты назови сторону и бей.</p>'+row(b('Вспомнить слово','thanks'),gold('На поле','next')))}
 if(id==='goalie')return secret('Мама, ты вратарь',`<p>Выбери сторону тайком от капитана. Когда он назовёт свой угол, пусть нажмёт на него в воротах или смахнёт мяч в эту сторону.</p>`+row(b('Влево','keep0'),b('Вправо','keep1')))
 if(id.startsWith('keep')){s.keep=+id[4];dialog.close();save();render();return}
 if(id==='kick'){msg('Скажи 左 или 右 и смахни мяч в сторону. Можно нажать прямо на ворота.');return}
 if(id.startsWith('shoot'))return shoot(+id[5])
 if(id==='recap')return popup(`<h2>Повтори без подсказки</h2><p>Какая майка тебе нужна? Сколько она стоит? Скажи спасибо. Потом послушай образец.</p>${row(b('Просьба','sample'),b('Цена','question'),b('Спасибо','thanks'))}<p>Слова из дела</p><p>${country()}　${foodText()}　马　左　右</p><p>В матче было ударов: ${s.kicks}. Опоры открывались на этапах: ${Object.keys(s.help).map(k=>titles[k]).join(', ')||'нет отметок'}. Устный ответ проверит Игорь.</p>`)
 if(['sample','question','thanks'].includes(id))say(['audio/'+({sample:'want',question:'price',thanks:'thanks'})[id]])
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-id]');if(el)act(el.dataset.id)})
dialog.onclose=()=>finishAudio()
render()

if(location.protocol==='https:' && 'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
