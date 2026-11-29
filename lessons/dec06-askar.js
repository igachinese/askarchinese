import {playClip, startRoute, wireChoices, wireCompletion} from './dec06-activities.js?v=studio1';

const fair = 'media/riddle-fair/';
const images = {
  apple: ['苹果','Яблоко'], phone: ['手机','Телефон'], elephant: ['大象','Слон'],
  crab: ['螃蟹','Краб'], goalie: ['门将','Вратарь'],
};
const lockRounds = [
  {clip:'phoneword', answer:'phone', text:'手机', options:['apple','crab','phone']},
  {clip:'appleword', answer:'apple', text:'苹果', options:['apple','phone','elephant']},
  {clip:'elephant', answer:'elephant', text:'我的耳朵很大，鼻子很长。我是什么动物？', options:['crab','elephant','apple']},
  {clip:'crab', answer:'crab', text:'我会往左走，也会往右走。我有两把大剪刀。我是什么？', options:['elephant','goalie','crab']},
  {clip:'goalie', answer:'goalie', text:'我是一个球员。我站在球门前，可以用手接球。我是谁？', options:['goalie','phone','elephant']},
];

function setupGame(game) {
  const rounds = lockRounds;
  const listen = game.querySelector('[data-listen]');
  const next = game.querySelector('[data-more]');
  const options = game.querySelector('[data-options]');
  const status = game.querySelector('[role=status]');
  const transcript = game.querySelector('[data-transcript]');
  const echo = game.querySelector('[data-riddle-echo]');
  const score = game.querySelector('[data-first-score]');
  const lockTrack = game.querySelector('[data-lock-track]');
  let index = 0;
  let done = false;
  let heard = false;
  let tried = false;
  let firstCorrect = 0;

  function needsPrompt() {
    if (heard || transcript.closest('details').open) return false;
    status.textContent = 'Сначала включи запись или открой её текст.';
    return true;
  }

  function drawLocks(opened) {
    lockTrack.hidden = false;
    lockTrack.replaceChildren(...rounds.map((_, i) => {
      const icon = document.createElement('span');
      icon.classList.toggle('unlocked',i < opened);
      icon.textContent = i < opened ? '🔓' : '🔒';
      return icon;
    }));
  }

  function finish(effect) {
    done = true;
    if (!tried) firstCorrect++;
    if (score) score.textContent = `С первой попытки: ${firstCorrect} из ${index+1}.`;
    drawLocks(index + 1);
    for (const button of options.querySelectorAll('button')) button.disabled = true;
    playClip(effect);
    next.hidden = index === rounds.length - 1;
    if (next.hidden) {
      game.dataset.ready = 'true';
      status.textContent += ' Все пять замков открыты! Переходи к финишу.';
    }
  }

  function chooseLock(id, button) {
    if (needsPrompt()) return;
    if (id !== rounds[index].answer) {
      tried = true;
      button.classList.add('retry-choice');
      status.textContent = 'Этот замок не открылся. Послушай ещё раз.';
      return;
    }
    button.classList.remove('retry-choice');
    button.classList.add('right-choice');
    status.textContent = `${images[id][0]} — ${images[id][1].toLowerCase()}. Замок открыт!`;
    finish(`${fair}effects/${id}.mp3`);
    if (echo) {
      echo.dataset.clip = `media/team-studio/lock-${id}.mp3`;
      echo.hidden = false;
    }
  }

  function addOption(id) {
    const button = document.createElement('button');
    button.className = 'btn secondary';
    button.type = 'button';
    button.dataset.item = id;
    const image = new Image();
    image.src = `${fair}${id}.webp`;
    image.alt = '';
    button.append(image,images[id][1]);
    button.addEventListener('click',()=>{ if (!done) chooseLock(id,button); });
    options.append(button);
  }

  function render() {
    const round = rounds[index];
    done = false;
    heard = false;
    tried = false;
    options.replaceChildren();
    game.querySelector('[data-round]').textContent = `Замок ${index + 1} из ${rounds.length}`;
    drawLocks(index);
    transcript.textContent = round.text;
    transcript.closest('details').open = false;
    status.textContent = '';
    next.hidden = true;
    next.textContent = 'Следующий замок';
    if (echo) echo.hidden = true;
    round.options.forEach(addOption);
  }

  listen.addEventListener('click',()=>{
    const clip = rounds[index].clip;
    heard = true;
    playClip(`${fair}studio/${clip}.mp3`,listen);
  });
  next.addEventListener('click',()=>{
    index++;
    render();
    listen.focus();
  });
  render();
}

wireChoices();
document.querySelectorAll('[data-game]').forEach(setupGame);
if (document.querySelector('#mark-complete')) wireCompletion('chinese-homework:askarchinese:task-lockers-nov29');
startRoute();
