(()=>{
'use strict'
const get=q=>document.querySelector(q),d=JSON.parse(get('#dashboard-data').textContent),s=d.student,assets='assets/desk/',base=''
const [name,headline,sub,cta,hw,firstWord,firstPy,firstRu,,,report,advice,cards]=['Аскар','Твой китайский · 2026','Открой итоги года, вспомни любимые слова и поздравь близких: 新年快乐！','Открыть итоги','wrapped-2026.html','球员','qiúyuán','игрок','19:00 Астана / 17:00 МСК',1,'Аскар победил в шахматной партии (сам называл 该我了 / 该你了), с первого раза на слух понял цену 18 юаней и без подсказки ответил 不客气. В «Кабинете директора» узнал на слух 7 и 8 часов, собрал все три трофея, открыл «Твой китайский · 2026» и выучил 新年快乐！','На каникулах спросите в 7 или 8 часов «现在几点？», чтобы Аскар ответил «七点» или «八点» (не теряя слово 点), а на Новый год обменяйтесь поздравлением «新年快乐！».',[['Кабинет директора','Урок 28 декабря','lessons/arena40/index.html'],['Твой китайский · 2026','Итоги года','wrapped-2026.html'],['Мои слова','Тренажёр','trainer.html']]]
const host=document.createElement('student-desk'),ui=host.attachShadow({mode:'open'}),$=q=>ui.querySelector(q)
host.className=s
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
const events=d.events.map(([x,t,status])=>[x,escape(t),status]).sort((a,b)=>a[0].localeCompare(b[0]))
const date=x=>new Date(x+'T12:00:00'),key=x=>[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-'),fmt=(x,opt={day:'numeric',month:'long'})=>x.toLocaleDateString('ru',opt)
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'}),now=date(today),winter=[0,1,11].includes(now.getMonth())
const completed=events.filter(e=>e[2]==='done'),last=completed.at(-1),startOf=x=>new Date(x+'T'+d.lesson_time+':00+03:00')
const next=events.find(e=>e[2]==='planned'&&+startOf(e[0])+d.duration*60000>Date.now())
const timeFor=x=>{
 const zone=s==='katya'?'America/Chicago':s==='lera'?'Europe/Moscow':'Asia/Almaty'
 const local=fmtTime(startOf(x),zone)
 return (s==='lera'?'':local+(s==='katya'?' Чикаго / ':' Астана / '))+d.lesson_time+' МСК'
}
function fmtTime(t,timeZone){return t.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit',timeZone})}
const clock=next?timeFor(next[0]):'',count=Number(get('.balance-caption').textContent.match(/(\d+) из 10/)[1])
const plural=n=>n===1?' урок':n>=2&&n<=4?' урока':' уроков'
const assigned=!!next&&next[0]===d.lesson_date?.slice(0,10)
const link=get('#new-student-lesson a')?.getAttribute('href')
if(link&&link!==cards[0][2])cards[0]=[get('#new-student-lesson h2')?.textContent||'Материалы','Урок',link]
const current=last[0]===({katya:'2026-12-06',lera:'2026-12-09',askarchinese:'2026-12-28'})[s]
const summary=current?report:last[1],tip=current?advice:'Откройте свежий отчёт с рекомендациями преподавателя.'
let sel=(next||last)[0],month=date(sel);month.setDate(1)
const icon=k=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+({left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 6q6 6 0 12',play:'M6 4l13 8-13 8z',go:'M4 12h16m-7-7 7 7-7 7',check:'M4 12l5 5L20 6'})[k]+'"/></svg>'
const sets={
askarchinese:[['打电话','dǎ diànhuà','звонить','transfer-world/audio/tile-0'],['饺子','jiǎozi','пельмени','transfer-world/audio/tile-11'],['茶','chá','чай','transfer-world/audio/tile-9'],['米饭','mǐfàn','рис','transfer-world/audio/tile-13'],['苹果','píngguǒ','яблоко','transfer-world/audio/tile-14']],
katya:[['回家','huí jiā','идти домой','diary-dec06/return'],['睡觉','shuìjiào','спать','diary-dec06/sleep'],['午睡','wǔshuì','дневной сон','diary-dec06/nap'],['不要','bú yào','не хочу','diary-dec06/refuse'],['做作业','zuò zuòyè','делать уроки','diary-dec06/homework']],
lera:[['女孩','nǚhái','девочка','school-mystery/word-girl'],['奶奶','nǎinai','бабушка','school-mystery/word-grandma'],['药','yào','лекарство','school-mystery/word-medicine'],['姓','xìng','фамилия','school-mystery/word-surname']]
}
const pool=[[firstWord,firstPy,firstRu],...sets[s]]
const [word,py,ru,clip]=pool[Math.abs(Math.round((Date.parse(today)-Date.parse('2026-12-12'))/86400000))%pool.length]
const label=e=>e[2]==='done'?'Проведено':e[2]==='postponed'?'Перенос':e[2]==='cancelled'?'Отмена или перенос':(+startOf(e[0])+d.duration*60000<Date.now())?'Статус уточняется':'По плану'
const audio=new Audio(assets+'listen.mp3')
function calendar(){
 let start=(month.getDay()+6)%7,days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(),out=''
 for(let i=1;i<=days;i++){
 let id=key(new Date(month.getFullYear(),month.getMonth(),i)),e=events.find(j=>j[0]===id)
 out+='<button data-id="'+id+'" class="'+(e?e[2]:'')+(id===today?' today':'')+'" aria-label="'+fmt(date(id))+(e?', '+label(e):'')+'" aria-pressed="'+(id===sel)+'" style="'+(i===1?'grid-column:'+(start+1):'')+'">'+i+'</button>'
 }
 const e=events.find(j=>j[0]===sel)
 $('.cal').innerHTML='<div class="row"><h2>'+fmt(month,{month:'long'})+' '+month.getFullYear()+'</h2><button aria-label="Предыдущий месяц" id="prev">'+icon('left')+'</button><button aria-label="Следующий месяц" id="next">'+icon('right')+'</button></div><div class="grid">'+'Пн Вт Ср Чт Пт Сб Вс'.split(' ').map(x=>'<small>'+x+'</small>').join('')+out+'</div><div class="detail"><strong>'+fmt(date(sel))+' / '+(e===next&&next?'Ближайший урок':e?label(e):'Нет занятия')+'</strong><span>'+(e===next&&next?clock:e?e[1].replace(' · ',' — '):'Свободный день')+'</span></div>'
 for(let n of [-1,1])$(n===1?'#next':'#prev').onclick=()=>{month.setMonth(month.getMonth()+n);sel=events.find(e=>e[0].startsWith(key(month).slice(0,7)))?.[0]||key(month);calendar();$(n===1?'#next':'#prev').focus({preventScroll:true})}
 ui.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{sel=b.dataset.id;calendar();$('[data-id="'+sel+'"]').focus({preventScroll:true})})
 const box=$('#agenda')
 if(box)box.innerHTML='<h2>'+fmt(date(sel),{weekday:'long',day:'numeric',month:'long'})+'</h2><h3>'+(e?e[1].replace(' · ',' — '):'День без урока')+'</h3><p>'+(e?label(e):'Можно повторить слова в своём темпе.')+'</p>'+(e&&e[2]==='planned'&&+startOf(sel)+d.duration*60000>Date.now()?'<p>'+timeFor(sel)+'<br>'+d.duration+' минут</p>':'')+'<a class="cta" href="'+(e&&e===next&&assigned?base+cards[0][2]:base+'#schedule')+'">'+(e&&e===next&&assigned?'Открыть урок':'Расписание в кабинете')+icon('go')+'</a>'
 if(box&&!(e&&e===next&&assigned)){
 const a=box.querySelector('a')
 const published=e&&(e[2]==='done'||e[2]==='planned')&&lessonFor(sel)
 a.href=published||'#trainers'
 a.textContent=published?(e[2]==='done'?'Вспомнить урок':'Открыть урок'):'Выбрать материал'
 }
 if(box&&e?.[2]==='planned'&&startOf(sel)>Date.now()){
 const start=new Date(sel+'T'+d.lesson_time+':00+03:00'),stamp=x=>x.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//IGA//Mandarin//RU','BEGIN:VEVENT','UID:'+s+sel+'@igachinese.github.io','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DTEND:'+stamp(new Date(+start+d.duration*60000)),'SUMMARY:Китайский — '+name,'URL:'+new URL('.',location.href).href,'END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const a=document.createElement('a');a.id='save';a.download=s+'-'+sel+'.ics';a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(content);a.textContent='Добавить в мой календарь';box.append(a)
 }
}
if(clip)audio.src='lessons/media/'+clip+'.mp3'

function stats(){
 const data=safeJSON(read((s==='askarchinese'?'askar':s)+'.practice.v2'))
 const rounds=(Array.isArray(data.rounds)?data.rounds:[]).filter(r=>r&&Number.isFinite(r.time)&&Number.isInteger(r.total)&&['life-context','choice','reverse','listen','sentence','gap','traps','tones','sprint','penalty','balloons'].includes(r.kind)&&r.total>0&&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<=r.total)
 const words=Object.entries(data.words||{}).filter(([,v])=>v&&(v.correct>0||v.wrong>0))
 return {rounds,strong:words.filter(([,v])=>v.streak>=2).map(([k])=>k),weak:words.filter(([,v])=>v.weak&&v.wrong>0).map(([k])=>k)}
}
function safeJSON(x){try{return JSON.parse(x)||{}}catch{return {}}}
function chart({rounds,weak,strong}){
 const row=list=>list.length?list.slice(0,10).map(k=>'<span lang="zh">'+escape(k)+'</span>').join(' ')+(list.length>10?' …':''):'Пока нет слов'
 return '<section class="block reveal"><h2>Последние ответы</h2><p>Ответы в тренажёре на этом устройстве. Показаны последние пять раундов с проверкой, без самооценок.</p>'+
 (rounds.length?rounds.slice(-5).map(r=>'<div class="score"><span>'+fmt(new Date(r.time))+' / '+escape(r.mode)+' / '+escape(r.topic)+'</span><meter min="0" max="'+Number(r.total)+'" value="'+r.correct+'"></meter><b>'+r.correct+' из '+Number(r.total)+'</b></div>').join(''):'<p>Здесь появятся результаты после первого раунда с проверкой.</p>')+
 '<div class="words"><div><b>Два верных ответа подряд или больше</b><p>'+row(strong)+'</p></div><div><b>Стоит повторить</b><p>'+row(weak)+'</p></div></div><a class="more" href="trainer.html">Открыть тренажёр '+icon('right')+'</a></section>'
}
function passport(done,st){
 const marks=[['学','Первый шаг',completed.length>0,'Проведён первый урок в календаре'],['五','Пять встреч',completed.length>=5,'Пять проведённых занятий в календаре'],['家','Домашка',done,'Текущее задание отмечено в кабинете'],['练','Практика',st.rounds.length>0,'Есть раунд с проверкой на устройстве'],['字','Знаток слов',st.strong.length>=5,'Пять слов с двумя верными ответами подряд']]
 return '<section class="block reveal"><h2>Паспорт достижений</h2><p>Цветные печати уже твои. Нажми на печать и узнай условие.</p><div class="stamps">'+marks.map(([c,t,ok,why])=>'<button class="'+(ok?'earned':'locked')+'" data-why="'+(ok?'Получено. ':'Как получить? ')+why+'." aria-label="'+t+(ok?', получено':', пока закрыто')+'"><b lang="zh">'+c+'</b>'+t+'</button>').join('')+'</div><div class="explain" aria-live="polite"></div></section>'
}
function mapView(){

 const routes=Array.from({length:10},(_,i)=>i),y=[66,39,55,33,56,72,48,66,36,51]
 return '<section id="trip" class="reveal"><div class="row tools"><h2>Путешествие по Китаю</h2><a href="#dates">Календарь '+icon('right')+'</a></div><div class="land"><div class="pan"><img width="2172" height="724" src="'+assets+'china.webp" alt="Панорама Китая" loading="lazy"><svg viewBox="0 0 1000 100" preserveAspectRatio="none"><polyline points="'+routes.map(i=>(50+i*100)+','+y[i]).join(' ')+'"/></svg>'+routes.map(i=>'<button data-stop="'+i+'" style="left:'+(5+10*i)+'%;top:'+y[i]+'%">'+(i+1)+'</button>').join('')+'</div></div><div class="stage"><div><strong id="place"></strong><p id="topic" aria-live="polite"></p></div><div id="trips"></div></div><small>Игровой маршрут по записям календаря. Один проведённый урок открывает одну остановку. Проведи по карте в сторону, чтобы увидеть весь путь.</small></section>'
}
function bindMap(){
 let current=Math.floor((completed.length-1)/10)
 const buttons=[...ui.querySelectorAll('[data-stop]')],stops=['Пекин','Великая стена','Сиань','Чэнду','Ханчжоу','Гуйлинь','Сучжоу','Шанхай','Нанкин','Сямынь']
 function choose(i){
 const e=completed[current*10+i]
 $('#place').textContent=stops[i]+' / '+(e?fmt(date(e[0])):'Ещё закрыто')
 $('#topic').innerHTML=e?e[1].replace(' · ',' — ')+(lessonFor(e[0])?'<a class="more" href="'+lessonFor(e[0])+'">Вспомнить урок '+icon('right')+'</a>':''):'Откроется после занятия №'+(current*10+i+1)+' в календаре.'
 buttons.forEach((b,j)=>{b.classList.toggle('earned',!!completed[current*10+j]);b.setAttribute('aria-pressed',j===i);b.setAttribute('aria-label',stops[j]+(completed[current*10+j]?' открыто':' закрыто'));b.onclick=()=>choose(j)})
 $('.land').scrollLeft=buttons[i].offsetLeft-$('.land').clientWidth/2
 }
 for(let i=0;i<Math.ceil(completed.length/10);i++){
 const b=document.createElement('button');b.textContent='Путь '+(i+1);b.onclick=()=>{current=i;choose(Math.min(9,completed.length-i*10-1))};if(completed.length>10)$('#trips').append(b)
 }
 choose((completed.length-1)%10)
 ui.querySelectorAll('[data-why]').forEach(b=>b.onclick=()=>{$('.explain').textContent=b.dataset.why})
}

function companion(){
 const panda=s==='askarchinese',bird=s==='lera'
 const face=bird?'<path fill="white" d="M25 67Q12 12 50 14Q76 14 74 40L93 49L72 51Q68 77 25 67"/><path fill="#cf4837" d="M32 20Q43 1 61 19Z"/><path fill="#efaa41" d="M72 39L98 48L72 51Z"/><circle class="blink" cx="56" cy="33" r="4"/>':
 '<circle cx="23" cy="24" r="13"/><circle cx="77" cy="24" r="13"/><ellipse cx="50" cy="46" rx="40" ry="34" fill="'+(panda?'white':'#d99d63')+'"/>'+(panda?'<g fill="#343238"><ellipse cx="31" cy="42" rx="11" ry="14"/><ellipse cx="69" cy="42" rx="11" ry="14"/></g>':'<circle cx="50" cy="13" r="12" fill="#fd8e21"/><path d="M50 4Q51 -4 67 2Q63 10 50 4" fill="green"/>')+'<g class="blink" fill="'+(panda?'white':'#332420')+'"><circle cx="31" cy="42" r="4"/><circle cx="69" cy="42" r="4"/></g><ellipse cx="50" cy="53" rx="6" ry="4"/><path stroke="currentColor" stroke-width="3" d="M41 60Q50 68 59 60" fill="none"/>'
 return '<svg viewBox="0 0 100 90" width="56" height="52" fill="currentColor">'+face+'<path stroke="#b53f34" stroke-width="12" stroke-linecap="round" fill="none" d="M26 71Q50 83 72 71"/></svg>'
}
function heroView(done){
 const url=get('#homework a[href]')?.getAttribute('href'),fresh=url===hw
 const soon=next&&Date.now()>=startOf(next[0])-15*60000
 const zoom=get('.lesson-card a[href^="https://"][href*="zoom"]')?.getAttribute('href')
 let [tag,h,p,u,b]=fresh?[s==='lera'?'Тетрадь / 10–12 мин':s==='katya'?'Домашка / 8–10 мин':'Домашняя игра / 10–15 мин',headline,sub,url,cta]:['Домашняя работа','Пора заниматься','Посмотри, что нужно сделать к уроку.','#homework','К заданиям']
 if(d.revision==='2026-12-13-club-finale')[tag,h,p,u,b]=['Задание директора','Твой VIP-зал','Нарисуй зал клуба или составь список того, что в нём будет.','#homework','Посмотреть задание']
 if(done)[tag,h,p,u,b]=['Задание отмечено','Отличная работа!','Хочешь ещё раз пройти сложные слова?','trainer.html','Повторить слова']
 if(assigned&&next[0]===today&&!soon)[tag,h,p,u,b]=['Сегодня / '+d.duration+' минут',cards[0][0],clock,cards[0][2],'Открыть урок']
 if(soon)[tag,h,p,u,b]=['Встреча с Игорем','Пора на урок',clock,zoom||'#zoom-instructions',zoom?'Войти в Zoom':'Как подключиться']
 const art='<img class="art" fetchpriority="high" width="1020" height="508" src="'+(winter?assets+'winter.webp':'assets/dashboard-hero.webp')+'" alt="">'
 return '<section class="hero">'+art+'<div class="copy"><span class="tag">'+tag+'</span><h2>'+escape(h)+'</h2><p>'+escape(p)+'</p><a class="cta" href="'+escape(u||'#homework')+'">'+icon('play')+b+'</a></div><button id="say" aria-label="Послушать '+word+'">'+icon('sound')+'<b lang="zh">'+word+'</b><span>'+py+'</span></button></section>'
}
const lessons={
 askarchinese:{'11-01':'professii-askar.html','11-15':'askar-fc.html','11-22':'lessons/2026-11-22-press-room.html','11-29':'lessons/riddle-fair.html','12-07':'lessons/2026-12-06-team-snack.html','12-13':'lessons/2026-12-13-transfer-club.html','12-21':'lessons/kit/index.html','12-28':'lessons/arena40/index.html'},
 katya:{'10-18':'time-trainer.html','10-25':'time-trainer.html','11-22':'lessons/2026-11-22-daily-routine.html','12-06':'lessons/two-days.html'},
 lera:{'11-18':'hsk2-backpack.html','11-20':'hsk2-tickets.html','11-25':'lessons/2026-11-25-platform-change.html','11-27':'lessons/rail-time.html','12-02':'lessons/2026-12-02-school-mystery.html','12-04':'lessons/2026-12-02-school-mystery.html#pharmacy','12-09':'lessons/winter/2026-12-04-rain.html'}
}[s]
const lessonFor=x=>x?.startsWith('2026-')&&lessons[x.slice(5)]
const catalog=new Map()
function add(url,title,type){
 if(!url||url.startsWith('#')||catalog.has(url)||url==='console.html')return
 catalog.set(url,{title:title.trim(),type})
}
add(cards[0][2],cards[0][0],'Уроки')
add('lessons/kit/index.html','До первого свистка','Уроки')
add(get('#homework a')?.getAttribute('href'),get('#homework label')?.textContent||'Задание','Домашки')
add('trainer.html','Слова, аудирование и прописи','Тренажёры')
add('life-stories.html','Китайский в жизни','Тренажёры')
const more={
 askarchinese:[['lessons/kit/number40.html','Кубок №40 · семейная игра','Домашки'],['lessons/homework-worksheet-nov29.html','Печатный лист. Ярмарка загадок','Домашки']],
 katya:[],
 lera:[['lessons/homework-pharmacy.html','В аптеке','Домашки'],['hsk2-tickets-homework.html','Билеты и напитки','Домашки'],['homework-hsk2.html','Восемь слов и четыре истории','Домашки'],['lessons/hsk2-diagnostic.html','Пробный HSK 2','Тренажёры'],['lessons/media/school-mystery/worksheet-2026-12-02.pdf','Следы в школе. Рабочий лист','Домашки']]
}[s]
more.forEach(r=>add(...r))
document.querySelectorAll('#trainers a[href],#new-student-lesson a[href],.hero a[href]').forEach(a=>{
 const url=a.getAttribute('href')
 const title=(a.querySelector('h3,h4,strong,.materials-list span')||a).textContent.replace(/→/g,'').trim().split(' · ')[0]
 add(url,title,/homework/.test(url)?'Домашки':lessonFor('2026-11-22')===url||/^lessons\/2026|^lessons\/riddle|^hsk2-(backpack|tickets)/.test(url)?'Уроки':'Тренажёры')
})
const covers={
 'life-stories.html':'assets/life-stories/scenes.webp',
 'trainer.html':'assets/practice-hero.webp',
 'lessons/chess-talk.html':'assets/topics/chess.webp',
 'lessons/2026-12-13-transfer-club.html':'assets/desk/1.webp',
 'lessons/homework-dec13-detective.html':'lessons/media/transfer-world/phone.webp',
 'lessons/homework-worksheet-nov29.html':'lessons/media/riddle-fair/apple.webp',
 'lessons/homework-riddle-lockers.html':'lessons/media/team-studio/locks.webp',
 'lessons/2026-12-06-team-snack.html':'lessons/media/dec06/cover.webp',
 'lessons/2026-11-22-press-room.html':'lessons/media/press-room/scene.webp',
 'lessons/riddle-fair.html':'lessons/media/riddle-fair/hero.webp',
 'games.html':'assets/topics/lego.webp','professii-askar.html':'assets/askar-fc/professions.webp',
 'voprosy-askar.html':'assets/topics/me.webp','homework-penalties.html':'assets/topics/football.webp',
 'askar-fc.html':'assets/desk/2.webp','askar-fc.html#stars':'lessons/media/press-room/studio/trophy.webp',
 'lessons/two-days.html':'assets/desk/1.webp','lessons/homework-dec06-diaries.html':'lessons/media/daily-routine/studio/study.webp',
 'lessons/2026-11-22-daily-routine.html':'lessons/media/daily-routine/studio/hero.webp',
 'time-trainer.html':'assets/topics/time.webp','capybara-jobs.html':'assets/topics/professions.webp',
 'homework-time.html':'assets/topics/dates.webp','homework-daily-routine.html':'assets/desk/2.webp',
 'lessons/winter/2026-12-04-rain.html':'assets/desk/1.webp','lessons/homework-pharmacy.html':'assets/desk/2.webp',
 'lessons/2026-12-11-notebook-fix.html':'lessons/media/school-mystery/lin-xiaoyu.webp',
 'lessons/2026-12-02-school-mystery.html':'lessons/media/school-mystery/closing.webp',
 'lessons/rail-time.html':'lessons/media/rail-time/hero.webp','hsk2-tickets.html':'assets/tickets/onboard.webp',
 'hsk2-tickets-homework.html':'assets/topics/transport.webp','hsk2-backpack.html':'assets/backpack/station-counter.webp',
 'lessons/2026-11-25-platform-change.html':'lessons/media/platform-change/scene.webp',
 'hsk2-platform-homework.html':'lessons/media/platform-change/studio/check.webp',
 'lessons/hsk2-diagnostic.html':'assets/topics/self.webp','hsk2-december.html':'assets/topics/dates.webp',
 'hsk2_3.html':'assets/topics/routine.webp','govorilka.html':'assets/topics/greetings.webp','govorilka-2.html':'assets/topics/phones.webp',
 'homework-nov18-words.html':'lessons/media/rail-time/everyday.webp','homework-hsk2.html':'assets/topics/time.webp'
}
for(const [url,item] of catalog){
 if(url.startsWith('https://'))item.type='Справочники'
 if(url==='lessons/rail-time.html'||url==='professii-askar.html')item.type='Уроки'
 if(url==='lessons/two-days.html')item.title='Два дня — два расписания и транспорт'
 if(url==='lessons/2026-12-11-notebook-fix.html')item.title='Следы в школе. Разбор ошибок'
 if(url==='askar-fc.html#stars')item.title='Кубок звёзд'
}
const filters=['Все','Уроки','Домашки','Тренажёры',...([...catalog.values()].some(x=>x.type==='Справочники')?['Справочники']:[])]
function library(){
 return '<div class="filter"><input type="search" id="find" name="materials" autocomplete="off" aria-label="Поиск материалов" placeholder="Например, слова…"><div>'+filters.map((v,i)=>'<button data-type="'+i+'" aria-pressed="'+(!i)+'">'+v+'</button>').join('')+'</div></div><div class="shelf">'+[...catalog].map(([url,item])=>'<a class="resource" data-group="'+filters.indexOf(item.type)+'" href="'+escape(url)+'" '+(url.startsWith('https://')?'target="_blank" rel="noopener noreferrer"':'')+'><img width="80" height="80" loading="lazy" alt="" src="'+(covers[url]||'assets/dashboard-hero.webp')+'"><div><small>'+item.type+'</small><strong>'+escape(item.title)+'</strong></div>'+icon('right')+'</a>').join('')+'</div><p id="none" hidden>Ничего не найдено. Попробуй другое слово или выбери «Все».</p><slot name="extra"></slot>'
}
function wireLibrary(){
 let group=0
 const filter=()=>{
 const query=$('#find').value.trim().toLowerCase().replaceAll('ё','е')
 let n=0
 ui.querySelectorAll('[data-group]').forEach(a=>{a.hidden=!!(group&&+a.dataset.group!==group)||!a.textContent.toLowerCase().replaceAll('ё','е').includes(query);if(!a.hidden)n++})
 $('#none').hidden=!!n
 }
 $('#find').oninput=filter
 ui.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{group=+b.dataset.type;ui.querySelectorAll('[data-type]').forEach(t=>t.setAttribute('aria-pressed',t===b));filter()})
}
function brief(st,done){
 const recent=st.rounds.filter(r=>r.time>=Date.now()-7*86400000&&r.time<=Date.now())
 const total=recent.reduce((n,r)=>n+Number(r.total),0),correct=recent.reduce((n,r)=>n+r.correct,0)
 const cells=[['Уроков за 30 дней',completed.filter(e=>date(e[0])>now-30*86400000&&e[0]<=today).length],['Домашняя работа',done?'Отмечена':'Без отметки'],['Верно за 7 дней',total?correct+' из '+total:'Нет данных']]

 return '<section class="brief"><h2>Семейный обзор</h2><div class="numbers">'+cells.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div><p>Занятия взяты из журнала. Отметка и ответы в тренажёре видны только в этом браузере.</p></section>'
}
function familyGame(){
 return '<article class="familyGame"><div><small>Вместе с родителями</small><h2>Кто узнает слово?</h2><p>Послушайте вместе. Пусть ребёнок переведёт слово и придумает с ним фразу. Поменяйтесь ролями.</p><button id="sample" class="cta">'+icon('sound')+' Слушать</button><button id="reveal">Ответ</button></div><div class="flip"><b lang="zh" id="char">?</b><span id="meaning" aria-live="polite"></span><button id="again">Другое слово</button></div></article>'
}
function wireGame(){
 let idx=pool.findIndex(x=>x[0]===word)
 const play=()=>{audio.src=pool[idx][3]?'lessons/media/'+pool[idx][3]+'.mp3':assets+'listen.mp3';audio.play().catch(()=>$('#meaning').textContent='Нажмите «Слушать» ещё раз.')}
 $('#sample').onclick=play
 $('#reveal').onclick=()=>{$('#char').textContent=pool[idx][0];$('#meaning').textContent=pool[idx][1]+' — '+pool[idx][2];$('.flip').classList.add('answer')}
 $('#again').onclick=()=>{idx=(idx+1)%pool.length;$('.flip').classList.remove('answer');$('#char').textContent='?';$('#meaning').textContent='';play()}

}
const termReport='<a class="termReport" href="lessons/arena40/report28.html"><img src="lessons/arena40/media/gold-ball.webp" alt=""><span><strong>Урок 2. Кабинет директора и итоги 2026</strong>28 декабря, абонемент №4<span>Читать отчёт</span></span></a><a class="termReport" href="lessons/kit/report21.html"><img src="lessons/kit/2.webp" alt=""><span><strong>Урок 1. Магазин и шахматы</strong>21 декабря, абонемент №4<span>Читать отчёт</span></span></a><a class="termReport" href="report-3.html"><img src="assets/dashboard-hero.webp" alt=""><span><strong>Итоги абонемента №3</strong>Чему научился Аскар за 10 занятий<span>Читать отчёт</span></span></a>'
const pageNames={'#voice':7,'#dates':1,'#schedule':1,'#zoom-instructions':1,'#family':2,'#parents':3,'#journal':3,'#subscription-history':3,'#homework':4,'#trainers':5,'#archive':5,'#progress':6,'#learning-results':6,'#kungfu':5}
const tabs=['Главная','Календарь','Родителям','Отчёты и журнал','Домашняя работа','Все материалы','Мой прогресс','Мой голос']
const navigation='<div class="quick"><a href="#homework">Домашка</a><a href="#trainers">Материалы</a><a href="#progress">Мой прогресс</a><a href="#journal">Журнал</a></div>'
function screen(page,done,st){
 const heading='<div class="row greeting"><h1>'+tabs[page]+'</h1><a class="more" href="#home">На главную</a></div>'
 if(page===3)return heading+termReport+'<a class="more" href="#family">Семейный обзор</a><slot name="reports"></slot><slot name="history"></slot>'
 if(page===4)return heading+'<div class="work"><slot name="tasks"></slot><aside><img width="560" height="380" src="'+assets+'1.webp" alt=""><h2>После задания</h2><p>Проверь отметку на этой странице. Если всё готово, можно повторить слова.</p><a class="more" href="life-stories.html">Китайский в жизни '+icon('right')+'</a></aside></div>'
 if(page===5)return heading+library()
 if(page===7)return heading+studio()
 if(page===6)return heading+pathway()+tree()+passport(done,st)+chart(st)+mapView()+'<slot name="record"></slot>'
}
function meetings(){
 const meeting=get('.lesson-card a[href*="zoom.us/"]')
 return '<section class="block"><h2>Каждый понедельник</h2><p>17:00 МСК / 19:00 Астана</p><h2>Как подключиться</h2>'+(meeting?'<a class="cta" rel="noopener noreferrer" target="_blank" href="'+escape(meeting.href)+'">Войти в Zoom</a><p>Если приложение не открылось, попробуйте открыть ссылку в браузере.</p>':'<p>Ссылка на встречу у преподавателя в переписке.</p>')+'<a href="#journal" class="more">Журнал занятий '+icon('right')+'</a></section>'
}

const conditions=matchMedia('(prefers-reduced-motion: reduce)')
let animated=read('desk:motion')!=='off'&&!conditions.matches,observer
function motion(){
 host.classList.toggle('quiet',!animated)
 $('#motion').textContent=animated?'Отключить эффекты':'Включить эффекты'
 $('#motion').onclick=()=>{animated=!animated;try{localStorage.setItem('desk:motion',animated?'on':'off')}catch{}motion()}
}
function weather(){
 const layer=$('.weather')
 if(!layer)return
 const season=winter?'snow':now.getMonth()<5?'petals':now.getMonth()<8?'sun':'leaves'
 layer.className='weather '+season
 layer.innerHTML=Array.from({length:42},(_,i)=>'<i style="left:'+((i*37)%101)+'%;animation-delay:-'+i*1.72+'s;animation-duration:'+(8+i%9)+'s;--size:'+(3+i%5)+'px"></i>').join('')
}
const journalKey=s+'-studio-v1'
const todayMonth=today.slice(0,7)
const localMonth=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'}).slice(0,7)
const nice=t=>new Date(t).toLocaleString('ru',{dateStyle:'medium',timeStyle:'short'})
const prompts={askarchinese:['球队','Назови любимого игрока и закажи для него напиток.','Панда радуется вместе с тобой!'],katya:['一天','Скажи, когда ты встаёшь и что делаешь потом.','Минмин даёт пять!'],lera:['学校','Расскажи, кого ждали у школы и где нашли рюкзак.','Журавль радуется вместе с тобой!']}[s]
let cleanup=()=>{},recording=false,selectedMonth=todayMonth
const spokenStore=()=>new Promise((resolve,reject)=>{
 const req=indexedDB.open(journalKey,1)
 req.onupgradeneeded=()=>req.result.createObjectStore('voice',{keyPath:'time'})
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})
async function voiceData(action='getAll',value){
 const db=await spokenStore()
 try{return await new Promise((ok,fail)=>{
 const tx=db.transaction('voice',action==='getAll'?'readonly':'readwrite'),table=tx.objectStore('voice')
 const req=value===undefined?table[action]():table[action](value)
 tx.oncomplete=()=>ok(req.result)
 tx.onabort=()=>fail(tx.error)
 })}finally{db.close()}
}
const skillRows=[
 ['Слушаю','listen tones','Различай слова и тоны на слух.','trainer.html#topics'],
 ['Читаю','choice reverse traps sprint penalty balloons','Узнавай слова и выбирай перевод.','trainer.html#topics'],
 ['Строю фразы','sentence gap life-context','Собирай предложения и отвечай в диалогах.','life-stories.html'],
 ['Пишу','','Обведи иероглиф по порядку черт.','trainer.html#writing'],
 ['Говорю','','Сравни две записи одной темы.','#voice']
]
function evidence(st,clips,m){
 const data=safeJSON(read((s==='askarchinese'?'askar':s)+'.practice.v2'))
 const include=t=>Number.isFinite(t)&&t>0&&t<=Date.now()&&(!m||localMonth(t)===m)
 const r=st.rounds.filter(x=>include(x.time))
 const n=m?(Array.isArray(data.penLog)?data.penLog.filter(include).length:0):Object.values(data.writing||{}).reduce((a,b)=>a+(Number.isInteger(b)&&b>0?b:0),0)
 return skillRows.map(([,types],i)=>{
 const samples=r.filter(x=>types.split(' ').includes(x.kind))
 return i>2?[i===3?n:clips.filter(x=>include(x.time)).length]:[samples.reduce((a,x)=>a+x.correct,0),samples.reduce((a,x)=>a+x.total,0)]
 })
}
function measure(row,i){
 if(row.length===1)return row[0]?((i===3?'Прописей выполнено — ':'Записей — ')+row[0]):'Нет данных'
 return row[1]?row[0]+' из '+row[1]+' верно':'Нет данных'
}
function tree(){
 return '<section class="study"><h2>Практика по навыкам</h2><p>Открой навык, чтобы выбрать упражнение.</p><div id="branches"></div></section>'
}
async function branches(st){
 const el=$('#branches')
 let clips
 try{clips=await voiceData()}catch{}
 if(!el?.isConnected)return
 el.innerHTML=evidence(st,clips||[]).map((r,i)=>{
 const [title,,desc,url]=skillRows[i]
 return '<details class="'+(r.at(-1)?'grown':'')+'"><summary><span>'+title+'</span><small>'+(i===4&&!clips?'Хранилище недоступно':measure(r,i))+'</small></summary><p>'+desc+'</p><a class="more" href="'+url+'">Начать практику</a></details>'
 }).join('')+'<p>По сохранённым раундам этого браузера. Прописи и записи показывают объём практики, без оценки качества.</p>'
}
function studio(){
 return '<section class="study voice"><h2>Запись до одной минуты</h2><p>'+(getScene().steps.every(v=>v.ok)?theme[4]:prompts[1])+'</p><p>Запись остаётся в этом браузере. Скачай важные записи до очистки данных.</p><label>Тема записи<input id="caption" name="caption" autocomplete="off" maxlength="70" value="'+({askarchinese:'Моя команда',katya:'Мой день',lera:'У школы'})[s]+'"></label><button class="cta" id="rec">Записать голос</button><span id="seconds"></span><p role="status" id="status"></p><div id="compareVoice"></div><div id="tracks"></div></section>'
}
function wireVoice(){
 const button=$('#rec'),status=$('#status'),tracks=$('#tracks'),caption=$('#caption')
 let stream,rec,timer,tick,closed=false,urls=[]
 const free=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
 const release=()=>{stream?.getTracks().forEach(t=>t.stop());clearTimeout(timer);clearInterval(tick)}
 async function list(){
 const items=await voiceData()
 if(closed)return
 free()
 compareVoice(items,urls)
 tracks.innerHTML=items.length?'<h2>Все записи</h2>':'<p>Первая запись появится здесь.</p>'
 for(const item of items.reverse()){
 const url=URL.createObjectURL(item.blob);urls.push(url)
 const box=document.createElement('div')
 box.innerHTML='<strong>'+escape(item.title)+'</strong> <small>'+nice(item.time)+'</small><audio preload="none" controls aria-label="'+escape(item.title)+'" src="'+url+'"></audio><a download="mandarin-'+item.time+'.'+(item.blob.type.includes('mp4')?'m4a':'webm')+'" href="'+url+'">Скачать</a> <button>Удалить</button>'
 box.querySelector('button').onclick=async()=>{if(confirm('Удалить эту запись из браузера?')){try{await voiceData('delete',item.time);await list()}catch{status.textContent='Не удалось удалить запись.'}}}
 tracks.append(box)
 }
 }
 list().catch(()=>{button.disabled=true;status.textContent='Хранилище недоступно. Разреши сайту хранить данные.'})
 button.onclick=async()=>{
 if(rec?.state==='recording'){button.disabled=true;rec.stop();return}
 button.disabled=true;status.textContent='Разреши доступ к микрофону…'
 try{
 if(!window.MediaRecorder||!navigator.mediaDevices)throw Error()
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(closed){release();return}
 const chunks=[],time=Date.now(),title=caption.value.trim()||'Устная практика'
 rec=new MediaRecorder(stream)
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 rec.onstop=async()=>{
 release();recording=false
 const blob=new Blob(chunks,{type:chunks[0]?.type||rec.mimeType})
 try{
 if(!blob.size)throw Error()
 await voiceData('put',{time,title,blob})
 if(!closed){status.textContent='Запись сохранена.';await list();celebrate('Голос сохранён',true)}
 }catch{status.textContent='Не удалось сохранить запись. Проверь свободное место.'}
 button.textContent='Записать ещё';button.disabled=false
 }
 rec.start();recording=true;button.disabled=false;button.textContent='Остановить и сохранить';status.textContent='Идёт запись.'
 tick=setInterval(()=>{if(!closed)$('#seconds').textContent=' '+Math.floor((Date.now()-time)/1000)+' с'},500)
 timer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},60000)
 }catch{release();button.disabled=false;status.textContent='Микрофон недоступен. Проверь разрешения и открой страницу в современном браузере.'}
 }
 cleanup=()=>{closed=true;if(rec?.state==='recording')rec.stop();release();free()}
}
window.addEventListener('beforeunload',e=>{if(recording){e.preventDefault();e.returnValue=''}})
window.addEventListener('pagehide',()=>cleanup())
function reportView(){
 return '<section class="study" id="month"><h2>Отчёт за месяц</h2><label>Месяц <input type="month" autocomplete="off" name="month" id="period" max="'+todayMonth+'" value="'+selectedMonth+'"></label><div id="results" aria-live="polite"></div><button class="more" id="paper">Печать / Сохранить в PDF</button><details class="exchange"><summary>Передать результаты на другое устройство</summary><p>На устройстве ученика задай пароль от 12 символов и сохрани файл в общей папке. На другом устройстве открой этот кабинет и выбери файл с тем же паролем. Пароль передай отдельно. В файле только итоги за выбранный месяц без голоса и текстов.</p><label>Пароль для файла<input id="password" name="report-pass" type="password" autocomplete="new-password" minlength="12"></label><button id="sendFile">Сохранить файл</button><label>Открыть файл с другого устройства<input id="receive" type="file" name="report" accept=".mandarin"></label><div hidden id="folder"><h3>Общая папка</h3><p>На компьютере ученика выбери папку, которая синхронизируется с семьёй. Оставь этот отчёт открытым и занимайся в соседней вкладке. На компьютере родителя открой созданный файл для наблюдения. При выходе из раздела обмен остановится.</p><button id="publish">Создать файл в папке</button><button id="follow">Следить за файлом</button><button hidden id="disconnect">Остановить обмен</button><small id="filename"></small></div><p role="status" id="syncMsg"></p></details></section>'
}
function monthPanel(st){
 let snapshot,version=0
 const box=$('#results'),input=$('#period'),msg=$('#syncMsg'),send=$('#sendFile')
 const show=(o,remote=false)=>{
 const lessons=completed.filter(e=>e[0].startsWith(o.m))
 box.innerHTML='<h3>'+escape(name)+' / '+fmt(date(o.m+'-01'),{month:'long',year:'numeric'})+'</h3><p>'+(remote?'Из файла от '+nice(o.time):'На этом устройстве')+'</p><p>Проведено уроков по журналу — '+lessons.length+'</p>'+lessons.map(e=>'<div>'+fmt(date(e[0]))+' — '+e[1]+'</div>').join('')+o.rows.map((r,i)=>'<div class="line"><b>'+skillRows[i][0]+'</b><span>'+(r===null?'Недоступно':measure(r,i))+'</span></div>').join('')+'<small>Только сохранённые раунды с проверкой, включая ответы с подсказками. История тренажёра ограничена 100 раундами. Прописи без даты исключены. Записи учитываются по количеству, пока они сохранены.</small>'+(remote?'<button id="local">Вернуться к своим данным</button>':'')
 if(current&&last[0].startsWith(o.m))box.insertAdjacentHTML('beforeend','<div><h3>От Игоря · '+fmt(date(last[0]))+'</h3><p>'+summary+'</p><strong>Попробуйте дома</strong><p>'+tip+'</p><strong>Следующая цель</strong><p>'+course[2]+'</p></div>')
 if(remote)$('#local').onclick=refresh
 }
 async function refresh(){
 const n=++version,m=input.value
 send.disabled=true;msg.textContent='';snapshot=null
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)||m>todayMonth){box.textContent='Выбери текущий или прошедший месяц.';return}
 selectedMonth=m
 let clips
 try{clips=await voiceData()}catch{}
 if(n!==version||!box.isConnected)return
 const rows=evidence(st,clips||[],m);if(!clips)rows[4]=null
 snapshot={s,m,rows,time:Date.now()};show(snapshot);send.disabled=false
 }
 input.onchange=refresh;refresh()
 $('#paper').onclick=()=>{if(box.querySelector('h3')){host.classList.add('monthOnly');window.print()}else msg.textContent='Сначала выберите месяц с доступным отчётом.'}
 const bytes=new TextEncoder()
 async function secret(salt){
 const pass=$('#password').value
 if(pass.length<12){$('#password').focus();throw Error('short')}
 const raw=await crypto.subtle.importKey('raw',bytes.encode(pass),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 const fail=e=>msg.textContent=e.message==='short'?'Введи не менее 12 символов.':'Проверь пароль, файл и кабинет ученика.'
 send.onclick=async()=>{
 const data=snapshot
 if(!data)return
 send.disabled=true
 try{
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const buf=await crypto.subtle.encrypt({name:'AES-GCM',iv},await secret(salt),bytes.encode(JSON.stringify(data)))
 const a=document.createElement('a');a.download=data.m+'.mandarin';a.href=URL.createObjectURL(new Blob([salt,iv,buf]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 msg.textContent='Файл подготовлен. Повтори передачу после новых занятий.'
 }catch(e){fail(e)}finally{send.disabled=false}
 }
 $('#receive').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(file)await receiveFile(file)
 }
 async function receiveFile(file){
 try{
 if(file.size>4096)throw Error()
 const a=new Uint8Array(await file.arrayBuffer())
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(16,28)},await secret(a.slice(0,16)),a.slice(28))
 const o=JSON.parse(new TextDecoder().decode(data))
 if(o.s!==s||typeof o.m!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(o.m)||!Number.isFinite(o.time)||!Array.isArray(o.rows)||o.rows.length!==5||!o.rows.every((r,i)=>i===4&&r===null||Array.isArray(r)&&r.length===(i<3?2:1)&&r.every(x=>Number.isSafeInteger(x)&&x>=0)&&(i>=3||r[0]<=r[1])))throw Error()
 version++;input.value=o.m;send.disabled=true;show(o,true);msg.textContent='Открыто для просмотра. Местные результаты сохранены отдельно.'
  }catch(e){fail(e);if(!stopped)throw e}
 }
 const folder=$('#folder')
 let handle,mode,busy=false,previous='',timer,stopped=true
 function stop(){
 stopped=true;clearInterval(timer);handle=null;previous=''
 input.disabled=false;$('#password').disabled=false
 $('#receive').disabled=false;send.disabled=!snapshot
 folder.querySelectorAll('button').forEach(b=>b.hidden=b.id==='disconnect')
 }
 cleanup=stop
 async function tick(){
 if(busy||stopped||!folder.isConnected)return
 busy=true
 try{
 if(mode==='publish'){
 const clips=await voiceData()
 const rows=evidence(stats(),clips,input.value)
 if(JSON.stringify(rows)===previous)return
 const o={s,m:input.value,time:Date.now(),rows}
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const buf=await crypto.subtle.encrypt({name:'AES-GCM',iv},await secret(salt),bytes.encode(JSON.stringify(o)))
 if(stopped)return
 const out=await handle.createWritable()
 await out.write(new Blob([salt,iv,buf]));await out.close()
 snapshot=o;previous=JSON.stringify(rows);show(o)
 }else{
 const file=await handle.getFile()
 if(previous===file.lastModified)return
 if(stopped)return
 await receiveFile(file)
 if(!$('#local'))throw Error()
 $('#local').hidden=true
 previous=file.lastModified
 }
 msg.textContent='Синхронизация включена. Обновлено в '+new Date().toLocaleTimeString('ru')
 }catch(e){stop();msg.textContent='Проверь доступ к общей папке, пароль и файл. Затем подключись заново.'}
 finally{busy=false}
 }
 folder.hidden=!(window.showDirectoryPicker&&window.showOpenFilePicker)
 folder.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
 if(b.id==='disconnect'){stop();msg.textContent='Синхронизация остановлена.';return}
 if($('#password').value.length<12){fail(Error('short'));return}
 try{
 mode=b.id
 if(mode==='publish'){
 if(!snapshot||$('#local')){msg.textContent='Сначала выбери месяц со своими данными.';return}
 const dir=await window.showDirectoryPicker({mode:'readwrite'})
 const filename='study-'+crypto.randomUUID()+'.mandarin'
 handle=await dir.getFileHandle(filename,{create:true})
 }else{
 ;[handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'Отчёт',accept:{'application/octet-stream':['.mandarin']}}]})
 }
 if(!folder.isConnected)return
 $('#filename').textContent=handle.name
 stopped=false
 input.disabled=true;$('#password').disabled=true;$('#receive').disabled=true;send.disabled=true
 folder.querySelectorAll('button').forEach(x=>x.hidden=x.id!=='disconnect')
 timer=setInterval(tick,15000);await tick()
 }catch(e){stop();if(e.name!=='AbortError')fail(e)}
 })

}
window.addEventListener('afterprint',()=>host.classList.remove('monthOnly'))
function celebrate(reason,force=false){
 const key=journalKey+':'+d.revision+':'+reason
 if(!force&&read(key))return
 try{localStorage.setItem(key,'1')}catch{}
 const avatar=$('#avatar'),notice=$('#bubble')
 avatar.classList.remove('happy')
 notice.hidden=false;notice.textContent=reason+'. '+prompts[2]
 requestAnimationFrame(()=>avatar.classList.add('happy'))
 clearTimeout(celebrate.timer)
 celebrate.timer=setTimeout(()=>{notice.hidden=true},4800)
}

