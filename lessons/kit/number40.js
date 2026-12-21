'use strict'
const $=q=>document.querySelector(q),key='askar.4.1.number40.v1',audio=new Audio()
let s={at:0,ok:[],tries:[],help:[],heard:[]}
try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{$('#storage').textContent='Браузер не сохраняет ответы. Можно продолжить.'}}
const sound=(k,label,slow=false)=>`<button data-a="audio/${k}" data-speed="${slow?.75:1}">${label}</button>`
const choices=(items,cls='')=>'<div class="row">'+items.map((x,j)=>`<button class="${cls}" data-pick="${j}" ${s.ok[s.at]||s.at<2&&!s.heard[s.at]?'disabled':''}>${x}</button>`).join('')+'</div>'
const tips=['Послушай начало. Слышишь 二十 или сразу 十?','Если слышишь 十八, посчитай десять и ещё восемь.','Ищи 号. Номер стоит перед ним. 四十 читается sìshí.','Какое число нужно прибавить к восемнадцати, чтобы получить двадцать?']
const feedback=['У первого продавца 28 юаней. Запомни цену.','У второго продавца 18 юаней.','Номер 40 и цена в пределах бюджета. Подходит!','Два юаня сдачи. Скажи 两块 (liǎng kuài). Само число 2 читается 二 (èr).','Проверь, что отправил голосовое Игорю.']
function draw(){
 const i=s.at
 let html=''
 if(i<2)html=`<h2>${i?'Второй':'Первый'} продавец</h2><p>Сначала спроси вслух, сколько стоит майка. Послушай ответ и выбери сумму.</p><div class="row">${sound(i?'p18':'p28',s.heard[i]?'Повторить':'Слушать')}${sound(i?'p18':'p28','Медленно',true)}</div>`+choices((i?[8,28,18]:[18,28,26]).map(n=>n+' ¥'))
 if(i===2)html='<h2>Проверь заказ</h2><p>Прочитай сообщение игрока. Выбери майку с нужным номером. Помни о бюджете!</p><p class="note" lang="zh">我要四十号球衣。</p>'+choices([[40,28],[7,18],[40,18]].map(([n,p])=>`<span class="shirt">${n}</span>${p} ¥`),'offer')
 if(i===3)html='<h2>Проверь сдачу</h2><p>Ты заплатил 20 юаней за майку стоимостью 18. Сколько тебе должны вернуть? Скажи число по-китайски.</p>'+choices(['8 ¥','2 ¥','12 ¥'])
 if(i===4)html=`<h2>Твой разговор с продавцом</h2><p>Теперь в другом магазине скидка на вторую майку. Узнай новую цену. Поздоровайся, скажи, что хочешь её, и спроси цену. Затем включи ответ и поблагодари продавца.</p><div class="row">${sound('p16','Ответ продавца')}</div><p>Запиши для Игоря одно голосовое со своими репликами. В конце назови услышанную сумму. Если нужно, попроси взрослого отправить запись.</p><details id="model"><summary>Нужна помощь со словами</summary><p lang="zh">我要这件球衣。多少钱？</p><p>Wǒ yào zhè jiàn qiúyī. Duōshao qián?</p><div class="row">${sound('want','Просьба')}${sound('price','Вопрос')}${sound('thanks','Спасибо')}</div><p>Закрой текст и попробуй ещё раз.</p></details><button data-ready ${!s.heard[i]||s.ok[i]?'disabled':''}>Я записал свои реплики</button>`
 if(i===5)html='<h2>Форма для команды готова</h2><p>Ты выбрал майку №40 и проверил сдачу. Устную часть Игорь проверит по голосовому сообщению.</p><p>На следующем занятии покажи этот экран учителю.</p>'+['Первая цена','Вторая цена','Номер и бюджет','Сдача','Голосовое'].map((l,j)=>`<p>${l} — ${j===4?'записано по твоей отметке':s.tries[j]?'со второй или следующей попытки':'с первой попытки'}${s.help[j]?', с помощью':''}</p>`).join('')
 if(i<4)html+='<details id="tip"><summary>Подсказка</summary><p>'+tips[i]+'</p></details>'
 $('#task').innerHTML=html
 for(let d of document.querySelectorAll('#task details'))d.ontoggle=()=>{if(d.open){s.help[i]=true;save()}}
 $('#msg').textContent=s.ok[i]?feedback[i]:''
 $('#where').textContent=i===5?'Готово':`Шаг ${i+1} из 5`
 $('progress').value=s.ok.filter(Boolean).length
 $('#forward').disabled=!s.ok[i];$('#forward').hidden=i===5;$('#back').disabled=i===0;save()
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return
 const i=s.at
 if(b.dataset.a){
 audio.pause();audio.src=b.dataset.a+'.mp3';audio.playbackRate=Number(b.dataset.speed||1)
 try{await audio.play();if(s.at===i&&b.closest('#task')&&([0,1].includes(i)||b.dataset.a==='audio/p16')){
 if(s.heard[i]||audio.playbackRate<1)s.help[i]=true
 s.heard[i]=true;save();document.querySelectorAll('[data-pick],[data-ready]').forEach(x=>x.disabled=!!s.ok[i]);if(i<2&&audio.playbackRate===1)b.textContent='Повторить'
 }}catch{if(audio.error)$('#msg').textContent='Запись не загрузилась. Нажми ещё раз.'}
 }else if(b.dataset.pick!==undefined){
 if(+b.dataset.pick===[1,2,2,1][i]){s.ok[i]=true;draw()}
 else{s.tries[i]=(s.tries[i]||0)+1;save();$('#msg').textContent=['Сколько десятков ты слышишь?','Попробуй услышать начало цены.',+b.dataset.pick===0?'Больше 20 юаней. Проверь другую полку.':'Проверь номер на спине.','Прибавь сдачу к цене. Получилось 20?'][i]+(s.tries[i]>=2?' Открой подсказку.':'')}
 }else if(b.hasAttribute('data-ready')){s.ok[i]=true;draw()}
 else if(b.id==='forward'||b.id==='back'){audio.pause();s.at+=b.id==='forward'?1:-1;draw();$('#task').scrollIntoView({block:'nearest'})}
 else if(b.id==='reset'&&confirm('Начать задание про майку №40 заново?')){audio.pause();s={at:0,ok:[],tries:[],help:[],heard:[]};draw()}
})
draw()
