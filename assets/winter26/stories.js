'use strict';
const $ = q => document.querySelector(q);
const stage = $('#stage');
const show = $('#show');
const dialog = $('#detail');
const base = 'assets/winter26/';
// In the compact travel copy only, the files are small, offline previews.
const asset = name => window.winterPocket?.[name] || base + name;
const S = SEASON;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const lessonLabel = S.lessons === 31 ? 'урок' : 'уроков';
const art = ['captain','globe','crab','','','','panda','globe',''];
const labels = ['Обложка','Год в цифрах','Словарик','Твои жанры','Звёздные моменты','Карта тем','Баттл с Пандой','Новый сезон','Открытка'];
const fragments = {
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  prev:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 4q8 8 0 16"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  star:'<path fill="currentColor" stroke="none" d="M12 0C13 9 15 11 24 12 15 13 13 15 12 24 11 15 9 13 0 12 9 11 11 9 12 0"/>',
  trophy:'<path d="M6 3h12v5c0 11-12 11-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 5v4m-5 0h10"/>',
  gift:'<path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C1 8 5-3 12 8 19-3 23 8 12 8Z"/>',
  ball:'<circle cx="12" cy="12" r="10"/><path d="M12 7l5 4-2 5H9l-2-5ZM12 7V2m5 9 5-1m-7 6 3 4m-9-4-3 4m1-9-5-1"/>',
  mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 8v3"/>',
  print:'<path d="M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v8H6zM17 11h1"/>',
  chess:'<path d="M5 21h14l-2-4H7zM7 17l3-9h4l3 9M9 8h6M12 2v5M9 4h6"/>',
  heart:'<path d="M12 21 3 12C-3 5 7 0 12 7c5-7 15-2 9 5Z"/>'
};
function icon(id){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">'+fragments[id]+'</svg>'}
const star = icon('star');
const button = (action,html,style='',attrs='') => '<button data-action="'+action+'" class="'+style+'" '+attrs+'>'+html+'</button>';
const zh = ([z,p,r]) => '<span class="zh"><strong lang="zh-Hans">'+z+'</strong><span>'+p+'</span><small>('+r+')</small></span>';
const count = (n,end='') => '<b class="value"><span data-count="'+n+'">'+n+'</span>'+end+'</b>';
const intro = text => '<div class="overline">'+star+text+'</div>';
const two = text => String(text).padStart(2,'0');
const action = (id,name,ico='plus') => button(id,icon(ico)+name,'outline more');
const jump = icon('arrow');
const stat = (n,end,label) => '<div>'+count(n,end)+'<span>'+label+'</span></div>';
const posterURL = asset('poster-'+S.lessons+'.png');
const saveName = 'Askar-FC-2026.png';
let saveURL = posterURL;
if (window.winterPocket) {
  const img = new Image();
  img.onload = ()=>{
    const poster=document.createElement('canvas');
    poster.width=img.naturalWidth;
    poster.height=img.naturalHeight;
    poster.getContext('2d').drawImage(img,0,0);
    poster.toBlob(blob=>{
      if(!blob)return;
      saveURL=URL.createObjectURL(blob);
      if($('a[download]'))$('a[download]').href=saveURL;
    }, 'image/png');
  };
  img.src=posterURL;
}
const wordChip = (item,i) => button('word:'+i,zh(item.word)+(item.clip?icon('sound'):''),'word');
const views = [
  () => `<div class="copy cover">
    <div class="dedication">${star} Капитану №40 ${star}</div>
    <h1>Твой китайский <span class="year">2026</span></h1>
    <div class="name">${zh(captain)}</div>
    ${button('next','Открыть итоги года '+jump,'gold launch')}
  </div>`,
  () => `<div class="copy numbers">
    ${intro('3 мая — декабрь')}<h2>Вот это <em>сезон!</em></h2>
    <div class="stats">
      ${stat(S.lessons,'',lessonLabel+' с Игорем')}
      ${stat(S.hours,'+','часов практики')}
      ${stat(S.months,'','месяцев вместе')}
      ${stat(S.quests,'+','игр и квестов')}
    </div>
    <p>Больше 1 200 минут ты говорил по-китайски, разгадывал загадки и играл в футбол.</p>
    ${action('games','Вспомнить игры','ball')}
  </div>`,
  () => `<div class="copy words">
    ${intro('Личный словарь')}<h2>${count(S.words)} слов <br>в тренажёре</h2>
    <p>В словарике ${S.dictionary} записей. Из них <b>${S.personal} слов</b> ты сам попросил добавить или придумал на уроках!</p>
    <div class="wordgrid">${sayings.map(wordChip).join('')}</div>
    <div class="hint">Нажми на слово, чтобы вспомнить его историю.</div>
    ${button('trainer',S.topics+' тема · '+S.sentences+' предложений · '+S.traps+' ловушек '+jump,'textlink')}
  </div>`,
  () => `<div class="wide genres">
    <div>${intro('Личный хит-парад')}<h2>Твои <em>4</em><br> любимых<br> жанра</h2><p>Как краб попал в один список с футболом? Открывай строчки!</p></div>
    <div class="ranking">${genres.map(([name],i)=>button('genre:'+i,'<span class="rank">'+two(i+1)+'</span><span class="genre">'+name+'<span class="track"><i style="--pct:'+(100-16*i)+'%"></i></span></span>'+icon('plus'),'rankrow')).join('')}</div>
  </div>`,
  () => `<div class="wide moments">
    <div>${intro('С мая по декабрь')}<h2>Пять звёздных <em>моментов</em></h2>
    <p>Помнишь, как ты увидел ворота дома и сам сказал…</p>
    <div class="quote">${zh(home)}</div></div>
    <div class="timeline">${moments.map(([date,title],i)=>button('moment:'+i,'<i>'+star+'</i><span><small>'+date+'</small>'+title+'</span>'+jump,'memory')).join('')}</div>
  </div>`,
  () => `<div class="center syllabus">
    ${intro('Твоя карта китайского')}<h2><em>8</em> тем пройдено, ещё <em>2</em> начаты</h2>
    <p>Что ты уже можешь сказать? Открой любую тему.</p>
    <div class="doors">${topics.map(([title],i)=>button('topic:'+i,'<span>'+two(i+1)+'</span><b>'+title+'</b><small>'+(i<8?'✓ Пройдено':'Начали')+'</small>',i<8?'door':'door start')).join('')}</div>
  </div>`,
  () => `<div class="copy panda">
    ${intro('Аскар против Панды')}<h2 class="match" aria-label="Счёт два ноль">${count(2)}<i>:</i>0</h2>
    <h3>Ты выиграл баттл года!</h3>
    <p>А в серии пенальти — <b>6 : 0</b>. Вот это удар, капитан!</p>
    <div class="stance">${zh(horse)}<b>13 сек.</b></div>
    ${button('cheer',icon('ball')+' Зажечь шесть мячей','gold')}<div class="balls" aria-hidden="true">${icon('ball').repeat(6)}</div>
  </div>`,
  () => `<div class="missions center">
    ${intro('Планы клуба · 2027')}<h2>Дальше — <em>9 миссий</em></h2>
    <p>Нажми на миссию. Впереди путь к YCT 1!</p>
    <div class="map">${plans.map(([title],i)=>button('plan:'+i,'<b>'+(i+1)+'</b><span>'+title+'</span>','mission')).join('')}</div>
    ${action('voice','Секретный челлендж','mic')}
  </div>`,
  () => `<div class="wide finale">
    <button class="poster" data-action="poster" aria-label="Увеличить открытку"><img alt="Открытка для капитана №40. Итоги 2026 года" src="${posterURL}"></button>
    <div class="letter">${intro('Тебе от Игоря')}<h2>С Новым годом,<br> <em>Аскар!</em></h2>
      <p>В сентябре ты сам сказал про ворота. А в декабре уже решал, кого брать в команду! Желаю тебе новых голов и таких же смелых идей.</p>
      <p>Жду нашей встречи в новом году, капитан!</p>
      <div class="wishes">${zh(wishes)}${zh(cheer)}</div>
      <div class="actions"><a class="gold" href="${saveURL}" download="${saveName}">${icon('down')} Сохранить открытку</a>${button('print',icon('print'),'outline','aria-label="Распечатать открытку" title="Печать"')}</div>
      <a class="textlink" href="index.html">Вернуться в кабинет ${jump}</a>
    </div>
  </div>`
];
let index = 0;
let sound = false;
let start = null;
const voice = new Audio();
const crowd = new Audio(asset('goal.mp3'));
crowd.volume = .45;
let anim = 0;
let cheerTimer = 0;
let opener;
const nav = $('#progress');
nav.innerHTML = labels.map((text,i)=>button('goto:'+i,'<span></span>','step','aria-label="'+(i+1)+'. '+text+'"')).join('');
$('#print').src = posterURL;
$('#sound').innerHTML = icon('mute');
$('#prev').innerHTML = icon('prev')+' Назад';
$('#next').innerHTML = 'Дальше '+jump;
$('#again').innerHTML = icon('prev')+' С начала';
function audioOf(clip){
  if(!clip) return;
  voice.src = asset(clip+'.mp3');
  voice.play().catch(()=>{});
}
function goal(){
  if(!sound) return;
  crowd.currentTime=0;
  crowd.play().catch(()=>{});
}
function showMore(title,info,terms=[],tail=''){
  opener = document.activeElement;
  $('#details').innerHTML = '<h2 id="modalName">'+title+'</h2>'+(info?'<p>'+info+'</p>':'')+
    (terms.length?'<div class="examples">'+terms.map(zh).join('')+'</div>':'')+tail;
  dialog.querySelectorAll('.zh').forEach(el=>{
    el.classList.toggle('long',el.firstChild.textContent.length>=5 || el.lastChild.textContent.length>23);
  });
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function closeMore(){
  if(!dialog.open)return;
  dialog.close();
}
dialog.onclose = () => {
  voice.pause();
  if(opener?.isConnected) opener.focus({preventScroll:true});
};
function animateNumbers(){
  cancelAnimationFrame(anim);
  const counters = [...stage.querySelectorAll('[data-count]')];
  if(!counters.length || reduced.matches)return;
  counters.forEach(el=>{el.style.display="inline-block";el.style.minWidth=el.getBoundingClientRect().width+"px";el.style.textAlign="center"});
  const epoch=performance.now();
  function frame(t){
    const frac = Math.min(1,Math.max(0,(t-epoch)/880));
    counters.forEach(el=>{el.textContent=Math.round(+el.dataset.count*(1-(1-frac)**3))});
    if(frac<1) anim=requestAnimationFrame(frame);
    else counters.forEach(el=>{el.style.minWidth=''})
  }
  anim=requestAnimationFrame(frame);
}
function visit(n){
  if(n<0||n>=views.length)return;
  clearTimeout(cheerTimer);
  voice.pause();
  crowd.pause();
  const backwards = n<index;
  index = n;
  show.dataset.story = n+1;
  $('#backdrop').style.backgroundImage = art[n] ? 'url("' + asset(art[n]+'.webp') + '")' : 'none';
  $('#count').textContent=two(n+1)+' / 09';
  [...nav.children].forEach((el,j)=>{
    el.classList.toggle('filled',j<=n);
    if(j===n) el.setAttribute('aria-current','step');
    else el.removeAttribute('aria-current');
  });
  $('#prev').hidden = !n;
  $('#next').hidden = !n||n===8;
  $('#again').hidden = n!==8;
  stage.innerHTML = views[n]();
  stage.style.setProperty('--shift',backwards?'-22px':'22px');
  if(n===8){
    goal();
    burst(100);
    // Browser file URLs may navigate to the image instead of downloading it.
    if(location.protocol==='file:' && !window.winterPocket){
      $('a[download]').onclick=ev=>{
        ev.preventDefault();
        showMore('Сохранить открытку','На телефоне удерживайте картинку и выберите сохранение. На компьютере нажмите на неё правой кнопкой и выберите «Сохранить картинку как…».',[],
          '<img alt="Открытка Аскар FC" src="'+posterURL+'"><a href="'+posterURL+'" target="_blank" rel="noopener" class="outline">Открыть PNG целиком</a>');
      };
    }
  }
  animateNumbers();
  window.scrollTo(0,0);
}
function act(key){
  const [kind,p] = key.split(':');
  const i=Number(p);
  switch(kind){
    case 'goto': return visit(i);
    case 'next': return visit(index+1);
    case 'word':{
      const data=sayings[i];
      showMore(data.name,data.note,[data.word,...data.more],data.clip?button('listen:'+data.clip,icon('sound')+' Послушать слово','outline'):'');
      if(sound)audioOf(data.clip);
      return;
    }
    case 'listen': return audioOf(p);
    case 'genre': return showMore(...genres[i]);
    case 'moment': return showMore(moments[i][1],moments[i][0]+'. '+moments[i][2],moments[i][3]);
    case 'topic': return showMore(...topics[i]);
    case 'plan': return showMore(...plans[i]);
    case 'voice': return showMore('Узнаешь свой голос?','Запишем две твои фразы. Через несколько уроков скажем их ещё раз и послушаем обе записи. Интересно, что станет легче? А ещё нас ждут распорядок дня, транспорт, цвета, одежда и части тела.',[phrase,['我要喝茶。','Wǒ yào hē chá.','Я хочу пить чай.']]);
    case 'games': return showMore('Игры для капитана','Вот несколько игр, которые я сделал специально для тебя. А ещё у тебя есть два игровых листа на бумаге.',[], '<ul>'+games.map(g=>'<li>'+g+'</li>').join('')+'</ul>');
    case 'trainer': return showMore('В твоём тренажёре',S.words+' разных слов, '+S.topics+' тема, '+S.sentences+' предложений и '+S.traps+' ловушек. 29 ноября ты разгадал все четыре загадки под фонариками. Вспомни ответы!',[['苹果','píngguǒ','яблоко'],crab,['大象','dàxiàng','слон'],keeper]);
    case 'cheer':{
      const balls=$('.balls');
      balls.classList.remove('lit');
      void balls.offsetWidth;
      balls.classList.add('lit');
      clearTimeout(cheerTimer);
      cheerTimer=setTimeout(()=>{goal();burst(65)},reduced.matches?0:900);
      return;
    }
    case 'poster': return showMore('Твоя открытка','',[],'<img alt="Открытка Аскар FC" src="'+posterURL+'">');
    case 'print': return window.print();
  }
}
$('#sound').onclick=()=>{
  sound=!sound;
  $('#sound').innerHTML=icon(sound?'sound':'mute');
  $('#sound').setAttribute('aria-pressed',String(sound));
  $('#sound').setAttribute('aria-label',sound?'Выключить звуки':'Включить звуки');
  if(!sound){voice.pause();crowd.pause()}
};
$('#brand').onclick=$('#again').onclick=()=>visit(0);
$('#next').onclick=()=>visit(index+1);
$('#prev').onclick=()=>visit(index-1);
$('#close').onclick=$('#done').onclick=closeMore;
dialog.addEventListener('click',e=>{
  if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeMore()}
});
document.addEventListener('keydown',e=>{
  if(dialog.open || e.ctrlKey || e.altKey || e.metaKey || e.repeat)return;
  if(e.key==='ArrowRight')visit(index+1);
  if(e.key==='ArrowLeft')visit(index-1);
  if(e.key==='Home')visit(0);
  if(e.key==='End')visit(8);
});
let suppressUntil = 0;
document.addEventListener('click',e=>{
  if(performance.now()<suppressUntil){e.preventDefault();return}
  const hit = e.target.closest('[data-action]');
  if(hit){act(hit.dataset.action);return}
  if(dialog.open || e.target.closest('button, a, nav, header, footer, dialog') || window.getSelection()?.toString())return;
  if(show.contains(e.target))visit(index+((index>0&&e.clientX<innerWidth*.30)?-1:1));
});
show.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button || dialog.open)return;
  suppressUntil=0;
  start={x:e.clientX,y:e.clientY,id:e.pointerId};
});
window.addEventListener('pointercancel',()=>{start=null});
window.addEventListener('pointerup',e=>{
  if(!start||start.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  start=null;
  if(Math.abs(dx)<44||Math.abs(dx)<Math.abs(dy)*1.3)return;
  suppressUntil=performance.now()+340;
  visit(index+(dx<0?1:-1));
});

// Медленный снег на прозрачном слое. При уменьшенном движении остаются неподвижные искры.
const sky=$('#flakes'),ctx=sky.getContext('2d');
let flakes=[],sparks=[],tick=0,w=0,h=0;
function burst(n){
  if(reduced.matches)return;
  sparks=Array.from({length:n},()=>({x:Math.random()*w,y:-Math.random()*h*.6,v:1.6+Math.random()*3,r:2+Math.random()*4,t:Math.random()*6}));
}
function winter(){
  w=innerWidth;h=innerHeight;
  const scale=Math.min(2,window.devicePixelRatio||1);
  sky.width=w*scale;sky.height=h*scale;
  ctx.setTransform(scale,0,0,scale,0,0);
  flakes=Array.from({length:Math.min(175,Math.ceil(w*h/4800))},(_,j)=>({x:Math.random()*w,y:Math.random()*h,r:j%11===0?3+Math.random()*3:Math.random()*1.7+.3,v:.14+Math.random()*.38,t:Math.random()*6}));
  cancelAnimationFrame(tick);
  snow(performance.now());
}
let last=0;
function snow(t){
  const dt=reduced.matches?0:Math.min(2.5,(t-last)/16.67);
  last=t;
  ctx.clearRect(0,0,w,h);
  flakes.forEach((f,j)=>{
    f.y=(f.y+dt*f.v)%h;
    const x=f.x+Math.sin(t/1900+f.t)*12;
    ctx.fillStyle=j%3?'#fff5df':'#ffce73';
    ctx.globalAlpha=.4+.2*Math.sin(f.t+t/1300);
    ctx.beginPath();
    if(j%11===0){
      for(let k=0;k<8;k++){let a=k*Math.PI/4,r=k%2?f.r*.23:f.r;ctx.lineTo(x+r*Math.cos(a),f.y+r*Math.sin(a))}
    }else ctx.arc(x,f.y,f.r,0,Math.PI*2);
    ctx.fill();
  });
  if(!reduced.matches){
    ctx.globalAlpha=.9;
    sparks=sparks.filter(f=>f.y<h+10);
    sparks.forEach((f,j)=>{
      f.y+=f.v*dt; f.t+=.04*dt;
      ctx.fillStyle=['#a0f4d6','#ffc95a','#fff2c2'][j%3];
      ctx.save();ctx.translate(f.x+25*Math.sin(f.t),f.y);ctx.rotate(f.t);
      ctx.fillRect(-f.r,0,f.r*1.6,f.r*.8);ctx.restore();
    });
    tick=requestAnimationFrame(snow);
  }
}
window.addEventListener('resize',winter);
reduced.addEventListener('change',winter);
winter();
visit(0);

// Lights along two hanging cords. Only the bulbs slowly change brightness.
function garland(){
  let bulbs='';
  for(let i=0;i<31;i++){
    const x=18+i*24.8;
    const y=5+51*Math.sin(Math.PI*x/780);
    const tint=['#ffdc82','#9eeddf','#fff3c6'][i%3];
    bulbs+='<g transform="translate('+x+' '+y+')" class="bulb" style="animation-delay:-'+(i%8)*.46+'s"><path d="M0 -3V5" stroke="#998052" stroke-width="2"/><circle cy="7" r="13" fill="url(#aura)"/><ellipse cy="7" rx="2.9" ry="4.3" fill="'+tint+'"/></g>';
  }
  $('#backdrop').insertAdjacentHTML('afterend','<svg aria-hidden="true" id="lights" viewBox="0 0 780 115" preserveAspectRatio="none"><defs><radialGradient id="aura"><stop stop-color="#ffce71" stop-opacity=".6"/><stop offset="1" stop-color="#ffce71" stop-opacity="0"/></radialGradient></defs><path d="M0 5C260 73 520 73 780 5" stroke="#ad8b59" stroke-width="1" fill="none"/>'+bulbs+'</svg>');
}
garland();
