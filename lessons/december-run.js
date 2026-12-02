(() => {
  'use strict';
  const data = JSON.parse(document.querySelector('#unit-data').textContent);
  const key = `december26:${data.student}:${data.slug}`;
  const $ = (selector, root=document) => root.querySelector(selector);
  const byId = (id) => document.getElementById(id);
  const player = new Audio();
  const ambient = new Audio();
  const audioStatus = byId('audio-status');
  const soundButton = byId('ambient');
  const tabs = [...document.querySelectorAll('[data-stage]')];
  const stages = tabs.map(tab => byId(tab.hash.slice(1)));
  const answered = new Map();
  const heard = new Set();
  const heardSlow = new Set();
  const openedText = new Set();
  let current = 0;
  let workingAudio;
  let playbackRequest = 0;
  let slower = false;
  let chime;

  function read(name) {
    try { return localStorage.getItem(`${key}:${name}`); } catch { return null; }
  }

  function write(name, value) {
    try { localStorage.setItem(`${key}:${name}`,value); return true; } catch { return false; }
  }

  try {
    for (const [id,answer] of JSON.parse(read('answers') || '[]')) answered.set(id,answer);
  } catch {}

  function stop() {
    playbackRequest++;
    player.pause();
    ambient.pause();
    workingAudio?.setAttribute('aria-pressed','false');
    soundButton?.setAttribute('aria-pressed','false');
    workingAudio = undefined;
  }

  async function play(button) {
    const same = workingAudio === button && !player.paused;
    stop();
    audioStatus.textContent = '';
    if (same) return;
    const request = playbackRequest;
    heard.add(button.dataset.clip);
    if (slower) heardSlow.add(button.dataset.clip);
    workingAudio = button;
    button.setAttribute('aria-pressed','true');
    player.src = `media/december-voices/${button.dataset.clip}.mp3`;
    player.playbackRate = slower ? .82 : 1;
    try { await player.play(); }
    catch {
      if (playbackRequest === request) {
        button.setAttribute('aria-pressed','false');
        audioStatus.textContent = 'Запись не открылась. Попробуй ещё раз или открой её текст.';
      }
    }
  }

  player.addEventListener('ended', () => workingAudio?.setAttribute('aria-pressed','false'));
  window.addEventListener('pagehide', stop);
  byId('speed').addEventListener('click', (event) => {
    slower = !slower;
    event.currentTarget.setAttribute('aria-pressed',String(slower));
    event.currentTarget.textContent = slower ? 'Темп 0,82×' : 'Темп 1×';
    player.playbackRate = slower ? .82 : 1;
    if (slower && workingAudio && !player.paused) heardSlow.add(workingAudio.dataset.clip);
  });
  if (soundButton) {
    ambient.src = data.ambient;
    ambient.loop = true;
    ambient.volume = .24;
    soundButton.addEventListener('click', async () => {
      const shouldPlay = ambient.paused;
      stop();
      if (!shouldPlay) return;
      const request = playbackRequest;
      try {
        await ambient.play();
        if (request === playbackRequest) soundButton.setAttribute('aria-pressed','true');
      } catch {
        if (request === playbackRequest) audioStatus.textContent = 'Фоновый звук недоступен.';
      }
    });
  }
  for (const text of document.querySelectorAll('[data-transcript]')) {
    text.addEventListener('toggle', () => { if (text.open) openedText.add(text.dataset.transcript); });
  }

  function playChime() {
    if (!data.kid || !player.paused || !ambient.paused) return;
    try {
      chime ??= new AudioContext();
      void chime.resume().catch(()=>{});
      const tone = chime.createOscillator();
      const gain = chime.createGain();
      const now = chime.currentTime;
      tone.type = 'sine';
      tone.frequency.setValueAtTime(528,now);
      tone.frequency.setValueAtTime(660,now+.08);
      gain.gain.setValueAtTime(.055,now);
      gain.gain.exponentialRampToValueAtTime(.001,now+.22);
      tone.connect(gain).connect(chime.destination);
      tone.start(now);
      tone.stop(now+.23);
    } catch {}
  }

  function route(index, updateUrl=false) {
    if (!stages[index]) return;
    if (updateUrl && index !== current) stop();
    current = index;
    const active = tabs[index];
    stages.forEach((stage,i) => {
      stage.hidden = i !== index;
      if (i === index) tabs[i].setAttribute('aria-current','step');
      else tabs[i].removeAttribute('aria-current');
    });
    byId('cover').hidden = index !== 0;
    byId('back').disabled = index === 0;
    byId('next').hidden = index === stages.length-1;
    byId('home').hidden = !byId('next').hidden;
    byId('stage-status').textContent = `Этап ${index+1} из ${stages.length}`;
    byId('route-progress').value = index+1;
    // Only the active stage list may scroll horizontally here.
    active.parentElement.scrollLeft += active.offsetLeft-active.parentElement.offsetLeft-(active.parentElement.clientWidth-active.offsetWidth)/2;
    if (updateUrl) {
      if (location.hash !== active.hash) history.pushState(null,'',active.hash);
      const heading = $('h2',stages[index]);
      heading.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }

  const quiz = [...document.querySelectorAll('[data-question]')];
  const settings = data.stages.flatMap(stage => stage.questions || []);
  function updateScore() {
    const submitted = answered.size;
    const first = [...answered.values()].filter(answer=>answer.first).length;
    const listening = [...answered.values()].filter(answer=>answer.unassisted).length;
    if (!byId('teacher-score')) return;
    byId('teacher-score').textContent = submitted ? `С первой попытки ${first} из ${submitted}. Из них по аудио без текста и замедления — ${listening}.` : 'Ответы пока не проверялись.';
  }

  function updateQuestion(box,index) {
    const counter = answered.get(index);
    if (!counter) return;
    const q = settings[index];
    for (const button of box.querySelectorAll('[data-answer]')) {
      const option = Number(button.dataset.answer);
      const rejected = counter.wrong.includes(option);
      button.disabled = counter.solved || rejected;
      button.classList.toggle('win',counter.solved && option === q.answer);
      button.classList.toggle('again',rejected);
    }
    $('[role=status]',box).textContent = counter.solved ? q.correct : q.hint;
  }

  quiz.forEach((box,index) => {
    const q = settings[index];
    for (const choice of box.querySelectorAll('[data-answer]')) {
      choice.addEventListener('click', () => {
        const usedText = q.listen && (openedText.has(q.listen) || $(`[data-transcript="${q.listen}"]`)?.open);
        if (q.listen && !heard.has(q.listen) && !usedText) {
          $('[role=status]',box).textContent = 'Сначала включи запись или открой её текст.';
          return;
        }
        const previous = answered.get(index);
        const choiceIndex = Number(choice.dataset.answer);
        const correct = q.answer === choiceIndex;
        const first = correct && !previous;
        answered.set(index,{
          solved:correct,
          wrong:correct ? previous?.wrong || [] : [...(previous?.wrong || []),choiceIndex],
          first,
          unassisted:Boolean(q.listen && first && !usedText && !heardSlow.has(q.listen)),
        });
        write('answers',JSON.stringify([...answered]));
        updateQuestion(box,index);
        updateScore();
        if (correct) playChime();
      });
    }
    updateQuestion(box,index);
  });

  const fields = [...document.querySelectorAll('textarea')];
  for (const field of fields) {
    field.value = read(field.id) || '';
    field.addEventListener('input',() => write(field.id,field.value));
  }
  const complete = byId('complete');
  if (complete) {
    const status = byId('complete-status');
    const showComplete = () => { complete.disabled = true; status.textContent = 'Готово. Отметка сохранена в этом браузере.'; };
    if (read('complete') === 'true') showComplete();
    complete.addEventListener('click',() => {
      const nextMissing = quiz.findIndex((_,i)=>!answered.get(i)?.solved);
      if (nextMissing >= 0) {
        status.textContent = 'Остались вопросы на предыдущих этапах.';
        route(stages.indexOf(quiz[nextMissing].closest('section')),true);
        $('[role=status]',quiz[nextMissing]).textContent = 'Ответь на этот вопрос и вернись к финалу.';
        return;
      }
      if (fields.some(field=>!field.value.trim())) {
        status.textContent = 'Добавь свой ответ.';
        fields.find(field=>!field.value.trim()).focus();
        return;
      }
      if (write('complete','true')) showComplete();
      else status.textContent = 'Задание готово. Браузер не сохранил отметку.';
    });
  }

  document.addEventListener('click', event => {
    const audio = event.target.closest('button[data-clip]');
    if (audio) play(audio);
  });
  for (const [index,tab] of tabs.entries()) {
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); route(index,true);
    });
    tab.addEventListener('keydown', event => {
      const target = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:tabs.length-1}[event.key];
      if (target === undefined) return;
      event.preventDefault();
      if (tabs[target]) { route(target,true); tabs[target].focus(); }
    });
  }
  byId('back').addEventListener('click',()=>route(current-1,true));
  byId('next').addEventListener('click',()=>route(current+1,true));
  byId('teacher-open')?.addEventListener('click',()=> { stop(); byId('teacher').showModal(); });
  const fromHash = () => route(Math.max(tabs.findIndex(tab=>tab.hash===location.hash),0));
  window.addEventListener('hashchange',()=>{ stop(); fromHash(); });
  updateScore();
  fromHash();
})();
