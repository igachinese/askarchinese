import { setupLessonRoute } from './lesson-route.js';

const notice = document.querySelector('#lesson-audio-status');
const player = new Audio();
let activeClip = '';
let playRequest = 0;

function stopAudio() {
  ++playRequest;
  player.pause();
  activeClip = '';
}

export async function playClip(clip) {
  if (activeClip === clip && !player.paused) {
    stopAudio();
    notice.textContent = '';
    return;
  }
  stopAudio();
  const request = playRequest;
  activeClip = clip;
  player.src = clip;
  notice.textContent = '';
  try {
    await player.play();
  } catch {
    if (request === playRequest) notice.textContent = 'Запись не открылась. Попробуй ещё раз или открой текст.';
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-clip]');
  if (button) playClip(button.dataset.clip);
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