const theme={
 askarchinese:['Цены в магазине','Послушай три цены. Набери каждую сумму на клавиатуре.','Слушать цены','Все цены найдены','Спроси продавца, сколько стоит майка.','Клуб Аскара','Цена'],
 katya:['Дневники подруг','Восстанови дневник по голосовым. Слушай, кто что делает и когда.','Включить дневник','Дневник восстановлен','Сравни утро девочек и расскажи о своём.','Студия Кати','Дневник'],
 lera:['Где искать Сяоюй?','Сообщения приходят одно за другим. Отметь, как меняется маршрут.','Получить улику','Маршрут восстановлен','Объясни бабушке, где теперь девочка и где её ждать.','Бюро Леры','Улика']
}[s]
const scenes={
askarchinese:[
 ['../kit/audio/p18','Сколько стоит майка?','十八块','shíbā kuài','18','16','36','Цена — 18 юаней.'],
 ['../kit/audio/p26','Сколько стоит майка?','二十六块','èrshíliù kuài','26','16','36','Цена — 26 юаней.'],
 ['../kit/audio/p28','Сколько стоит майка?','二十八块','èrshíbā kuài','28','16','36','Цена — 28 юаней.']],
katya:[
 ['diary-dec06/keke-am','Когда Кэ-кэ встаёт?','早上六点起床，六点半吃早饭。','Zǎoshang liù diǎn qǐchuáng, liù diǎn bàn chī zǎofàn.','06:00','06:30','08:30','起床 — вставать. Второе время относится к завтраку.'],
 ['diary-dec06/xiaoyu-am','Когда встаёт Сяоюй?','早上八点半起床，九点吃早饭。','Zǎoshang bā diǎn bàn qǐchuáng, jiǔ diǎn chī zǎofàn.','08:30','08:00','09:00','Полчаса передаёт слово 半 bàn.'],
 ['diary-dec06/xiaoyu-noon','Когда Сяоюй обедает?','中午十二点半吃午饭。','Zhōngwǔ shí’èr diǎn bàn chī wǔfàn.','12:30','12:00','13:00','Слушай, есть ли 半 после 点.']],
lera:[
 ['notebook-fix/s-jiaoshi','Где девочка в начале?','她现在在教室。','Tā xiànzài zài jiàoshì.','教室','图书馆','校门口','Слушай слово после второго zài.'],
 ['notebook-fix/s-dengta','Где ждёт бабушка?','她奶奶在校门口等她。','Tā nǎinai zài xiàoménkǒu děng tā.','校门口','教室','图书馆','Место названо перед 等她 — ждёт её.'],
 ['notebook-fix/s-library','Куда ушла Сяоюй?','她现在不在教室，在图书馆。她奶奶还在校门口等她。','Tā xiànzài bú zài jiàoshì, zài túshūguǎn. Tā nǎinai hái zài xiàoménkǒu děng tā.','图书馆','校门口','教室','不在 отрицает первое место. Бабушка остаётся у ворот.']]
}[s]
const sceneKey=s+':listening-room:dec21'
const getScene=()=>{const v=safeJSON(read(sceneKey));return Array.isArray(v.steps)&&v.steps.length===3?v:{steps:[{},{},{}],current:0}}
const places={'教室':'класс','校门口':'школьные ворота','图书馆':'библиотека'}
const titleOf=v=>places[v]||v
function soundTrace(){
 const a=getScene()
 return '<section class="trace"><h2>Как '+name+' слушает китайский</h2><p>'+theme[1]+'</p>'+(!a.steps.some(v=>v.first)?'<p>Пока нет ответов в этом браузере. Попробуйте вместе на главной.</p>':'')+a.steps.map((v,i)=>!v.first?'':'<div><button data-replay="'+i+'" aria-label="Слушать задание '+(i+1)+'">'+icon('sound')+'</button><div><strong>'+scenes[i][1]+'</strong><p>'+nice(v.time)+'<br>Первый ответ — '+escape(titleOf(v.first))+(v.hintFirst?' с подсказкой':'')+'. '+(v.first===scenes[i][4]?'Верно.':v.ok?'После исправления — '+titleOf(scenes[i][4])+'.':'Пока в работе.')+(v.hint&&!v.hintFirst?' После ответа появилась подсказка.':'')+'</p></div></div>').join('')+'<a class="more" href="#home">Открыть разминку</a></section>'
}
function room(hero){
 const schedule='<a class="appointment" href="#dates">'+(next?'<strong>'+fmt(date(next[0]))+'</strong> '+clock:'Расписание')+icon('right')+'</a>'
 return '<div class="opening"><div><h1>Привет, '+name+'!</h1></div>'+schedule+'</div><div class="theatre">'+hero+'<div class="console"></div></div><div class="after"></div>'
}
function runScene(){
 const shell=$('.theatre'),copy=$('.hero .copy'),dock=$('.console'),a=getScene()
 const direct=copy.querySelector('a').cloneNode(true)
 const taskTitle=copy.querySelector('h2').textContent
 const short=copy.querySelector('.tag').textContent
 const original=copy.innerHTML
 const live=next&&Date.now()>=startOf(next[0])-900000
 $('.after').innerHTML='<div><small>'+escape(short)+'</small><h2>'+escape(taskTitle)+'</h2></div>'
 $('.after').append(direct)
 const hwLink=document.createElement('a');hwLink.href='#homework';hwLink.className='checktask';hwLink.textContent='Отметить домашку'
 $('.after div').append(hwLink)
 let seq=0
 const reveal=()=>requestAnimationFrame(()=>{if(dock.getBoundingClientRect().bottom>innerHeight-90)dock.scrollIntoView({block:'end'})})
 const save=()=>{try{localStorage.setItem(sceneKey,JSON.stringify(a))}catch{$('.result').textContent='Браузер не сохраняет ответы. Можно продолжить здесь.'}}
 function play(i,rate=1){
 reveal();const id=++seq
 audio.pause();audio.src='lessons/media/'+scenes[i][0]+'.mp3'
 audio.playbackRate=rate
 audio.onplaying=()=>{if(id===seq){shell.classList.add('onair')}}
 audio.onended=()=>{shell.classList.remove('onair')}
 audio.play().catch(()=>{if(id!==seq||!$('.result'))return;shell.classList.remove('onair');$('.result').textContent='Проверь звук или открой текст.'})
 }
 function display(){
 const i=a.current,v=a.steps[i],q=scenes[i],finished=a.steps.every(k=>k.ok),choices=q.slice(4,7)
 const active=a.started&&!finished
 const done=a.steps.filter(k=>k.ok).length
 const reel='<div class="reel">'+a.steps.map((k,j)=>'<button data-part="'+j+'" '+(k.ok?'':'disabled')+' class="'+(k.ok?'got':active&&i===j?'now':'')+'">'+(k.ok?escape(scenes[j][4]):s==='askarchinese'?'••':s==='katya'?['Кэ-кэ','Сяоюй','Обед'][j]:['Школа','Бабушка','Сяоюй'][j])+'</button>').join('')+'</div>'
 const tag=finished?'Разминка пройдена':active?theme[6]+' '+(i+1)+' из 3':'Разминка на слух'
 const text=finished?theme[4]:active?(v.ok?q[2]:s==='askarchinese'?'Введи цену на клавиатуре.':s==='katya'?'Меняй время по полчаса кнопками − и +.':'Послушай и выбери место.'):theme[1]
 copy.innerHTML=live?original:'<span class="tag">'+tag+'</span><h2>'+(finished?theme[3]:active?q[1]:theme[0])+'</h2><p>'+escape(text)+'</p>'+(finished?'<a class="cta" href="#voice">Записать ответ</a>':'<button id="listenNow" class="cta">'+icon(active?'sound':'play')+(active?'Слушать ещё':theme[2])+'</button>')
 if(live){$('.after').hidden=true;dock.innerHTML='<a class="more" href="#homework">К домашней работе</a>';return}
 let controls=''
 if(active&&!v.ok){
 if(s==='askarchinese')controls='<div class="dial">'+[1,2,3,4,5,6,7,8,9,0].map(n=>'<button data-digit="'+n+'">'+n+'</button>').join('')+'<button id="erase" aria-label="Стереть цифру">⌫</button></div>'
 else if(s==='katya')controls='<div class="clockwork"><button data-shift="-30" aria-label="Назад на полчаса">−</button><output></output><button data-shift="30" aria-label="Вперёд на полчаса">+</button><button id="verify">Проверить</button></div>'
 else controls='<div class="building">'+['教室','图书馆','校门口'].map(x=>'<button data-place="'+x+'"><span lang="zh">'+x+'</span><small>'+places[x]+'</small></button>').join('')+'</div>'
 }
 dock.innerHTML='<div class="consoleTop">'+reel+(finished?'<button id="retry">Ещё раз</button>':active?'<div class="actions"><button id="slow">Медленно</button><button id="help">Подсказка</button></div>':'<span>3 шага</span>')+'</div>'+controls+'<div class="result" role="status"></div>'
 const status=$('.result')
 const note=()=>{status.textContent=q[2]+' '+q[3]+' '+q[7]}
 if(active&&v.hint&&!v.ok)note()
 if(active&&v.ok){status.innerHTML='<span>'+q[3]+'</span><button id="moreStep">Дальше</button>'}
 if(finished)status.textContent='Нажми на любой из трёх ответов, чтобы переслушать его.'
 if($('#listenNow'))$('#listenNow').onclick=()=>{if(!a.started){a.started=true;display();save();dock.scrollIntoView({block:'nearest'})}play(i)}
 if($('#moreStep'))$('#moreStep').onclick=()=>{a.current++;display();save();play(a.current)}
 if($('#slow'))$('#slow').onclick=()=>play(i,.74)
 if($('#help'))$('#help').onclick=()=>{v.hint=true;note();save();reveal()}
 if($('#retry'))$('#retry').onclick=()=>{if(confirm('Начать заново? В семейном обзоре останутся только ответы новой попытки.')){a.steps=[{},{},{}];a.current=0;display();save();play(0)}}
 ui.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>play(+b.dataset.part))
 function answer(x){
 if(!v.first){v.first=x;v.time=Date.now();v.hintFirst=!!v.hint}
 if(x===q[4]){
 v.ok=true
 if(i===2){celebrate(theme[3],true)}
 display()
 }else{status.textContent='Попробуй ещё раз. '+q[7];v.hint=true}
 save();reveal()
 }
 let typed=''
 const type=x=>{typed=x;$('.now').textContent=typed.padEnd(2,'•');if(typed.length===2){answer(typed);typed='';if(!v.ok)$('.now').textContent='••'}}
 ui.querySelectorAll('[data-digit]').forEach(b=>b.onclick=()=>type(typed+b.dataset.digit))
 if($('#erase'))$('#erase').onclick=()=>type(typed.slice(0,-1))
 if($('#verify')){
 let minutes=[390,540,720][i]
 const update=()=>{$('.clockwork output').textContent=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')}
 update()
 ui.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>{minutes=(minutes+Number(b.dataset.shift)+1440)%1440;update()})
 $('#verify').onclick=()=>answer($('.clockwork output').textContent)
 }
 ui.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>answer(b.dataset.place))
 }
 display()
 cleanup=()=>{seq++;audio.onplaying=null;audio.onended=null;audio.pause()}
}

