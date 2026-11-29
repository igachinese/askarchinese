(() => {
  'use strict';
  const data = YCT_MOCK;
  const questions = data.parts.flatMap((part,i) => part.items.map(item=>({...item,part,partNumber:i+1})));
  const container = document.querySelector('#mock-view');
  const notice = document.querySelector('#mock-notice');
  const player = new Audio();
  const key = 'askar.yct1.full.v1';
  const slot = 30_000;
  const listeningTime = 20*slot;
  const transferTime = 3*60_000;
  const readingTime = 17*60_000;
  const heading = document.querySelector('#exam-flow');
  const phases = ['start','listen','check','read','result'];
  const newArt = new Set(data.newArt);
  const reused = {apple:'riddle-fair/apple.webp',rice:'team-studio/rice.webp',milk:'team-studio/milk.webp',water:'team-studio/water.webp'};
  let state = empty();
  let active;
  let playRequest = 0;
  let autoplayFailed = false;

  function empty() {
    return {phase:'start',mode:'timed',index:0,answers:Array(35).fill(null),played:Array(20).fill(false),listeningAt:0,deadline:0};
  }

  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && phases.includes(saved.phase) && ['timed','teacher'].includes(saved.mode) && Number.isInteger(saved.index) &&
        questions[saved.index] && saved.answers?.length===35 && saved.played?.length===20) state=saved;
  } catch {}

  function persist() {
    try { localStorage.setItem(key,JSON.stringify(state)); } catch {}
  }

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const zh = s => `<span class="zh" lang="zh-Hans">${esc(s)}</span>`;
  const py = s => `<span class="py" lang="zh-Latn">${esc(s)}</span>`;
  const letter = i => 'ABCDEF'[i];
  const button = (action,label,secondary=false,extra='') => `<button class="button${secondary?' secondary':''}" type="button" data-action="${action}" ${extra}>${esc(label)}</button>`;
  const audioUrl = index => `media/yct1-mock/audio/q${String(index+1).padStart(2,'0')}.mp3`;

  function language(q) {
    const pronunciations = q.pinyin.split('\n');
    return `<div class="language">${q.line.split('\n').map((line,i)=>zh(line)+py(pronunciations[i])).join('')}</div>`;
  }

  function pictureName(id) {
    if (id.startsWith('clock')) return `${id.slice(5)}:00`;
    if (id.startsWith('age')) return `Возраст ${id.slice(3)} лет`;
    if (id.startsWith('apples')) return `Яблок: ${id.slice(6)}`;
    return data.art[id];
  }

  function picture(id,cls='') {
    const alt = esc(pictureName(id));
    if (id.startsWith('clock')) {
      const hour = Number(id.slice(5));
      return `<span class="clock" aria-hidden="true"><b>12</b><b>3</b><b>6</b><b>9</b><i class="hour" style="transform:rotate(${hour*30}deg)"></i><i></i></span><span class="sr-only">${alt}</span>`;
    }
    if (id.startsWith('apples')) return `<span class="apple-count" role="img" aria-label="${alt}">${'🍎'.repeat(Number(id.slice(6)))}</span>`;
    if (id.startsWith('age')) return `<span class="age-card" role="img" aria-label="${alt}">${id.slice(3)}</span>`;
    const src = reused[id] || `${newArt.has(id)?'yct1-mock':'yct1-check'}/art/${id}.webp`;
    return `<img${cls?` class="${cls}"`:''} src="media/${src}" alt="${alt}" width="384" height="384">`;
  }

  function choiceValues(q) {
    return q.part.type==='match' ? ['Совпадает','Не совпадает'] : q.options || q.part.pool;
  }

  function answerName(q,i) {
    if (i===null || i===undefined) return '—';
    const raw = choiceValues(q)[i];
    if (q.part.type==='match') return raw;
    if (q.part.type==='pool-word') return `${letter(i)} · ${raw[0]}`;
    return `${letter(i)} · ${pictureName(raw)}`;
  }

  function usedChoice(q,n) {
    return q.part.pool ? state.answers.findIndex((value,i)=>i!==state.index && questions[i].part===q.part && value===n) : -1;
  }

  function options(q) {
    const type = q.part.type;
    return `<div class="options ${type==='match'?'match':q.part.pool?'pool':''}">${choiceValues(q).map((value,i)=>{
      const used=usedChoice(q,i);
      const item=type==='match' ? `<span aria-hidden="true">${i===0?'✓':'✗'}</span> ${esc(value)}` :
        `<span class="choice-id">${letter(i)}</span>${type==='pool-word'?zh(value[0])+py(value[1]):picture(value)}`;
      return `<button type="button" class="choice" data-choice="${i}" ${used>=0?'data-used="true" disabled':''} aria-pressed="${state.answers[state.index]===i}">${item}${used>=0?`<small class="used">Уже в №${used+1}</small>`:''}</button>`;
    }).join('')}</div>`;
  }

  function stopAudio() {
    playRequest++;
    player.pause();
    active?.button?.setAttribute('aria-pressed','false');
    active=undefined;
    notice.textContent='';
  }

  function updateAudio() {
    if (state.phase!=='listen') return;
    const controls=container.querySelector('#sound-controls');
    if (!controls) return;
    const playing=active?.index===state.index && !player.paused;
    if (playing) controls.textContent='Два предъявления звучат в одной записи.';
    else if (state.played[state.index]) controls.textContent='Запись прозвучала дважды.';
    else if (state.mode==='teacher' || autoplayFailed) {
      controls.innerHTML=`<button class="button secondary sound" data-action="question-sound" type="button" aria-pressed="false">Включить запись</button>`;
    } else controls.textContent='Запись запускается…';
  }

  async function play(src,index,button) {
    if (button && active?.button===button && !player.paused) { stopAudio(); return; }
    stopAudio();
    const request=playRequest;
    active={index,button};
    player.src=src;
    button?.setAttribute('aria-pressed','true');
    try {
      await player.play();
      if(request===playRequest) {
        autoplayFailed=false;
        updateAudio();
      }
    } catch {
      if(request===playRequest) {
        autoplayFailed=true;
        button?.setAttribute('aria-pressed','false');
        active=undefined;
        notice.textContent='Звук не запустился. Нажми кнопку ещё раз.';
        updateAudio();
      }
    }
  }

  function playQuestion() {
    if (state.phase!=='listen' || state.played[state.index] || active?.index===state.index) return;
    void play(audioUrl(state.index),state.index);
  }

  player.addEventListener('ended',()=>{
    const finished=active;
    active=undefined;
    finished?.button?.setAttribute('aria-pressed','false');
    if(state.phase==='listen' && finished?.index===state.index){
      state.played[state.index]=true;
      persist();
      updateAudio();
    }
  });
  window.addEventListener('pagehide',stopAudio);

  function intro() {
    return `<article class="hero"><img src="media/yct1-mock/art/cover.webp" alt="Панда у школьной парты" width="1280" height="720"><div class="hero-copy"><h2>Полный пробник</h2><p>20 заданий на слух и 15 на чтение. Выбери, как будешь проходить.</p><div class="actions">${button('start-timed','Начать с таймером')}${button('start-teacher','Начать с преподавателем',true)}${button('sound-test','Проверить звук',true,'aria-pressed="false"')}</div></div></article>`;
  }

  function sheet(first,end) {
    return `<div class="answer-sheet" aria-label="Номера заданий">${Array.from({length:end-first},(_,n)=>{
      const i=n+first;
      return `<button type="button" data-jump="${i}" data-done="${state.answers[i]!==null}" aria-label="Задание ${i+1}, ${state.answers[i]===null?'ответ не выбран':'ответ выбран'}" ${i===state.index?'aria-current="true"':''}>${i+1}</button>`;
    }).join('')}</div>`;
  }

  function exercise() {
    const q = questions[state.index];
    const isListen=state.phase==='listen';
    const isCheck=state.phase==='check';
    const timed=state.mode==='timed';
    const timer=timed?'<span class="timer" id="timer" aria-label="Осталось времени"></span>':'';
    const questionArt=q.art ? picture(q.art,'question-art') : '';
    const content=q.part.skill==='read'?language(q):'';
    const progress=(q.part.skill==='listen'?state.index:state.index-20)+1;
    const section=isCheck?'Проверка ответов':q.part.skill==='listen'?'Аудирование':'Чтение';
    const controls=isListen?'<div class="actions note" id="sound-controls"></div>':'';
    const below=isListen ? (timed?'<p class="note">Следующее задание прозвучит автоматически.</p>':button('next-listen',state.index===19?'К проверке ответов':'Следующее задание')) :
      [button('prev', 'Назад',true,` ${state.index===(isCheck?0:20)?'disabled':''}`),
       state.index===(isCheck?19:34)?button(isCheck?'begin-reading':'submit',isCheck?'К чтению':'Завершить пробник'):button('next','Дальше')].join('');
    return `<article class="panel"><div class="progress-line"><span>${section} · задание ${state.index+1} из 35</span>${timer}</div><progress value="${progress}" max="${q.part.skill==='listen'?20:15}" aria-label="Позиция в разделе"></progress>
      <p class="question-kicker">Часть ${q.partNumber<=4?q.partNumber:q.partNumber-4}</p><h2>${esc(q.part.title)}</h2><p>${esc(isCheck?'Проверь выбранные ответы. Звук уже закончился.':q.part.instructions)}</p>
      ${controls}${q.part.type==='pool-word'?`<div class="paired">${questionArt}${content}</div>`:questionArt+content}${options(q)}
      <div class="actions question-actions">${state.answers[state.index]!==null?button('clear','Снять ответ',true):''}${below}</div>
      ${isListen?'':sheet(isCheck?0:20,isCheck?20:35)}
      ${isCheck&&state.index!==19?`<div class="actions">${button('begin-reading','Перейти к чтению',true)}</div>`:''}
      ${state.phase==='read'&&state.index!==34?`<div class="actions">${button('submit','Завершить пробник',true)}</div>`:''}</article>`;
  }

  function results() {
    const counts = questions.reduce((totals,q,i)=>{
      const item=totals[q.part.skill];
      if(state.answers[i]===q.answer) item.correct++;
      if(state.answers[i]===null) item.blank++;
      return totals;
    }, {listen:{correct:0,blank:0},read:{correct:0,blank:0}});
    const n=counts.listen.correct+counts.read.correct;
    const byPart=data.parts.map((part,index)=>{
      const correct=part.items.filter((q,i)=>state.answers[index*5+i]===q.answer).length;
      return `<li><span>${part.skill==='listen'?'Слух':'Чтение'} · ${esc(part.title)}</span><strong>${correct} / 5</strong></li>`;
    }).join('');
    const review=questions.map((q,i)=>{
      const answer=state.answers[i];
      const verdict=answer===null?'Пропуск':answer===q.answer?'Верно':'Ошибка';
      const transcript=(q.lines || q.line.split('\n')).map(zh).join('');
      return `<div class="review-item"><p><strong>№ ${i+1} · ${verdict}</strong></p><div>${transcript}</div><p>Выбор: ${esc(answerName(q,answer))}. Ответ: ${esc(answerName(q,q.answer))}.</p><p>${esc(q.explanation)}</p>${q.part.skill==='listen'?`<button class="button secondary sound" type="button" data-review-audio="${i}" aria-pressed="false">Переслушать</button>`:''}</div>`;
    }).join('');
    return `<article class="panel"><h2>Итоги пробника</h2><div class="scores"><div class="score"><strong>${counts.listen.correct} / 20</strong>Аудирование · ${counts.listen.blank} без ответа</div><div class="score"><strong>${counts.read.correct} / 15</strong>Чтение · ${counts.read.blank} без ответа</div><div class="score"><strong>${n} / 35</strong>Всего верных</div></div>
      <p class="note">Режим: ${state.mode==='timed'?'с таймером':'с преподавателем'}. Это результат авторского пробника в верных ответах.</p>
      <ul class="score-list" aria-label="По частям">${byPart}</ul><details class="teacher-note"><summary>Ответы и разбор</summary>${review}</details>
      <div class="actions">${button('reset','Начать новый проход',true)}<a class="button secondary" href="yct1-check.html#bank">Повторить слова</a></div></article>`;
  }

  function render(focus=false) {
    const tab = heading.querySelector(`[data-phase=${state.phase}]`);
    for(const label of heading.children) {
      if(label===tab) label.setAttribute('aria-current','step');
      else label.removeAttribute('aria-current');
    }
    heading.scrollLeft += tab.getBoundingClientRect().left-heading.getBoundingClientRect().left-(heading.clientWidth-tab.offsetWidth)/2;
    container.innerHTML = state.phase==='start'?intro():state.phase==='result'?results():exercise();
    updateAudio(); updateClock();
    if(focus) {
      const h2=container.querySelector('h2'); h2.tabIndex=-1; h2.focus({preventScroll:true}); window.scrollTo(0,0);
    }
  }

  function updateClock() {
    const clock=container.querySelector('#timer');
    if(!clock) return;
    const end=state.phase==='listen'?state.listeningAt+(state.index+1)*slot:state.deadline;
    const remaining=Math.max(0,Math.ceil((end-Date.now())/1000));
    const value=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;
    if(clock.textContent!==value) clock.textContent=value;
    clock.dataset.soon=String(remaining<=10);
  }

  function change(phase,index,deadline=0,focus=true) {
    stopAudio();
    state.phase=phase;state.index=index;state.deadline=deadline;autoplayFailed=false;
    persist();render(focus);
    if(phase==='listen' && state.mode==='timed') playQuestion();
  }

  function finish() {
    const modal=document.querySelector('#submit-dialog');
    if(modal.open) modal.close();
    change('result',state.index);
  }

  function sync() {
    if(state.mode!=='timed' || !['listen','check','read'].includes(state.phase)) return;
    const now=Date.now();
    if(state.phase==='listen') {
      const end=state.listeningAt+listeningTime;
      if(now>=end) change('check',0,end+transferTime);
      else {
        const scheduled=Math.max(0,Math.floor((now-state.listeningAt)/slot));
        if(scheduled>state.index) change('listen',scheduled);
      }
    }
    if(state.phase==='check' && now>=state.deadline) change('read',20,state.deadline+readingTime);
    if(state.phase==='read' && now>=state.deadline) finish();
    updateClock();
  }

  function select(i) {
    if(!['listen','check','read'].includes(state.phase)) return;
    const q=questions[state.index];
    if(i!==null && (i<0 || i>=choiceValues(q).length || usedChoice(q,i)>=0)) return;
    state.answers[state.index]=i;
    persist();render();
    container.querySelector(i===null?'[data-choice="0"]':`[data-choice="${i}"]`)?.focus({preventScroll:true});
  }

  container.addEventListener('click',event=>{
    const target=event.target.closest('button');
    if(!target) return;
    if(target.dataset.choice!==undefined) {select(Number(target.dataset.choice));return;}
    if(target.dataset.jump!==undefined && ['read','check'].includes(state.phase)) {
      change(state.phase,Number(target.dataset.jump),state.deadline);return;
    }
    if(target.dataset.reviewAudio!==undefined) {void play(audioUrl(Number(target.dataset.reviewAudio)),undefined,target);return;}
    const action=target.dataset.action;
    if(action==='sound-test') void play('media/yct1-check/audio/w69.mp3',undefined,target);
    if(action==='start-timed'||action==='start-teacher') {
      state=empty(); state.mode=action==='start-timed'?'timed':'teacher';state.listeningAt=Date.now();change('listen',0);
    }
    if(action==='question-sound') playQuestion();
    if(action==='clear') select(null);
    if(action==='next-listen'&&state.phase==='listen'&&state.mode==='teacher') {
      if(state.index<19) change('listen',state.index+1);
      else change('check',0);
    }
    if(action==='begin-reading'&&state.phase==='check') change('read',20,Date.now()+readingTime);
    if((action==='prev'||action==='next')&&['check','read'].includes(state.phase)) {
      const first=state.phase==='check'?0:20;
      const last=state.phase==='check'?19:34;
      change(state.phase,Math.max(first,Math.min(last,state.index+(action==='prev'?-1:1))),state.deadline);
    }
    if(action==='submit'&&state.phase==='read') {
      const blanks=state.answers.filter(answer=>answer===null).length;
      document.querySelector('#submit-message').textContent=blanks?`Без ответа: ${blanks} из 35. Можно вернуться к чтению или завершить.`:'Все 35 ответов отмечены. Показать результат?';
      document.querySelector('#submit-dialog').showModal();
    }
    if(action==='reset'&&state.phase==='result') document.querySelector('#reset-dialog').showModal();
  });

  document.addEventListener('click',event=>{
    const control=event.target.closest('[data-dialog]');
    if(!control) return;
    control.closest('dialog').close();
    if(control.dataset.dialog==='submit') finish();
    if(control.dataset.dialog==='reset') {state=empty();change('start',0);}
  });
  document.querySelector('#open-guide').addEventListener('click',()=>document.querySelector('#guide').showModal());
  render();sync();
  if(state.phase==='listen'&&state.mode==='timed') playQuestion();
  window.setInterval(sync,250);
})();
