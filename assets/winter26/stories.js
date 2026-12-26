document.addEventListener('DOMContentLoaded',()=>{
'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const WRAPPED_DATA = {
  "year": 2026,
  "teacher": "Игорь",
  "student": "Аскар",
  "han": "阿斯凯",
  "slug": "askar",
  "home": "./",
  "heading": "Капитан выбирает",
  "number": 40,
  "unit": "номер на майке",
  "date": "Твой футбольный клуб «Аскар FC»",
  "moment": "Ты сам выбрал номер 40. А когда собирал команду, придумал своё правило про возраст игроков.",
  "wordsTitle": "На футбольном поле",
  "prompt": "Нажми на слово, чтобы открыть пиньинь и перевод.",
  "words": [
    [
      "足球",
      "zúqiú",
      "футбол"
    ],
    [
      "球衣",
      "qiúyī",
      "футбольная майка"
    ],
    [
      "球门",
      "qiúmén",
      "футбольные ворота"
    ]
  ],
  "tip": "Один знак в трёх словах — 球 qiú (мяч).",
  "victory": "Краб-бизнесмен!",
  "memory": "Помнишь, кому ты придумал профессию бизнесмена? Крабу! Мне очень нравится, как ты придумываешь истории.",
  "crab": "螃蟹",
  "crabPy": "pángxiè",
  "crabRu": "(краб)",
  "motto": "我会踢足球。",
  "pinyin": "Wǒ huì tī zúqiú.",
  "translation": "(Я умею играть в футбол.)",
  "wishes": "Хороших каникул, капитан! Желаю тебе новых голов, классных матчей и самых неожиданных историй на китайском. С тобой здорово играть!",
  "onlineHome": "https://igachinese.github.io/askarchinese/"
};
const d=WRAPPED_DATA;
const motion=matchMedia('(prefers-reduced-motion: reduce)'), box=$('#wrap'),stage=$('#episode'),detail=$('#detail');
const title='Аскар FC · Твой китайский '+d.year;
document.title=title;
const clean=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const asset=k=>$('#art-'+k).src;
const pic=(k,c='full')=>'<img alt="" class="'+c+'" src="'+asset(k)+'">';
const arrow=(side=1)=>'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path transform="translate(12 12) scale('+side+' 1)" d="M-8 0H8M1 -7L8 0 1 7"/></svg>';
const star='<svg aria-hidden="true" viewBox="0 0 32 32" width="18" height="18" fill="currentColor"><path d="M16 0C18 13 19 14 32 16C19 18 18 19 16 32C14 19 13 18 0 16C13 14 14 13 16 0Z"/></svg>';
const flare=(x,y,w,delay=0)=>'<i class="flare" aria-hidden="true" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;animation-delay:-'+delay+'s">'+star+'</i>';
const count=(n,prefix='',suffix='')=>prefix+'<span data-to="'+parseInt(n)+'">'+parseInt(n)+'</span>'+(''+n).replace(/^\d+/,'')+suffix;
const link=(text,id)=>'<button class="link" data-info="'+id+'">'+text+arrow()+'</button>';
const zh=s=>'<span lang="zh-Hans">'+s+'</span>';
const shell=(style,mark,content)=>'<section class="stage '+style+'" data-mark="'+mark+'"><div class="pagebody">'+content+'</div>'+(['rhythm','chapters','cinema','tomorrow'].includes(style)?burst:'')+'</section>';
const paragraphs=(...a)=>a.filter(Boolean).map(s=>'<p>'+s+'</p>').join('');
const bar=(n,mark=0)=>'<div aria-hidden="true" class="bar"><i style="width:'+n+'%"></i>'+(mark?'<u style="left:'+mark+'%"></u>':'')+'</div>';
const music=storyMusic($('#theme'),$('#music'),'askar.winter.2026.music.v1');
if(location.protocol==='file:')d.home=d.onlineHome;
const homeLink='<a href="'+clean(d.home)+'">'+arrow(-1)+'В личный кабинет</a>';
const burst='<svg class="burst" viewBox="-100 -100 200 200" aria-hidden="true">'+Array.from({length:36},(_,i)=>'<path transform="rotate('+i*10+')" stroke="currentColor" fill="none" stroke-width="1.25" stroke-linecap="round" stroke-dasharray="1 3 2 4 25 3 1 4 1 3" d="M0 -'+(16+i%5*4)+'v-'+(35+i%4*10)+'"/>').join('')+'</svg>';
const orbit='<svg viewBox="0 0 358 195" aria-hidden="true"><g fill="none" stroke="currentColor"><ellipse cx="179" cy="98" rx="173" ry="75" transform="rotate(-13 179 98)" opacity=".7"/><ellipse cx="179" cy="98" rx="169" ry="72" transform="rotate(-16 179 98)" opacity=".35"/></g><g fill="currentColor"><path d="M36 64l4 14 14 4-14 4-4 14-4-14-14-4 14-4zm270 21 5 19 19 5-19 5-5 19-5-19-19-5 19-5z"/><circle cx="67" cy="181" r="3"/><circle cx="288" cy="14" r="4"/></g></svg>';
const S=SEASON, lessonsWord=S.lessons===31?'урок':'уроков';
const path='assets/winter26/',posterURL=path+'poster-'+S.lessons+'.png';
$('#print').src=posterURL;
let celebrated=false;
const speaker='<svg class="speaker" width="21" height="21" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 4q8 8 0 16"/></svg>';
const voice=$('#voice');
let enabled=true;
try{enabled=localStorage.getItem('askar.winter.2026.effects')!=='off'}catch{}
function stopVoice(){
 voice.pause();music.duck(false);
}
function playClip(clip,manual=false){
 stopVoice();
 if(!clip||(!enabled&&!manual))return;
 voice.src=path+clip+'.mp3';
 voice.play().catch(()=>{if(voice.paused)music.duck(false)});
}
voice.addEventListener('playing',()=>music.duck(true));
for(const event of ['pause','error','abort','ended','emptied'])voice.addEventListener(event,()=>{if(voice.paused||voice.error||voice.ended)music.duck(false)});
window.addEventListener('pagehide',stopVoice);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
detail.addEventListener('close',stopVoice);
const labels=['Обложка','Номер капитана','На футбольном поле','Краб-бизнесмен','Год в цифрах','Словарик','Твои жанры','Звёздные моменты','Карта тем','Баттл с Пандой','Девять миссий','Письмо от Игоря','Открытка'];
const openBtn=(key,content,cl='')=>'<button class="'+cl+'" data-info="'+key+'">'+content+'</button>';
const selectGrid=(key,data)=>'<div class="select-grid">'+data.map(([label],i)=>openBtn(key+':'+i,'<span>'+(key==='plan'?('0'+(i+1)):i<8?'✓':'✦')+'</span>'+label)).join('')+'</div>';
const triad=([word,py,ru])=>'<div class="triad"><b lang="zh-Hans">'+word+'</b><span>'+py+'</span> <span>('+ru+')</span></div>';
const picture=(key,alt)=>'<img src="'+path+key+'.webp" alt="'+alt+'">';
const clips=new Map([[crab[0],'crabword'],[keeper[0],'goalieword'],[jersey[0],'jersey'],[sprite[0],'sprite']]);
function showMore(title,note='',words=[],extra='',art=''){
 stopVoice();
 $('#detailBody').innerHTML=(art?'<div class="picture">'+picture(art,'')+'</div>':'')+'<h3 id="dialogtitle">'+title+'</h3>'+(note?'<p>'+note+'</p>':'')+words.map(item=>triad(item)+(clips.has(item[0])?openBtn('listen:'+clips.get(item[0]),speaker+'Послушать слово','audio-btn'):'')).join('')+extra;
 if(!detail.open)detail.showModal();
 detail.scrollTop=0;$('#close').focus({preventScroll:true});
}
function showWord(n){
 const [word,pinyin,ru]=d.words[n];
 all('[data-word]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));
 $('#meaning').innerHTML='<b class="accent">'+zh(word.replace('球','<u>球</u>'))+'　'+pinyin+'</b><br>('+ru+')';
 playClip(clips.get(word));
}
function wordCard(n){
 const data=sayings[n];
 showMore(data.name,data.note,[data.word,...data.more],'',n===0?'crab':'');
 playClip(data.clip);
}
// The local file preview uses the PNG itself. On Pages a same-origin blob
// keeps the browser on the story even when it opens downloads in a new tab.
let savedCard=posterURL;
if(location.protocol!=='file:'){
 fetch(posterURL).then(response=>{
  if(!response.ok)throw new Error('PNG');
  return response.blob()
 }).then(blob=>{savedCard=URL.createObjectURL(blob)}).catch(()=>{});
}
function download(){
 if(location.protocol==='file:')return info('post');
 const a=document.createElement('a');a.download='Аскар — Китайский 2026.png';a.href=savedCard;
 document.body.append(a);a.click();a.remove();
}
function info(key){
 const [action,value]=key.split(':'),n=Number(value);
 switch(action){
  case 'menu': return showMore('Твой год','',[],openBtn('effects',speaker+(enabled?'Звуки игры включены':'Звуки игры выключены'),'audio-btn')+
   '<div class="contents">'+labels.map((x,j)=>openBtn('goto:'+j,(j+1)+' · '+x,j===index?'here':'')).join('')+'</div>');
  case 'effects': {
   enabled=!enabled;stopVoice();
   try{localStorage.setItem('askar.winter.2026.effects',enabled?'on':'off')}catch{}
   $('#detailBody [data-info="effects"]').innerHTML=speaker+(enabled?'Звуки игры включены':'Звуки игры выключены');return;
  }
  case 'goto': detail.close();draw(n);return;
  case 'listen': return playClip(value,true);
  case 'name':return showMore('Капитан № 40','Вот как звучит твоё имя в «Аскар FC».',[captain],'','captain');
  case 'ball':return showMore('Поймай мяч!','Какой знак похож на тот, что спрятался в слове «футбол»?',[['球','qiú','мяч']],'<div class="pick">'+['门','球','衣'].map((x,i)=>openBtn('pick:'+i,zh(x))).join('')+'</div><div id="picked" aria-live="polite"></div>');
  case 'pick':{
   const rule=[['门','mén','ворота'],['球','qiú','мяч'],['衣','yī','одежда']];
   $('#picked').innerHTML=triad(rule[n])+(n===1?'<p>Гол! Вот он, твой мяч!</p>'+triad(football):'<p>Ещё попытка! Сравни знак с образцом.</p>');
   if(n===1)playClip('goal');
   return;
  }
  case 'word':return wordCard(n);
  case 'crab':return wordCard(0);
  case 'genre':return showMore(...genres[n]);
  case 'moment':{const [date,title,text,words]=moments[n];return showMore(title,date+'. '+text,words)}
  case 'topic':return showMore(...topics[n]);
  case 'plan':return showMore(...plans[n]);
  case 'voice':return showMore('Узнаешь свой голос?','Запишем две твои фразы. Через несколько уроков скажем их ещё раз и послушаем обе записи. Интересно, что станет легче? А ещё нас ждут распорядок дня, транспорт, цвета, одежда и части тела.',[phrase,['我要喝茶。','Wǒ yào hē chá.','Я хочу пить чай.']]);
  case 'games':return showMore('Игры для капитана','С 3 мая по декабрь мы провели вместе '+(S.lessons*40).toLocaleString('ru-RU')+' минут. Вот несколько наших игр. А ещё у тебя есть два игровых листа на бумаге.',[], '<ul>'+games.map(g=>'<li>'+g+'</li>').join('')+'</ul>');
  case 'trainer':return showMore('Загадки под фонариками','В тренажёре '+S.words+' разных слов, '+S.topics+' тема, '+S.sentences+' предложений и '+S.traps+' ловушек. 29 ноября ты разгадал все четыре загадки. Вспомни ответы!',[['苹果','píngguǒ','яблоко'],crab,['大象','dàxiàng','слон'],keeper]);
  case 'cheer':{
   const row=$('.balls');row.classList.remove('lit');void row.offsetWidth;row.classList.add('lit');
   row.setAttribute('aria-label','Зажжены все шесть мячей!');
   $('#cheered').textContent='Гол! 6 : 0 · Ещё раз';playClip('goal');return;
  }
  case 'post':return showMore('Твоя открытка','',[], '<img alt="Открытка Аскар FC" src="'+posterURL+'"><p>На телефоне удерживай открытку. На компьютере нажми на неё правой кнопкой и выбери «Сохранить картинку как…».</p><a class="audio-btn" href="'+posterURL+'" target="_blank" rel="noopener">Открыть PNG целиком</a>');
  case 'print':return window.print();
  case 'wish':return showMore('С Новым годом!','Скажи это маме по-китайски.',[wishes,cheer,phrase],'','globe');
 }
}
detail.addEventListener('click',e=>{const btn=e.target.closest('button[data-info]');if(btn)info(btn.dataset.info)});
const tinyBall='<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="22" cy="22" r="20"/><path d="m22 13 9 7-4 10H17l-4-10Z" fill="currentColor"/><path d="m22 13V6l-7-3m7 3 7-3m2 17 7-3 1-5m-1 5 4 6M13 20l-7-3-1-5m1 5-4 6m15 7-5 6-5-1m5 1 4 5m11-11 5 6 5-1m-5 1-4 5"/></svg>';

const stories=[
 ()=>'<section class="stage hero" aria-label="Итоги '+d.year+' года">'+pic('hero')+'<div class="title"><button class="name" data-info="name">'+clean(d.student)+' '+zh(clean(d.han))+'</button><h1>Твой китайский<span class="year">'+d.year+'</span></h1><svg viewBox="0 0 260 30" aria-hidden="true"><path d="M6 22Q96 -6 250 11Q153 5 46 27" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><path fill="currentColor" d="M204 -4l3 11 11 3-11 3-3 11-3-11-11-3 11-3Z"/></svg></div>'+ '<button class="gold-ball" data-info="ball" aria-label="Нажми на золотой мяч">'+flare(83,18,19)+'</button>'+flare(7,15,4.2)+flare(81,11,3.8,1.8)+flare(81,33,5,1)+flare(9,28,2.4,2)+'</section>',
 ()=>shell('rhythm','年','<h2 class="center">'+d.heading+'</h2><p class="center">'+d.date+'</p><div class="orbit">'+orbit+'<b class="giant">'+count(d.number)+'</b></div><h3 class="center accent">'+d.unit+'</h3><div class="record">'+d.moment+'</div>'),
 ()=>shell('dictionary','字','<h2>'+d.wordsTitle+'</h2><p>'+d.prompt+'</p><div class="worddrop">'+d.words.map(([word],i)=>'<button data-word="'+i+'" aria-pressed="false">'+zh(word.replace('球','<strong>球</strong>'))+'</button>').join('')+'</div><div id="meaning" aria-live="polite">Выбери слово</div><div class="record">'+d.tip.replace('球',zh('球'))+'</div>'),
 ()=>'<section class="stage success"><div class="portrait">'+pic('hero')+'</div><div class="pagebody"><h2>'+d.victory+'</h2><p>'+d.memory+'</p><button data-info="crab" class="listen-crab" aria-label="Краб. Послушать и открыть историю"><b class="wish-cn">'+zh(d.crab)+'</b>'+speaker+'<br>'+d.crabPy+'<br>'+d.crabRu+'</button><p class="sign">'+d.teacher+'</p></div></section>',
 ()=>shell('chapters','年','<h2 class="center">Вот это сезон!</h2><p class="center">С 3 мая по декабрь</p><div class="orbit">'+orbit+'<b class="giant">'+count(S.lessons)+'</b></div><h3 class="center accent">'+lessonsWord+' с Игорем</h3><div class="nums"><span><b>'+count(S.hours,'','+')+'</b>часов практики</span><span><b>'+count(S.months)+'</b>месяцев вместе</span><span><b>'+count(S.quests,'','+')+'</b>игр и квестов</span></div>'+link('Вспомнить игры','games')),
 ()=>shell('dictionary','字','<h2><span class="accent">'+count(S.words)+'</span> слов<br>в тренажёре</h2><p>В словарике '+S.dictionary+' записей. Из них <b>'+S.personal+' слов</b> ты сам попросил добавить или придумал!</p><div class="stickers">'+sayings.map(({name,word},i)=>openBtn('word:'+i,'<b>'+zh(word[0])+'</b>'+name)).join('')+'</div><p class="micro">Нажми на слово и вспомни его историю.</p>'+link(S.topics+' тема · '+S.sentences+' предложений · '+S.traps+' ловушек','trainer')),
 ()=>shell('success','星','<h2>Твои <span class="accent">4</span><br>любимых жанра</h2><p>Как краб попал в один список с футболом? Открывай строчки!</p><div class="topfour">'+genres.map(([name],i)=>openBtn('genre:'+i,'<b>'+(i+1)+'</b><strong>'+name+'</strong>'+arrow(),'chapter')).join('')+'</div><p class="sign">Аскар FC '+star+'</p>'),
 ()=>shell('cinema','球','<h2>Пять звёздных <span class="accent">моментов</span></h2><p>Помнишь, как ты увидел ворота дома и сам сказал…</p><div class="timeline">'+moments.map(([date,title],i)=>openBtn('moment:'+i,'<b>'+star+'</b><span><small>'+date+'</small><strong>'+title+'</strong></span>'+arrow(),'chapter')).join('')+'</div>'),
 ()=>shell('rhythm','学','<h2>Твоя карта<br>китайского</h2><p>8 тем пройдено, ещё 2 начаты. Выбери любую!</p>'+selectGrid('topic',topics)+'<p class="micro">✓ Пройдено　 ✦ Начали</p>'),
 ()=>'<section class="stage detective panda"><div class="portrait"><img class="full" src="'+path+'panda.webp" alt="Панда в воротах"></div><div class="pagebody center"><h2>Ты и Панда</h2><div class="score">'+count(2)+' : 0</div><p>Ты выиграл баттл года!<br>А в серии пенальти — <b>6 : 0</b>.</p><div class="record"><b>Твой рекорд — 13 секунд</b>'+triad(horse)+'</div><div class="balls" role="img" aria-label="Шесть мячей">'+tinyBall.repeat(6)+'</div>'+openBtn('cheer','<span id="cheered" aria-live="polite">Зажечь шесть мячей</span>','ignite')+'</div></section>',
 ()=>shell('tomorrow','新','<h2>На 2027 год<br><span class="accent">9 миссий</span></h2><p>Выбери миссию на пути к YCT 1.</p>'+selectGrid('plan',plans)+link('Секретный челлендж','voice')),
 ()=>'<section class="stage letter"><div class="portrait">'+pic('hero')+'</div><div class="pagebody"><h2>С Новым годом, Аскар!</h2><p>В сентябре ты сам сказал про ворота. А в декабре уже решал, кого брать в команду!</p><p>Хороших каникул, капитан! Желаю тебе новых голов и таких же смелых идей. Жду нашей встречи в новом году!</p>'+openBtn('wish',triad(wishes)+arrow(),'wish')+'<p class="sign">'+d.teacher+'</p></div></section>',
 ()=>shell('final','',openBtn('post','<img id="poster" src="'+posterURL+'" alt="Увеличить открытку Аскара. '+S.lessons+' '+lessonsWord+'. '+phrase.join(' ')+'. '+d.wishes+'">','postcard')+openBtn('print','Распечатать открытку','micro print'))
];
const palette=getComputedStyle(document.documentElement);
const color=token=>palette.getPropertyValue('--'+token).trim();
const prev=$('#prev'),forward=$('#next'),footer=$('footer'),progress=$('#progress');
prev.innerHTML=arrow(-1);forward.innerHTML=arrow(1);
progress.innerHTML=stories.map(()=>'<i></i>').join('');
let index=-1,epoch=0,down=null,block=false;
function draw(i){
 if(i<0||i>=stories.length||i===index||detail.open)return;
 stopVoice();
 if(index===0&&i>0)music.start();
 const direction=Math.sign(i-index),final=i===stories.length-1,old=index;
 index=i;epoch++;
 const tag=epoch;
 box.dataset.slide=i;
 if(document.activeElement?.closest('#story'))document.activeElement.blur();
 prev.disabled=i===0;forward.disabled=final;
 all('#progress i').forEach((el,k)=>el.className=k<i?'past':k===i?'now':'');
 $('#head').innerHTML=(i===0||final?homeLink:'<button class="menu" data-info="menu" aria-label="Все истории">'+star+clean(d.student)+' <b>'+zh(clean(d.han))+'</b></button>')+'<span class="page" aria-live="polite">'+(i+1)+' / '+stories.length+'</span>';
 stage.innerHTML=stories[i]();
 footer.innerHTML=(i?'<button class="round" data-back aria-label="Назад">'+arrow(-1)+'</button>':'')+(final?'<button id="save" class="cta">Сохранить PNG</button><button class="cta" id="replay">Пройти ещё раз</button>':'<button class="cta" data-go>'+(i?'Дальше':'Открыть мой год')+arrow()+'</button>');
 if(i!==3)confetti=[];
 if(scrollY)window.scrollTo(0,0);
 if(!motion.matches){
  const scene=$('.stage');
  if(old>=0)scene.animate([{transform:'translateX('+direction*14+'%)',opacity:.25},{transform:'none',opacity:1}],{duration:330,easing:'cubic-bezier(.16,.72,.24,1)'});
  all('.pagebody > :not(.postcard),.title,.stickers button').forEach((el,j)=>el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:390,delay:Math.min(360,j*45),fill:'backwards',easing:'ease-out'}));
  const digits=all('[data-to]'),start=performance.now();
  function tick(now){
   if(epoch!==tag)return;
   const t=Math.max(0,Math.min(1,(now-start)/820));
   for(const node of digits)node.textContent=Math.round(+node.dataset.to*(1-(1-t)**3));
   if(t<1&&!motion.matches)requestAnimationFrame(tick);
   else digits.forEach(node=>node.textContent=node.dataset.to)
  }
  if(digits.length)requestAnimationFrame(tick);
  if(i===3&&!celebrated){celebrated=true;party()}
 }
}
function go(by){draw(index+by)}
prev.onclick=()=>go(-1);forward.onclick=()=>go(1);
$('#close').onclick=()=>detail.close();
detail.addEventListener('click',e=>{if(e.target===detail){const r=detail.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)detail.close()}});
document.addEventListener('keydown',e=>{
 if(detail.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 if(['Home','End'].includes(e.key)){e.preventDefault();draw(e.key==='Home'?0:stories.length-1);return}
 if(e.code==='Space'&&e.target.matches('button:focus-visible,a:focus-visible'))return;
 if(['Space','ArrowRight','ArrowLeft'].includes(e.code)){e.preventDefault();go(e.code==='ArrowLeft'?-1:1)}
});
const story=$('#story');
story.addEventListener('pointerdown',e=>{block=false;down=e.isPrimary?[e.clientX,e.clientY]:null});
story.addEventListener('pointercancel',()=>down=null);
story.addEventListener('pointerup',e=>{
 if(!down||!e.isPrimary)return;
 const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
 if(Math.max(Math.abs(dx),Math.abs(dy))>12)block=true;
 if(e.pointerType==='touch'&&!block&&!e.target.closest('button,a')){
  block=true;
  activate(e);
  return
 }
 if(e.target.closest('button,a')&&Math.abs(dx)<40)return;
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.25)requestAnimationFrame(()=>go(dx>0?-1:1))
});
story.addEventListener('click',e=>{
 if(block&&e.detail){block=false;e.preventDefault();return}
 activate(e)
});
function activate(e){
 const btn=e.target.closest('button,a');
 if(btn){
  if(btn.tagName==='A'&&location.protocol==='file:'&&d.home==='./'){e.preventDefault();location.href=d.onlineHome || './index.html';return}
  if(btn.hasAttribute('data-back'))go(-1);
  if(btn.hasAttribute('data-go'))go(1);
  if(btn.id==='music')music.toggle();
  if(btn.id==='replay'){celebrated=false;draw(0)}
  if(btn.dataset.info)info(btn.dataset.info);
  if(btn.id==='save')download();
  if(btn.dataset.word)showWord(+btn.dataset.word);
  return
 }
 if(e.target.closest('.pagebody')?.scrollTop>0)return;
 const rect=story.getBoundingClientRect();
 go(e.clientX-rect.left<rect.width*.5?-1:1)
}
const snow=$('#snow'),cx=snow.getContext('2d');
let flakes=[],confetti=[],lastFrame=0,size=1,request=0;
const rand=Math.random;
function resize(){
 size=Math.min(devicePixelRatio||1,2);
 snow.width=innerWidth*size;snow.height=innerHeight*size;cx.setTransform(size,0,0,size,0,0);
 flakes=Array.from({length:Math.min(180,Math.floor(innerWidth*.12))},()=>({x:rand()*innerWidth,y:rand()*innerHeight,r:.45+1.6*rand(),s:9+rand()*27,phase:rand()*6.28}))
}
function party(){
 const colors=['cherry','gold','pine','fire','red'].map(color);
 const rect=box.getBoundingClientRect();
 confetti=Array.from({length:100},(_,j)=>({x:rect.left+rand()*rect.width,y:rect.top-rand()*260,color:colors[j%5],s:145+rand()*153,angle:rand()*6.28}))
}
function snowfall(t){
 request=requestAnimationFrame(snowfall);
 if(t-lastFrame<32)return;
 const step=Math.min(.05,(t-lastFrame)/1000);lastFrame=t;
 cx.clearRect(0,0,innerWidth,innerHeight);
 const rect=box.getBoundingClientRect();
 cx.fillStyle=color('light');
 for(const f of flakes){
  f.y+=f.s*step;if(f.y>innerHeight+6)f.y=-3;
  const x=f.x+14*Math.sin(t*.00065+f.phase);
  const inside=x>rect.left&&x<rect.right&&f.y>=rect.top&&f.y<rect.bottom;
  if(inside&&index!==0)continue;
  cx.globalAlpha=(inside?.29:.48)*(.72+.28*Math.sin(t*.002+f.phase));cx.beginPath();cx.arc(x,f.y,f.r,0,Math.PI*2);cx.fill()
 }
 if(index===3){
  for(const p of confetti){
   p.y+=step*p.s;p.angle+=step*4;
   if(p.y<rect.top||p.y>rect.bottom)continue;
   cx.save();cx.translate(p.x+17*Math.sin(p.angle),p.y);cx.rotate(p.angle);cx.globalAlpha=.88*(1-(p.y-rect.top)/rect.height);
   cx.fillStyle=p.color;cx.fillRect(-3,-5,6,9*Math.sin(p.angle*1.4));cx.restore()
  }
 }
}
function run(){cancelAnimationFrame(request);resize();if(!motion.matches&&!document.hidden)request=requestAnimationFrame(snowfall)}
addEventListener('resize',resize);document.addEventListener('visibilitychange',run);motion.addEventListener('change',run);
const worldArt=$('#art-bg').cloneNode();worldArt.id='world';document.body.prepend(worldArt);
draw(0);run()
});