function render(){
 cleanup();cleanup=()=>{}

 audio.pause();audio.currentTime=0;audio.src=clip?'lessons/media/'+clip+'.mp3':assets+'listen.mp3'
 const page=Object.hasOwn(pageNames,location.hash)?pageNames[location.hash]:0
 const required=[...document.querySelectorAll('.task-check:not([data-optional=true])')],done=required.length>0&&required.every(b=>b.checked),st=stats()
 ui.querySelectorAll('nav a').forEach((a,i)=>a.setAttribute('aria-current',a.hash===(['#home','#dates','#family','#family','#homework','#trainers','#progress','#voice'][page])?'page':'false'))
 const cal='<section class="cal"></section>',hero=heroView(done)
  const toolbox='<div class="row tools"><h2>'+(s==='askarchinese'?'Мой клуб':'Мои занятия')+'</h2><a href="'+base+'#trainers">Все материалы '+icon('right')+'</a></div><div class="cards">'+cards.map(([t,h,u],i)=>'<a href="'+base+u+'"><img width="92" height="84" src="'+assets+(i+1)+'.webp" alt=""><div><small>'+h+'</small><strong>'+t+'</strong></div>'+icon('right')+'</a>').join('')+'</div>'
  const family='<div class="pair"><article><small>Игорь, преподаватель / '+fmt(date(last[0]))+'</small><h2>Что получилось</h2><p>'+summary+'</p><h2>Как помочь дома</h2><p>'+tip+'</p><a class="more" href="'+base+'#parents">Полный отчёт и журнал '+icon('right')+'</a></article><article><h2>Абонемент №'+d.subscription+'</h2><div class="ring" style="--pct:'+count*10+'%"><div><b>'+count+' / 10</b>проведено</div></div><strong>Остаток по журналу — '+(10-count)+(plural(10-count))+'</strong><p>'+(next?'Ближайший урок '+fmt(date(next[0]))+'<br>'+clock:'Дата уточняется')+'</p></article></div>'
 const greet='<div class="row greeting"><h1>'+['Привет, '+name+'!','Расписание','Родителям'][page]+'</h1>'+(page===1?'<button id="nearest">К ближайшему уроку</button>':'<span>'+(page===2?name:fmt(now,{weekday:'long',day:'numeric',month:'long'}))+'</span>')+'</div>'
 const quick='<div class="quick"><a data-symbol="习" href="#homework">'+(done?'Домашка отмечена':'Моя домашка')+'</a><a data-symbol="说" href="#voice">Мой голос</a><a data-symbol="学" href="#progress">Мой прогресс</a><a data-symbol="书" href="#trainers">Материалы</a></div>'
 const directorLink='<a href="lessons/arena40/index.html" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:16px;margin-bottom:16px;border-radius:20px;text-decoration:none;background:linear-gradient(90deg,#350e08 15%,#4a0b0bcc 50%,#310b0966),url(lessons/arena40/media/office.png) center 42%/cover;color:#fff9e6"><img src="lessons/arena40/media/crest-40.webp" alt="" width="68" height="68" style="object-fit:contain"><span style="flex:1;min-width:145px"><small style="color:#ffd17a">Пройдено 28 декабря · 3/3 трофеев</small><strong style="display:block;font-size:clamp(21px,3vw,26px);line-height:1.15;margin:4px 0">Кабинет директора</strong>Часы на 7 и 8, магазин №40 и Золотой мяч</span><b style="padding:12px 16px;background:#ffcf48;color:#052c25;border-radius:14px">Сыграть ещё раз →</b></a>'
 const wrappedLink='<a class="wrappedLink" href="wrapped-2026.html" style="position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;gap:14px;min-height:110px;padding:18px 17px 18px clamp(96px,19%,172px);border-radius:20px;background:#0c1a39;color:#fff8e6;text-decoration:none;margin:0 0 16px;box-shadow:0 6px 18px #091c3a14"><span aria-hidden="true" style="position:absolute;inset:0 auto 0 0;width:clamp(110px,22%,195px);background:linear-gradient(90deg,transparent 58%,#0c1a39),url(assets/winter26/hero.webp) center 71%/cover;z-index:-1"></span><span style="display:grid;gap:4px;line-height:1.16"><span style="font-size:13px;font-weight:700;color:#ffdb8d">✦ Аскар FC · 31 урок</span><strong style="font:700 clamp(20px,3vw,30px)/1.08 Georgia,serif;color:#fff8e6">Твой китайский · 2026</strong><span style="font-size:14px;color:#ffdb8d;font-weight:700">Открыть итоги года →</span></span></a>'
 $('main').innerHTML=!page?wrappedLink+directorLink+room(hero)+toolbox+mapView():page>2?screen(page,done,st)+navigation:greet+(page===2?wrappedLink+termReport+family+soundTrace()+reportView()+brief(st,done)+familyGame()+chart(st):'<div class="pair">'+(page?'<article id="agenda"></article>':hero)+cal+'</div>'+(page?'<p class="note">Зелёные даты — проведённые уроки. Точки — план. Зачёркнутые даты — отмены и переносы.</p>'+meetings()+'':quick+toolbox+mapView()))
 if(page===1)calendar()
 if(page===1&&location.hash==='#dates'&&next&&!events.some(e=>e[0]===sel)){sel=next[0];month=date(sel);month.setDate(1);calendar()}
 if(page===2){wireGame();monthPanel(st);familyUI();ui.querySelectorAll('[data-replay]').forEach(b=>b.onclick=()=>{audio.src='lessons/media/'+scenes[+b.dataset.replay][0]+'.mp3';audio.playbackRate=1;audio.play().catch(()=>b.title='Повтори попытку')})}
 if(page===5)wireLibrary()
 if(page===3)$('nav a[href="#family"]').setAttribute('aria-current','page')
 if(page===6){bindMap();branches(st)}
 if(page===7)wireVoice()
 if(page===3&&location.hash==='#journal')get('#journal').open=true
 if(page===3&&location.hash==='#subscription-history')get('#subscription-history details')?.setAttribute('open','')
 ui.querySelectorAll('.quick a').forEach(a=>{if(a.hash===location.hash)a.setAttribute('aria-current','page')})
 if(page===1)$('#nearest').onclick=()=>{sel=(next||last)[0];month=date(sel);month.setDate(1);calendar()}
 const avatar=$('#avatar')
 avatar.onclick=()=>{const t=$('#bubble');t.hidden=!t.hidden;t.textContent=done?'Задание отмечено. Отличная работа!':page?'Нажми «Мой китайский», чтобы вернуться на главную.':'Нажми на '+word+' на картинке и повтори за мной!'}
 $('#bubble').hidden=true
 avatar.classList.remove('happy')
 if(!page||page===6){
 const marks=[...ui.querySelectorAll('.earned[data-why]')]
 marks.forEach(b=>b.onclick=()=>{$('.explain').textContent=b.dataset.why;celebrate('Печать «'+b.lastChild.textContent+'»',true)})
 if(done)celebrate('Домашка отмечена. '+name,false)
 }

 if(!page){
 $('.hero').insertAdjacentHTML('beforeend','<div class="weather" aria-hidden="true"></div>')
 weather()
 bindMap()
 runScene();const btn=$('#say')
 btn.onclick=()=>{audio.pause();audio.src=clip?'lessons/media/'+clip+'.mp3':assets+'listen.mp3';audio.playbackRate=1;audio.currentTime=0;audio.play().catch(()=>btn.title='Не удалось включить звук');btn.classList.add('speaking');btn.querySelector('span').textContent=py+' — '+ru}
 audio.onended=()=>{btn.classList.remove('speaking');$('.theatre')?.classList.remove('onair')}
 }
 observer?.disconnect()
 if(window.IntersectionObserver){
 observer=new IntersectionObserver(items=>items.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');observer.unobserve(e.target)}}))
 ui.querySelectorAll('.reveal').forEach(el=>observer.observe(el))
 }
 motion()
}
const mode=document.createElement('style')
mode.textContent='body.fresh{display:block!important;background:#f5f6f8!important;margin:0!important;padding:0!important}body.fresh> :not(student-desk):not(script):not(style){display:none!important}student-desk{display:block}body:not(.fresh) student-desk{position:sticky;top:0;z-index:90;grid-column:1/-1}body:not(.fresh) :is(section,div,aside)[id]{scroll-margin-top:85px}'
mode.textContent+='student-desk #homework,student-desk #parents,student-desk #progress,student-desk #subscription-history{width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow-wrap:anywhere} student-desk .card{border-radius:22px;box-shadow:0 6px 26px #15273a09} student-desk #parents .legacy{max-width:100%;overflow:auto} student-desk .table-scroll{overflow:auto} student-desk .btn{white-space:normal} student-desk #homework{margin:0} student-desk .voice-settings select{max-width:100%}'
document.head.append(mode)
const css=document.createElement('link')
css.rel='stylesheet';css.href=assets+'desk.css?v=19'
const panel=document.createElement('div')
panel.className='desk'
panel.innerHTML='<a class="skipDesk" href="#content">К содержанию</a><header><div class="wrap"><div id="brand"><b lang="zh">中</b><a href="#home">Мой китайский</a></div><nav><a href="#home">Главная</a><a href="#dates">Календарь</a><a href="#family">Родителям</a></nav><button id="avatar" aria-label="Подсказка от друга">'+companion()+'</button><div id="bubble" role="status" hidden></div></div></header><main id="content" class="wrap" tabindex="-1"></main><footer class="wrap"><a href="#trainers">Материалы</a><button id="motion"></button></footer>'
const rails=[
 ['home','Главная','Домой','M3 10L12 3L21 10V21H15V14H9V21H3Z'],
 ['trainers','Материалы','Уроки','M3 4Q8 3 12 6Q16 3 21 4V20Q16 19 12 22Q8 19 3 20Z M12 6V22'],
 ['voice','Мой голос','Голос','M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0Z M5 11a7 7 0 0 0 14 0 M12 18v4M9 22h6'],
 ['progress','Мой прогресс','Путь','M4 20v-6M11 20V9M18 20V4'],
 ['dates','Календарь','Даты','M3 5H21V21H3Z M7 3V7 M17 3V7 M3 11H21'],
 ['family','Родителям','Семья','M12 21C-8 9 6 -1 12 7C18 -1 32 9 12 21Z']]
panel.querySelector('nav').innerHTML=rails.map(([u,t,label,path])=>'<a data-short="'+label+'" aria-label="'+t+'" href="#'+u+'">'+icon('left').replace('M15 5l-7 7 7 7',path)+'<span>'+t+'</span></a>').join('')

const course={
 askarchinese:['Время и покупки','Тренируем целые часы (七点 / 八点) и вопрос о цене.','Назвать время со словом 点 (现在七点 / 现在八点) и самому спросить цену майки.','Который сейчас час на часах — семь или восемь?','Спросите «现在几点？» в 7 или 8 часов и дайте пару секунд на ответ.','Часы (7 и 8)','Цена на слух','Своя фраза без подсказки'],
 katya:['Я могу рассказать о своём дне','Сейчас различаем время подъёма и завтрака.','Назвать три действия по порядку, используя 先 и 然后.','А как проходит утро в выходной?','Предложите другое время и попросите перестроить рассказ.','Время и еда','Два расписания','Мой выходной'],
 lera:['Я могу объяснить, где мы встретимся','Сейчас ищем место встречи в сообщении без пиньиня.','Сказать, где Сяоюй, где её ждут и куда идти.','Если встречу перенесли, что скажешь бабушке?','Поменяйте место встречи и попросите пересказать сообщение.','Слова и места','Сообщение на слух','Новая точка встречи']
}[s]
function pathway(){
 const a=getScene(),n=a.steps.filter(z=>z.ok).length
 const state=a.steps.map((v,i)=>'<li><span>'+scenes[i][1]+'</span><b>'+(!v.first?'Ещё нет ответа':!v.ok?'Попробуй ещё':v.first!==scenes[i][4]?'После исправления':v.hintFirst?'С подсказкой':'С первого раза')+'</b></li>').join('')
 return '<section class="study journey"><small>Моя цель</small><h2>'+course[0]+'</h2><ol>'+course.slice(5).map((v,i)=>'<li><small>'+['Повторение','Практика','Следующий шаг'][i]+'</small><b>'+v+'</b></li>').join('')+'</ol><p>'+course[1]+' '+course[2]+'</p><details><summary>Как прошла разминка · '+n+' из 3</summary><ul>'+state+'</ul><p>Здесь видны ответы в этом браузере. Самостоятельный рассказ проверим с преподавателем.</p></details><a class="more" href="'+(n===3?'#voice':'#home')+'">'+(n===3?'Записать рассказ':'К разминке')+' →</a></section>'
}
function compareVoice(items,urls){
 const area=$('#compareVoice')
 if(!area)return
 const groups=new Map()
 for(const item of items){
 const key=item.title.trim().toLowerCase()
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(item)
 }
 const pairs=[...groups.values()].filter(g=>g.length>1)
 area.innerHTML='<h2>Послушай, как меняется речь</h2>'
 if(!pairs.length){area.innerHTML+='<p>Запиши два рассказа на одну тему в разные дни. Оставь одинаковое название, и здесь можно будет сравнить их.</p>';return}
 area.innerHTML+='<label>Одна тема, две записи<select></select></label><div class="duet"></div><p>Послушайте вместе. Где получилось сказать целую фразу без паузы? Какая новая деталь появилась?</p>'
 const select=area.querySelector('select'),duet=area.querySelector('.duet')
 pairs.forEach((g,i)=>select.add(new Option(g[0].title,i)))
 const update=()=>{
 const group=pairs[+select.value]
 duet.replaceChildren()
 for(const [i,item] of [group[0],group.at(-1)].entries()){
 const div=document.createElement('div'),track=document.createElement('audio')
 div.innerHTML='<b>'+(i?'Последняя':'Первая')+' запись</b><br><small>'+nice(item.time)+'</small>'
 const url=URL.createObjectURL(item.blob);urls.push(url)
 track.controls=true;track.preload='none';track.src=url
 track.setAttribute('aria-label',div.textContent)
 track.onplay=()=>ui.querySelectorAll('audio').forEach(t=>{if(t!==track)t.pause()})
 div.append(track);duet.append(div)
 }
 }
 select.onchange=update;update()
}
function familyExtras(panes){
 const results=panes[2]
 const fold=(title,el,where=results)=>{
 const details=document.createElement('details')
 details.className='drawer';details.innerHTML='<summary>'+title+'</summary>'
 where.append(details);details.append(el)
 }
 const assignments={
 askarchinese:{'2026-11-29':'lessons/homework-worksheet-nov29.html','2026-12-07':'lessons/homework-dec13-detective.html','2026-12-21':'lessons/kit/number40.html','2026-12-28':'wrapped-2026.html'},
 katya:{'2026-12-06':'lessons/homework-dec06-diaries.html'},
 lera:{'2026-11-20':'hsk2-tickets-homework.html','2026-12-02':'lessons/media/school-mystery/worksheet-2026-12-02.pdf','2026-12-04':'lessons/homework-pharmacy.html','2026-12-09':'lessons/2026-12-11-notebook-fix.html'}
 }[s]
 const journal=document.createElement('div')
 journal.innerHTML=completed.slice().reverse().map(e=>'<div class="past"><small>'+fmt(date(e[0]),{day:'numeric',month:'long',year:'numeric'})+'</small><b>'+e[1]+'</b>'+(lessonFor(e[0])?'<a class="more" href="'+lessonFor(e[0])+'">Материал →</a>':'')+(assignments[e[0]]?'<a class="more" href="'+assignments[e[0]]+'">Задание →</a>':'')+'</div>').join('')
 journal.append(results.querySelector('a[href="#parents"]'))
 const month=$('#month'),trace=$('.trace')
 results.prepend(month)
 month.insertAdjacentHTML('beforebegin','<section class="study nextGoal"><h2>Что проверим дальше</h2><p>'+course[2]+'</p><p>'+course[4]+'</p><a class="more" href="#voice">Сравнить голосовые записи на этом устройстве →</a></section>')
 fold('Ответы в разминке',trace)
 fold('История занятий · '+completed.length,journal)
 fold('Практика за неделю',$('.brief'))
 fold('Раунды тренажёра',$('.chart')||results.querySelector('section:not(.nextGoal):not(#month):not(.brief):not(.trace)')||document.createElement('div'))
 fold('Ещё игра со словами',$('.familyGame'),panes[1])
}


// Hanzi Writer Data 2.0.1 — see ink-license.txt
const glyphs={"人":{"strokes":["M 475 485 Q 547 653 563 683 Q 573 695 565 708 Q 558 721 519 742 Q 491 757 480 754 Q 462 750 465 730 Q 484 537 292 308 Q 280 296 269 284 Q 212 217 68 102 Q 58 92 66 89 Q 76 86 90 92 Q 190 138 274 210 Q 380 294 462 456 L 475 485 Z","M 462 456 Q 480 423 575 292 Q 666 171 733 101 Q 764 67 793 69 Q 881 75 958 79 Q 991 80 992 89 Q 993 98 956 112 Q 772 178 740 205 Q 617 304 490 466 Q 481 476 475 485 C 457 509 447 482 462 456 Z"],"medians":[[[483,736],[508,702],[511,678],[473,552],[408,416],[328,303],[271,244],[144,139],[72,95]],[[474,477],[477,459],[490,439],[571,333],[691,200],[753,145],[798,119],[986,90]]]},"大":{"strokes":["M 494 476 Q 542 485 795 501 Q 817 502 822 512 Q 826 525 808 540 Q 750 580 707 569 Q 631 550 500 522 L 436 509 Q 331 490 213 469 Q 189 465 208 447 Q 241 420 294 432 Q 357 453 431 465 L 494 476 Z","M 487 437 Q 491 456 494 476 L 500 522 Q 510 711 528 763 Q 534 776 523 786 Q 501 805 459 822 Q 434 832 414 825 Q 390 816 410 796 Q 444 762 444 726 Q 445 602 436 509 L 431 465 Q 398 275 310 179 Q 303 173 297 166 Q 251 118 148 55 Q 133 48 130 43 Q 124 36 144 34 Q 195 34 300 104 Q 385 173 414 218 Q 444 266 480 396 L 487 437 Z","M 480 396 Q 501 357 575 245 Q 657 124 718 56 Q 746 22 774 22 Q 856 28 928 32 Q 959 33 959 41 Q 960 50 927 66 Q 753 144 719 174 Q 614 267 500 419 Q 493 429 487 437 C 469 461 465 422 480 396 Z"],"medians":[[[210,458],[268,453],[514,503],[719,534],[770,529],[810,517]],[[416,810],[444,799],[482,759],[469,518],[448,394],[426,320],[386,231],[361,196],[307,140],[202,67],[138,41]],[[486,430],[500,393],[576,284],[660,182],[722,118],[774,77],[953,42]]]},"小":{"strokes":["M 499 695 Q 503 661 501 132 Q 500 110 488 101 Q 478 92 448 100 Q 414 107 383 113 Q 347 123 351 112 Q 352 105 375 91 Q 456 42 479 10 Q 504 -26 523 -25 Q 538 -26 552 11 Q 568 57 564 133 Q 531 583 572 723 Q 590 754 532 778 Q 498 797 477 789 Q 459 782 475 759 Q 497 731 499 695 Z","M 266 475 Q 223 408 170 349 Q 160 339 155 320 Q 148 292 154 273 Q 158 251 185 261 Q 213 274 237 308 Q 273 357 284 404 Q 297 441 293 470 Q 289 480 283 484 Q 273 484 266 475 Z","M 706 472 Q 769 411 842 323 Q 860 299 878 293 Q 888 292 897 303 Q 913 318 900 370 Q 887 431 709 508 Q 699 515 696 500 Q 695 484 706 472 Z"],"medians":[[[484,773],[501,765],[533,730],[525,545],[532,191],[528,90],[510,54],[459,68],[358,112]],[[280,476],[254,405],[170,274]],[[709,494],[800,425],[848,380],[866,353],[879,311]]]},"山":{"strokes":["M 536 209 Q 546 407 552 587 Q 556 633 562 664 Q 569 691 574 710 Q 578 723 554 740 Q 512 762 484 767 Q 465 771 456 760 Q 447 751 457 734 Q 488 688 489 655 Q 499 444 488 200 C 487 170 534 179 536 209 Z","M 796 244 Q 657 232 536 209 L 488 200 Q 379 182 284 155 Q 256 148 263 180 Q 267 253 272 329 Q 275 357 263 373 Q 220 416 190 409 Q 178 403 188 382 Q 224 309 215 236 Q 211 166 182 133 Q 161 112 170 96 Q 183 78 203 66 Q 219 57 230 67 Q 243 83 283 99 Q 440 151 606 182 Q 757 210 789 197 C 819 193 826 247 796 244 Z","M 789 197 Q 783 166 774 145 Q 756 118 785 55 Q 795 36 809 49 Q 837 73 846 173 Q 868 386 890 427 Q 900 443 889 460 Q 867 479 831 501 Q 816 510 802 503 Q 793 499 796 484 Q 823 435 796 244 L 789 197 Z"],"medians":[[[472,748],[525,700],[514,235],[493,208]],[[196,398],[217,379],[239,340],[243,263],[233,126],[282,127],[380,155],[575,197],[710,218],[772,221],[788,237]],[[810,490],[826,477],[849,433],[798,57]]]},"火":{"strokes":["M 226 483 Q 254 443 285 393 Q 295 375 312 372 Q 324 369 333 381 Q 342 396 342 430 Q 342 472 235 536 Q 220 543 213 543 Q 206 540 204 526 Q 205 513 226 483 Z","M 690 568 Q 677 547 584 441 Q 571 422 592 425 Q 638 449 738 513 Q 762 532 791 543 Q 816 553 805 575 Q 789 597 759 615 Q 731 633 715 629 Q 700 628 704 612 Q 708 590 690 568 Z","M 511 382 Q 520 439 529 618 Q 530 669 548 728 Q 554 741 543 750 Q 521 769 479 785 Q 454 795 434 789 Q 410 779 430 759 Q 464 725 465 690 Q 469 500 448 374 Q 427 209 284 106 Q 244 81 186 49 Q 170 43 167 39 Q 160 32 179 29 Q 197 28 258 48 Q 301 61 365 101 Q 414 131 442 172 Q 484 232 504 341 L 511 382 Z","M 504 341 Q 597 175 715 40 Q 740 9 767 9 Q 843 13 911 17 Q 939 18 940 25 Q 941 32 910 48 Q 753 117 709 157 Q 592 268 511 382 C 493 406 489 367 504 341 Z"],"medians":[[[216,534],[299,440],[316,391]],[[714,618],[736,593],[744,571],[696,522],[587,433]],[[436,773],[475,753],[497,733],[503,713],[488,443],[470,321],[456,275],[418,195],[368,138],[279,78],[174,36]],[[513,375],[521,341],[606,223],[689,127],[745,76],[768,60],[934,25]]]},"水":{"strokes":["M 535 506 Q 538 699 560 762 Q 578 793 520 817 Q 486 836 465 830 Q 447 823 463 799 Q 485 771 486 736 Q 490 697 478 121 Q 477 97 463 88 Q 454 81 432 88 Q 407 94 382 99 Q 348 111 351 100 Q 352 93 373 78 Q 440 24 457 -5 Q 476 -41 493 -42 Q 508 -43 524 -7 Q 543 41 541 117 Q 531 294 534 470 L 535 506 Z","M 154 501 Q 141 501 139 492 Q 138 485 153 477 Q 199 452 227 461 Q 333 489 343 489 Q 359 486 347 456 Q 296 326 249 262 Q 201 190 114 119 Q 99 106 110 103 Q 120 102 141 113 Q 217 153 281 224 Q 342 288 419 454 Q 429 478 441 489 Q 456 501 447 511 Q 437 524 399 537 Q 378 549 336 530 Q 270 509 154 501 Z","M 590 446 Q 630 476 766 584 Q 787 603 814 615 Q 838 627 825 647 Q 809 666 779 681 Q 752 696 738 692 Q 723 691 729 675 Q 735 639 659 553 Q 620 508 577 459 C 557 436 566 428 590 446 Z","M 577 459 Q 555 484 535 506 C 515 528 516 494 534 470 Q 756 161 817 160 Q 898 169 967 175 Q 995 178 996 185 Q 997 192 964 205 Q 810 253 753 295 Q 690 346 590 446 L 577 459 Z"],"medians":[[[473,814],[500,795],[521,770],[508,455],[507,91],[485,42],[442,56],[371,91],[369,98],[358,98]],[[147,491],[209,482],[354,512],[381,505],[392,495],[384,459],[353,387],[280,261],[187,160],[113,110]],[[737,682],[750,671],[766,637],[721,583],[591,461],[590,452]],[[539,500],[550,465],[618,387],[729,271],[782,229],[820,207],[990,185]]]}}
const words={人:'rén · человек',大:'dà · большой',小:'xiǎo · маленький',山:'shān · гора',火:'huǒ · огонь',水:'shuǐ · вода',日:'rì · день',月:'yuè · месяц',早:'zǎo · рано',午:'wǔ · полдень',天:'tiān · небо',木:'mù · дерево',中:'zhōng · середина',书:'shū · книга',门:'mén · дверь',买:'mǎi · покупать',车:'chē · машина',心:'xīn · сердце'}
let lastGlyph,oldNav,hideSeal,bag=[]
function ink(k){
 const stamp=$('.ink')
 if(!bag.length){bag=Object.keys(glyphs);for(let n=bag.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[bag[n],bag[j]]=[bag[j],bag[n]]}if(bag.at(-1)===lastGlyph)bag.unshift(bag.pop())}
 k=k||bag.pop()
 lastGlyph=k
 const g=glyphs[k],speed=1000/g.strokes.length
 stamp.innerHTML='<div class="stone"><svg viewBox="-35 -35 1094 1094"><g transform="translate(0 895) scale(1 -1)">'+g.strokes.map((d,i)=>'<clipPath id="brush'+i+'"><path d="'+d+'"/></clipPath><path d="'+d+'" fill="#fff5df" opacity=".14"/><path d="M'+g.medians[i].join(' L')+'" stroke="#fff5df" fill="none" stroke-width="190" stroke-linecap="round" clip-path="url(#brush'+i+')" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="animation:writeInk '+speed+'ms linear '+(i*speed+110)+'ms both"/>').join('')+'</g></svg></div><b>'+words[k]+'</b>'
 stamp.hidden=false
 clearTimeout(hideSeal)
 stamp.getAnimations().forEach(x=>x.cancel())
 stamp.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none',offset:.08},{opacity:1,offset:.87},{opacity:0}],{duration:1890,fill:'forwards'})
 hideSeal=setTimeout(()=>stamp.hidden=true,1900)
 $('#brand b').textContent=k;$('#brand b').setAttribute('aria-label',words[k]+'. Следующая печать')
}
function transitionSection(move=false){
 if(!$('.ink')){
 const stamp=document.createElement('div')
 stamp.className='ink';stamp.hidden=true;ui.append(stamp)
 const badge=$('#brand b')
 badge.setAttribute('role','button');badge.tabIndex=0;badge.title='Написать новый иероглиф';badge.setAttribute('aria-label',badge.title)
 badge.onclick=e=>{e.preventDefault();e.stopPropagation();if(animated)ink();else badge.textContent=Object.keys(glyphs)[Math.floor(Math.random()*6)]}
 badge.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();badge.click()}}
 const dismiss=()=>{stamp.hidden=true;clearTimeout(hideSeal)}
 window.addEventListener('pointerdown',dismiss,true);window.addEventListener('keydown',dismiss,true)
 if(animated&&!location.hash&&(()=>{try{const key=s+':welcome';if(sessionStorage.getItem(key))return false;sessionStorage.setItem(key,'1')}catch{}return true})())ink()
 }
 const active=$('nav a[aria-current=page]')
 if(move)document.querySelector('student-desk').shadowRoot.querySelector('.ink').hidden=true
 if(move&&animated){
 const diff=active&&oldNav?active.getBoundingClientRect().top-oldNav.getBoundingClientRect().top:0
 $('main').animate([{opacity:.32,transform:'translateY('+(diff<0?-13:13)+'px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.18,.7,.25,1)'})
 if(active&&oldNav){const a=active.getBoundingClientRect(),b=oldNav.getBoundingClientRect()
 active.animate([{transform:'translate('+(b.left-a.left)+'px,'+(b.top-a.top)+'px)'},{transform:'none'}],{duration:320,easing:'ease-out',pseudoElement:'::before'})}
 }
 oldNav=active
}
function familyUI(){
 const main=$('main'),g=main.querySelector('.greeting'),pair=main.querySelector('.pair')
 if(!pair)return
 const topics={askarchinese:['Кабинет директора и часы','Проверить цену и время','Пусть Аскар узнает цену на слух (18 юаней он уже понимает с первого раза!), а затем спросите «现在几点？» в 7 или 8 часов.','В часах важно не терять слово 点 (diǎn): 七点 — семь часов, 八点 — восемь часов.'],katya:['День двух подруг','Отличить подъём от завтрака','Попросите Катю назвать время подъёма Кэ-кэ. Пусть покажет его на часах.','Первое время — подъём. Второе — завтрак.'],lera:['В аптеке','Услышать, где находится девочка','Попросите Леру объяснить, где сейчас Сяоюй и где её ждут.','Сяоюй в библиотеке, бабушка у школьных ворот. 不在 означает, что девочки там нет.']}[s]
 const i=s==='lera'?2:0,q=scenes[i],box=document.createElement('section')
 box.className='review'
 const nav=['Урок','Вместе','Результаты','Расписание']
 box.innerHTML='<div class="switcher">'+nav.map(t=>'<button>'+t+'</button>').join('')+'</div><div class="spread"><div class="letter"><small>Игорь · '+fmt(date(last[0]))+'</small><h2>'+(current?topics[0]:last[1])+'</h2><p>'+summary+'</p><strong>На повторение дома</strong><p>'+topics[1]+'.</p><button class="cta" id="tryIt">Попробовать вместе '+icon('go')+'</button></div><div class="sample"><small>Пример из разминки</small><div lang="zh">'+q[2]+'</div><p>'+q[3]+'</p><button data-sample>'+icon('sound')+' Слушать</button></div></div><div class="joint"><small>Семейная практика · 1 минута</small><h2>'+topics[1]+'</h2><p>'+topics[2]+'</p><button class="cta" data-sample>'+icon('sound')+' Включить запись</button><details><summary>Посмотреть ответ и объяснение</summary><p>'+q[2]+'<br>'+q[3]+'</p><b>'+titleOf(q[4])+'</b><p>'+topics[3]+'</p></details><a href="#home" class="more">Пройти разминку</a></div><div class="proof"></div><div class="familyDates"></div>'
 const panes=[...box.children].slice(1),buttons=[...box.querySelectorAll('.switcher button')]
 const old=[...main.children].filter(x=>x!==pair&&x!==g&&!x.matches('.termReport,.wrappedLink'))
 panes[2].append(...old)
 panes[3].append(pair.children[1])
 panes[3].insertAdjacentHTML('beforeend','<a class="more" href="#dates">Открыть календарь →</a>')
 panes[2].append(pair.querySelector('a'))
 pair.remove();main.append(box)
 function select(j){audio.pause();buttons.forEach((b,k)=>{b.setAttribute('aria-pressed',j===k);panes[k].hidden=k!==j});if(animated)panes[j].animate([{opacity:.2,transform:'translateX(10px)'},{opacity:1,transform:'none'}],270)}
 buttons.forEach((b,j)=>b.onclick=()=>select(j))
 box.querySelector('#tryIt').onclick=()=>select(1)
 box.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{audio.src='lessons/media/'+q[0]+'.mp3';audio.playbackRate=1;audio.play().catch(()=>b.textContent='Запись недоступна')})
 familyExtras(panes);select(0)
}

