import { setupLessonRoute } from './lesson-route.js';

const notice = document.querySelector('#lesson-audio-status');
const player = new Audio();
let activeClip = '';
let playRequest = 0;
let audioButton;
let reducedSpeed = false;
const speedButton = document.querySelector('#audio-speed');

function setPlaying(button, playing) {
  if (!button) return;
  button.setAttribute('aria-pressed',String(playing));
  button.classList.toggle('audio-playing',playing);
}

function stopAudio() {
  ++playRequest;
  player.pause();
  setPlaying(audioButton, false);
  audioButton = undefined;
  activeClip = '';
}

player.addEventListener('ended', () => setPlaying(audioButton, false));
window.addEventListener('pagehide', stopAudio);
speedButton?.addEventListener('click', () => {
  reducedSpeed = !reducedSpeed;
  speedButton.setAttribute('aria-pressed', String(reducedSpeed));
  speedButton.textContent = reducedSpeed ? 'Медленно' : 'Обычный темп';
  if (audioButton) player.playbackRate = reducedSpeed ? .8 : 1;
});

export async function playClip(clip, button) {
  if (activeClip === clip && !player.paused) {
    stopAudio();
    notice.textContent = '';
    return;
  }
  stopAudio();
  const request = playRequest;
  activeClip = clip;
  audioButton = button;
  player.src = clip;
  player.playbackRate = button && reducedSpeed ? .8 : 1;
  setPlaying(button, true);
  notice.textContent = '';
  try {
    await player.play();
  } catch {
    if (request === playRequest) {
      setPlaying(button, false);
      notice.textContent = 'Запись не открылась. Попробуй ещё раз или открой текст.';
    }
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-clip]');
  if (button) playClip(button.dataset.clip, button);
});

export function startRoute() {
  setupLessonRoute({stopAudio});
}

export function wireChoices(root = document) {
  root.querySelectorAll('[data-answer]').forEach(question => {
    const feedback = question.querySelector('[role=status]');
    const buttons = [...question.querySelectorAll('[data-choice]')];
    buttons.forEach(button => button.addEventListener('click', () => {
      const correct = button.dataset.choice === question.dataset.answer;
      feedback.textContent = correct ? question.dataset.success : question.dataset.hint;
      button.classList.add(correct ? 'right-choice' : 'retry-choice');
      if (correct) {
        question.dataset.solved = 'true';
        buttons.forEach(option => { option.disabled = true; });
        const model = question.querySelector('[data-answer-audio]');
        if (model) model.hidden = false;
      } else {
        button.disabled = true;
      }
    }));
  });
}

export function saveFields(key) {
  const fields = [...document.querySelectorAll('[data-save]')];
  for (const field of fields) {
    try { field.value = localStorage.getItem(`${key}:${field.id}`) ?? field.value; } catch {}
    field.addEventListener('input', () => {
      try { localStorage.setItem(`${key}:${field.id}`, field.value); } catch {}
    });
  }
}

export function wireCompletion(key) {
  const button = document.querySelector('#mark-complete');
  const result = document.querySelector('#homework-result');
  function showComplete() {
    button.disabled = true;
    result.textContent = 'Готово! Отметка сохранена в этом браузере.';
  }
  try { if (localStorage.getItem(key) === 'true') showComplete(); } catch {}
  button.addEventListener('click', () => {
    if (document.querySelector('[data-answer]:not([data-solved])') || document.querySelector('[data-game][data-ready="false"]') ||
      [...document.querySelectorAll('[data-required]')].some(field => !field.value.trim())) {
      result.textContent = 'Закончи проверку ответов и выполни финальное задание.';
      return;
    }
    try {
      localStorage.setItem(key, 'true');
      showComplete();
    } catch {
      result.textContent = 'Задание готово. В этом браузере отметка не сохранилась.';
    }
  });
}
