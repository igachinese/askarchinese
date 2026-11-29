(() => {
  'use strict';
  const data = YCT_DATA;
  const view = document.querySelector('#view');
  const notice = document.querySelector('#audio-status');
  const tabs = [...document.querySelectorAll('[data-page]')];
  const pages = tabs.map(tab=>tab.dataset.page);
  const key = 'askar.yct1.diagnostic.v1';
  const audio = new Audio();
  const atlas = 'media/yct1-check/';
  const sharedArt = {rice:'team-studio/rice.webp',milk:'team-studio/milk.webp',water:'team-studio/water.webp',apple:'riddle-fair/apple.webp'};
  const exam = {listening:data.listening,reading:data.reading};
  const labels = {listening:'На слух',reading:'Чтение',oral:'Устно'};
  const wordMarks = {alone:'Сам',help:'С опорой',again:'Повторить'};
  const state = {answers:{},plays:{},oral:{},bank:{}};
  let page;
  let current = 0;
  let selected;
  let bankGroup = 0;
  let bankIndex = 0;
  let bankMode = 'hear';
  let revealed = false;
  let playback;
  let playRequest = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    for (const part of Object.keys(state)) {
      if (saved[part] && typeof saved[part] === 'object') state[part] = saved[part];
    }
  } catch {}

  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); return true; } catch { return false; }
  }

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const zh = (line) => `<span class="zh" lang="zh-Hans">${esc(line)}</span>`;
  const py = (line) => `<span class="py" lang="zh-Latn">${esc(line)}</span>`;
  const speaker = (id,label='Послушать',limited=false) => `<button class="button secondary sound" type="button" data-audio="${id}"${limited?' data-limited aria-describedby="plays-left"':''} aria-pressed="false">${esc(label)}</button>`;
  const button = (action,label,muted=false) => `<button class="button${muted?' secondary':''}" type="button" data-action="${action}">${esc(label)}</button>`;
  const known = (obj,id) => Object.hasOwn(obj,id);

  function art(id,className='') {
    if (!id) return '';
    if (id.startsWith('clock')) {
      const hour = Number(id.slice(5));
      return `<span class="clock" aria-hidden="true"><b>12</b><b>3</b><b>6</b><b>9</b><i class="hour" style="transform:rotate(${hour*30}deg)"></i><i></i></span>`;
    }
    if (/^n\d+$/.test(id)) return `<span class="digit" aria-hidden="true">${id.slice(1)}</span>`;
    const src = sharedArt[id] ? 'media/'+sharedArt[id] : `${atlas}art/${id}.webp`;
    return `<img${className?` class="${className}"`:''} src="${src}" alt="${esc(data.scenes[id])}" width="384" height="384">`;
  }

  const caption = (id) => Array.isArray(id) ? id[0] : id.startsWith('clock') ? `${id.slice(5)}:00` : data.scenes[id];
  function choice(option,index) {
    const visual = Array.isArray(option) ? zh(option[0])+py(option[1]) : art(option);
    const alt = typeof option==='string' && option.startsWith('clock') ? `<span class="sr-only">${esc(caption(option))}</span>` : '';
    return `<button class="choice" type="button" data-option="${index}" aria-pressed="false">${visual}${alt}</button>`;
  }

  function stopAudio() {
    playRequest++;
    audio.pause();
    playback?.setAttribute('aria-pressed','false');
    playback = undefined;
    notice.textContent = '';
  }

  function updatePlayer(id) {
    const details = view.querySelector('#plays-left');
    const button = view.querySelector('[data-limited]');
    if (!button || button.dataset.audio !== id) return;
    const remaining = Math.max(0,2-(state.plays[id]||0));
    details.textContent = remaining ? `Прослушиваний осталось: ${remaining}` : 'Оба прослушивания использованы';
    button.disabled = remaining === 0 || !audio.paused;
    const confirm = view.querySelector('[data-action="confirm"]');
    if (confirm) confirm.disabled = selected === undefined || remaining === 2;
  }

  async function play(target) {
    const id = target.dataset.audio;
    const limited = target.hasAttribute('data-limited');
    if (limited && (state.plays[id]||0)>=2) return;
    if (playback === target && !audio.paused) { if (!limited) stopAudio(); return; }
    stopAudio();
    const request = playRequest;
    playback = target;
    audio.src = `${atlas}audio/${id}.mp3`;
    target.setAttribute('aria-pressed','true');
    if (limited) target.disabled = true;
    try {
      await audio.play();
      if (request !== playRequest) return;
      if (limited) {
        state.plays[id] = (state.plays[id] || 0) + 1;
        save();
        updatePlayer(id);
      }
    } catch {
      if (request !== playRequest) return;
      notice.textContent = 'Запись не открылась. Попробуй ещё раз.';
      target.disabled = false;
      target.setAttribute('aria-pressed','false');
    }
  }

  audio.addEventListener('ended',()=>{
    const target=playback;
    if (!target) return;
    target.setAttribute('aria-pressed','false');
    if (target.hasAttribute('data-limited')) updatePlayer(target.dataset.audio);
    playback=undefined;
  });
  window.addEventListener('pagehide',stopAudio);

  function intro() {
    return `<article class="hero"><img src="${atlas}art/cover.webp" alt="Панда с картой у школы" width="1280" height="720"><div class="hero-copy"><h2>Помоги панде найти картинки</h2><p>Начни со слов. Когда закончишь, можно пройти короткую проверку или полный пробник.</p><div class="actions"><a class="button" href="#bank">Начать проверку слов</a><a class="button secondary" href="#listening">Короткая проверка</a><a class="button secondary" href="yct1-mock.html">Полный пробник</a></div></div></article>`;
  }

  function exercise(kind) {
    const list = exam[kind];
    const item = list[current];
    if (!item) {
      const follow = kind==='listening' ? 'reading' : 'oral';
      return `<article class="panel"><h2>Этап пройден</h2><p>Можно отдохнуть или перейти дальше.</p><div class="actions"><a class="button" href="#${follow}">${labels[follow]}</a><a class="button secondary" href="#results">Посмотреть итог</a></div></article>`;
    }
    const listening = kind==='listening';
    return `<article class="panel"><div class="progress-line"><span>${labels[kind]}</span><span>${current+1} из ${list.length}</span></div><progress value="${current+1}" max="${list.length}" aria-label="Задание в блоке"></progress>
      <h2>${esc(item.ask)}</h2>${listening ? `<div class="actions">${speaker(item.clip,'Включить запись',true)}<span class="note" id="plays-left"></span></div>` : `<div class="language">${zh(item.text)}${py(item.pinyin)}</div>`}
      <div class="options">${item.options.map(choice).join('')}</div>
      <div class="action-line">${button('skip','Пропустить',true)}<button class="button" data-action="confirm" type="button" disabled>Подтвердить</button></div></article>`;
  }

  function oral() {
    const item = data.oral[current];
    if (!item) return `<article class="panel"><h2>Устная часть закончена</h2><div class="actions"><a class="button" href="#results">Посмотреть итог</a></div></article>`;
    return `<article class="panel"><div class="progress-line"><span>Устно</span><span>${current+1} из ${data.oral.length}</span></div><h2>${esc(item.ask)}</h2>
      ${item.clip ? `<div class="actions">${speaker(item.clip,'Включить реплику')}</div>` : art(item.art,'list-art')}
      <details class="teacher-note"><summary>Критерий для преподавателя</summary><p>${zh(item.model)}</p><p>${esc(item.criterion)}</p></details>
      <div class="actions">${button('oral-alone','Ответил сам')}${button('oral-help','С опорой',true)}${button('oral-skip','Пока пропустить',true)}</div></article>`;
  }

  function summary(list) {
    const done = list.filter(item=>known(state.answers,item.clip));
    return {done:done.length, correct:done.filter(item=>state.answers[item.clip]===item.answer).length, skipped:done.filter(item=>state.answers[item.clip]===null).length};
  }

  function wordResults() {
    const marks = {...wordMarks,unchecked:'Ещё не проверено'};
    return `<article class="panel"><h2>Что получилось со словами</h2><p>Отметки на слух и в чтении считаются отдельно.</p><div class="word-results">${Object.entries({hear:'На слух',read:'В чтении'}).map(([mode,title])=>{
      const groups = Object.fromEntries(Object.keys(marks).map(mark=>[mark,[]]));
      data.words.forEach((entry,index)=>{
        const mark = state.bank[index]?.[mode];
        groups[known(wordMarks,mark)?mark:'unchecked'].push(entry);
      });
      return `<section aria-label="${title}"><h3>${title}</h3>${Object.entries(groups).map(([mark,words])=>words.length ?
        `<details class="word-result-group" data-mode="${mode}" data-mark="${mark}"><summary>${marks[mark]} · ${words.length}</summary><ul>${words.map(([word,pinyin,meaning])=>`<li><span lang="zh-Hans">${esc(word)}</span> <span lang="zh-Latn">${esc(pinyin)}</span> · ${esc(meaning)}</li>`).join('')}</ul></details>` :
        `<p class="note word-result-group" data-mode="${mode}" data-mark="${mark}">${marks[mark]} · 0</p>`).join('')}</section>`;
    }).join('')}</div><div class="actions"><a class="button" href="#bank">К проверке слов</a></div></article>`;
  }

  function results() {
    const l = summary(data.listening);
    const r = summary(data.reading);
    const spoken = Object.values(state.oral).filter(value=>value==='alone').length;
    const assisted = Object.values(state.oral).filter(value=>value==='help').length;
    const complete = l.done===5 && r.done===5;
    const next = !complete ? 'Заверши оба коротких блока. Затем можно решить, с чего продолжить.' :
      l.correct>=4 && r.correct>=4 ? 'Хороший результат для короткой проверки. Теперь можно попробовать полный пробник YCT 1.' :
      'Повторите слова из пропусков и ошибок. Затем дайте новые примеры с теми же словами.';
    const details = [...data.listening,...data.reading].filter(item=>known(state.answers,item.clip)).map(item=>{
      const marked = state.answers[item.clip];
      const verdict = marked === null ? 'Пропуск' : marked === item.answer ? 'Верно' : 'Ошибка';
      const picked = marked === null ? '—' : caption(item.options[marked]);
      return `<div class="review-item"><p><strong>${esc(verdict)}</strong> · ${esc(item.ask)}</p>${zh(item.text)}${item.pinyin?py(item.pinyin):''}<p>Выбор: ${esc(picked)}. Ответ: ${esc(caption(item.options[item.answer]))}.</p>${speaker(item.clip,'Послушать образец')}</div>`;
    }).join('');
    return `${wordResults()}<article class="panel"><h2>Как прошла короткая проверка</h2><div class="scores"><div class="score"><strong>${l.correct} из 5</strong>На слух · ${l.done} отмечено · ${l.skipped} проп.</div><div class="score"><strong>${r.correct} из 5</strong>Чтение · ${r.done} отмечено · ${r.skipped} проп.</div><div class="score"><strong>${spoken} из 3</strong>Устно сам · ${assisted} с опорой</div></div>
      <p class="teacher-note">${esc(next)}</p>${details?`<details class="teacher-note"><summary>Разбор завершённых заданий</summary>${details}</details>`:''}<div class="actions"><a class="button" href="yct1-mock.html">Открыть полный пробник</a><a class="button secondary" href="#bank">Открыть словарь</a></div></article>`;
  }

  const groupWords = () => data.words.map((entry,index)=>({entry,index})).filter(item=>item.entry[4]===bankGroup);
  function bank() {
    const words = groupWords();
    const {entry:[word,pinyin,meaning,line,,picture],index} = words[bankIndex];
    const id=`w${String(index+1).padStart(2,'0')}`;
    const record=state.bank[index]?.[bankMode];
    const total=Object.values(state.bank).filter(item=>item.hear && item.read).length;
    return `<article class="panel"><h2>Словарь по темам</h2><p class="note">${total} из ${data.words.length} отмечено в обоих режимах.</p>
      <div class="bank-controls"><label for="word-topic">Тема</label><select id="word-topic">${data.groups.map((name,i)=>`<option value="${i}"${i===bankGroup?' selected':''}>${esc(name)}</option>`).join('')}</select>
        <button class="button secondary" type="button" data-action="bank-hear" aria-pressed="${bankMode==='hear'}">На слух</button><button class="button secondary" type="button" data-action="bank-read" aria-pressed="${bankMode==='read'}">Чтение</button></div>
      <div class="teacher-note"><p class="note">Слово ${bankIndex+1} из ${words.length} в теме</p>
      ${bankMode==='hear' ? `<div class="actions">${speaker(id,'Послушать слово или фразу')}</div>` : `<div class="language">${zh(word)}${py(pinyin)}</div>`}
      <div class="actions">${button('bank-reveal',revealed?'Скрыть ключ':'Открыть ключ после ответа',true)}</div>
      ${revealed?`<div class="language">${zh(word)}${py(pinyin)}<p>${esc(meaning)}</p>${picture?art(picture,'answer-art'):''}<p>${zh(line)}</p></div>`:''}
      <div class="actions">${Object.entries(wordMarks).map(([value,label])=>`<button class="button secondary" type="button" data-action="mark-${value}" aria-pressed="${record===value}">${label}</button>`).join('')}</div></div>
      <div class="action-line"><button class="button secondary" type="button" data-action="bank-prev"${bankIndex===0?' disabled':''}>Назад</button><a class="button secondary" href="#results">Итоги словаря</a><button class="button" type="button" data-action="bank-next"${bankIndex===words.length-1?' disabled':''}>Следующее слово</button></div></article>`;
  }

  function render(heading=false) {
    view.innerHTML = exam[page] ? exercise(page) : ({start:intro,oral,results,bank})[page]();
    if (page==='listening' && data.listening[current]) updatePlayer(data.listening[current].clip);
    if (heading) {
      const h2=view.querySelector('h2');
      h2.tabIndex=-1;
      h2.focus({preventScroll:true});
    }
  }

  function beginSection() {
    stopAudio();
    const hash=location.hash.slice(1);
    page=pages.includes(hash)?hash:'start';
    selected=undefined;
    if (exam[page]) {
      const first=exam[page].findIndex(item=>!known(state.answers,item.clip));
      current=first>=0?first:exam[page].length;
    } else if (page==='oral') {
      const first=data.oral.findIndex((item,i)=>!known(state.oral,i));
      current=first>=0?first:data.oral.length;
    }
    for (const tab of tabs) {
      if (tab.dataset.page===page) {
        tab.setAttribute('aria-current','step');
        const scroller=tab.parentElement;
        scroller.scrollLeft += tab.getBoundingClientRect().left-scroller.getBoundingClientRect().left-(scroller.clientWidth-tab.offsetWidth)/2;
      } else tab.removeAttribute('aria-current');
    }
    render(Boolean(location.hash));
    window.scrollTo(0,0);
  }

  function grade(answer) {
    const item = exam[page]?.[current];
    if (!item || known(state.answers,item.clip)) return;
    if (answer!==null && (selected===undefined || (page==='listening' && !(state.plays[item.clip]>0)))) return;
    state.answers[item.clip]=answer;
    save();
    stopAudio();
    selected=undefined;
    current++;
    render(true);
  }

  view.addEventListener('click',event=>{
    const target=event.target.closest('button');
    if (!target) return;
    if (target.dataset.audio) { void play(target); return; }
    if (target.dataset.option !== undefined) {
      selected=Number(target.dataset.option);
      for (const choice of view.querySelectorAll('[data-option]')) choice.setAttribute('aria-pressed',String(choice===target));
      const item=exam[page][current];
      view.querySelector('[data-action="confirm"]').disabled=page==='listening' && !(state.plays[item.clip]>0);
      return;
    }
    const action=target.dataset.action;
    if (action==='confirm' || action==='skip') { grade(action==='skip'?null:selected); return; }
    if (action?.startsWith('oral-') && page==='oral' && current<data.oral.length) {
      state.oral[current]=action.slice(5);
      save(); stopAudio(); current++; render(true); return;
    }
    if (page!=='bank' || !action) return;
    const index=groupWords()[bankIndex].index;
    stopAudio();
    if (action.startsWith('mark-')) {
      state.bank[index]={...(state.bank[index]||{}),[bankMode]:action.slice(5)};
      save();
      target.setAttribute('aria-pressed','true');
    } else if (action==='bank-reveal') revealed=!revealed;
    else {
      if (action==='bank-prev') bankIndex=Math.max(0,bankIndex-1);
      if (action==='bank-next') bankIndex=Math.min(groupWords().length-1,bankIndex+1);
      if (action==='bank-hear' || action==='bank-read') bankMode=action.slice(5);
      revealed=false;
    }
    render();
    view.querySelector(`[data-action="${action}"]:not(:disabled)`)?.focus({preventScroll:true});
  });
  view.addEventListener('change',event=>{
    if (event.target.id!=='word-topic') return;
    stopAudio(); bankGroup=Number(event.target.value); bankIndex=0; revealed=false; render();
    view.querySelector('#word-topic').focus({preventScroll:true});
  });
  document.querySelector('#open-guide').addEventListener('click',()=>{
    stopAudio();
    if (page==='listening' && exam[page][current]) updatePlayer(exam[page][current].clip);
    document.querySelector('#guide').showModal();
  });
  window.addEventListener('hashchange',beginSection);
  beginSection();
})();