function route(scroll){
 const hash=location.hash
 render()
 transitionSection(scroll)
 document.body.classList.add('fresh')
 document.documentElement.classList.remove('opening-desk')
 if(scroll)$('main').focus({preventScroll:true})
 if(scroll)window.scrollTo({top:0,behavior:'instant'})
 if(['#journal','#subscription-history','#zoom-instructions'].includes(hash))requestAnimationFrame(()=>{const target=hash==='#zoom-instructions'?$('.block'):document.getElementById(hash.slice(1));if(target){if(target.tagName==='DETAILS')target.open;target.scrollIntoView({behavior:'instant'})}else if(hash==='#archive')window.scrollTo(0,0)})
}
css.onload=()=>{
 for(const [query,slot] of Object.entries({'#homework':'tasks','#parents':'reports','#subscription-history':'history','#progress':'record','.extra-card':'extra'})){
 const node=get(query);if(node){node.slot=slot;host.append(node)}
 }
 route(false)
 const teacher=get('a[href="console.html"]')
 if(teacher){
 const a=document.createElement('a');a.href='console.html';a.textContent='Преподавателю';$('footer').append(a)
 }

 window.addEventListener('hashchange',()=>route(true))
 window.addEventListener('pageshow',e=>{if(e.persisted)route(false)})
 window.addEventListener('storage',()=>setTimeout(()=>{if(![2,5,7].includes(pageNames[location.hash]))route(false)},40))
 function sync(){
 const el=get('#task-notebook-fix')
 if(el){
 const saved=read('chinese-dashboard:'+s+':'+d.revision+':'+el.id)
 if(saved!==null&&el.checked!==(saved==='true')){el.checked=saved==='true';el.dispatchEvent(new Event('change',{bubbles:true}))}
 }
 }
 sync()
 window.addEventListener('pageshow',sync)
 window.addEventListener('storage',sync)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync();if($('.hero'))render()}})
 let busy=false
 window.addEventListener('scroll',()=>{if(busy||!animated||panel.hidden)return;busy=true;requestAnimationFrame(()=>{busy=false;host.style.setProperty('--shift',Math.min(14,scrollY*.045)+'px')})},{passive:true})
 let initial=Date.now()
 setInterval(()=>{if(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'})!==today||next&&initial<+startOf(next[0])+d.duration*60000&&Date.now()>=+startOf(next[0])+d.duration*60000){if(!recording&&!panel.hidden&&![2,7].includes(pageNames[location.hash]))location.reload()}else if(next&&initial<startOf(next[0])-900000&&Date.now()>=startOf(next[0])-900000&&!panel.hidden){initial=Date.now();if($('.hero'))render()}},30000)
}
ui.append(css,panel)
$('.skipDesk').onclick=e=>{e.preventDefault();$('main').focus()}
host.style.display='none';css.addEventListener('load',()=>host.style.removeProperty('display'));document.body.prepend(host)
})()
