import {playClip, startRoute, wireChoices, wireCompletion} from './dec06-activities.js?v=studio1';
import {foods, productArt} from './team-studio.js';

const media = 'media/dec13/';
const homeRounds = [
  {clip:'home-rice', text:'你好！我要米饭。', picks:[['bao','dumplings','rice']], answer:['rice']},
  {clip:'home-tea', text:'我要茶，谢谢！', picks:[['tea','water']], answer:['tea']},
  {text:'我要包子。', pinyin:'Wǒ yào bāozi.', picks:[['dumplings','bao','rice']], answer:['bao']},
  {clip:'home-dumplings-water', text:'我要饺子和水。谢谢！', picks:[['rice','bao','dumplings'],['tea','water']], answer:['dumplings','water']},
];
const lessonRounds = [
  {clip:'team-water', text:'我叫乐乐。我要水。', picks:[['tea','water']], answer:['water']},
  {clip:'team-tea', text:'我叫小北。我要米饭和茶。', picks:[['bao','rice','dumplings'],['water','tea']], answer:['rice','tea']},
  {clip:'team-milk', text:'我叫小雨。我要包子和牛奶。', picks:[['dumplings','rice','bao'],['milk','tea','water']], answer:['bao','milk']},
];

function setupPacking(game) {
  const homework = game.dataset.packing === 'home';
  const rounds = homework ? homeRounds : lessonRounds;
  const count = homework ? rounds.length : 2;
  const roundCount = game.querySelector('[data-box-count]');
  const track = game.querySelector('[data-box-track]');
  const play = game.querySelector('[data-box-play]');
  const prompt = game.querySelector('[data-box-prompt]');
  const backup = game.querySelector('[data-box-backup]');
  const text = game.querySelector('[data-box-text]');
  const shelf = game.querySelector('[data-box-options]');
  const seal = game.querySelector('[data-box-seal]');
  const next = game.querySelector('[data-box-next]');
  const bonus = game.querySelector('[data-box-bonus]');
  const answerAudio = game.querySelector('[data-box-answer-audio]');
  const score = game.querySelector('[data-first-score]');
  const status = game.querySelector('[role=status]');
  const selections = new Map();
  let index = 0;
  let opened = 0;
  let solved = false;
  let heardPrompt = false;
  let tried = false;
  let firstCorrect = 0;

  function updateTrack() {
    track.replaceChildren(...Array.from({length: Math.max(count, index+1)}, (_, i) => {
      const slot = document.createElement('span');
      slot.textContent = i < opened ? '✓' : '📦';
      slot.classList.toggle('packed',i < opened);
      slot.classList.toggle('packing-now',i === index && !solved);
      return slot;
    }));
  }

  function makeOptions(round) {
    return round.picks.map((items, group) => {
      const fieldset = document.createElement('fieldset');
      const legend = document.createElement('legend');
      const drinks = items.every(item=>['water','tea','milk'].includes(item));
      legend.textContent = drinks ? 'Напитки' : 'Еда';
      fieldset.append(legend);
      const buttons = document.createElement('div');
      buttons.className = 'packing-grid';
      for (const id of items) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn secondary';
        button.dataset.product = id;
        button.setAttribute('aria-pressed','false');
        button.append(productArt(id),foods[id].name);
        button.addEventListener('click', () => {
          selections.set(group,id);
          for (const option of buttons.children) option.setAttribute('aria-pressed',String(option === button));
          status.textContent = 'В коробке: '+[...selections.values()].map(item=>foods[item].name.toLowerCase()).join(' и ')+'.';
        });
        buttons.append(button);
      }
      fieldset.append(buttons);
      return fieldset;
    });
  }

  function render(moveFocus = false) {
    const round = rounds[index];
    selections.clear();
    solved = false;
    heardPrompt = false;
    tried = false;
    updateTrack();
    roundCount.textContent = `${index >= count ? 'Бонусный заказ' : `Коробка ${index+1} из ${count}`}`;
    play.hidden = !round.clip;
    prompt.hidden = Boolean(round.clip);
    if (round.pinyin) {
      const pronunciation = document.createElement('span');
      pronunciation.lang = 'zh-Latn';
      pronunciation.textContent = round.pinyin;
      const chinese = document.createElement('span');
      chinese.lang = 'zh-Hans';
      chinese.textContent = round.text;
      prompt.replaceChildren(pronunciation,' · ',chinese);
    }
    backup.hidden = !round.clip;
    backup.open = false;
    text.textContent = round.text;
    shelf.replaceChildren(...makeOptions(round));
    next.hidden = true;
    bonus.hidden = true;
    if (answerAudio) answerAudio.hidden = true;
    seal.disabled = false;
    status.textContent = round.clip ? '' : 'Прочитай карточку и выбери продукт.';
    if (moveFocus) (round.clip ? play : prompt).focus();
  }

  play.addEventListener('click',()=>{
    heardPrompt = true;
    playClip(media+rounds[index].clip+'.mp3',play);
  });
  seal.addEventListener('click',()=>{
    const round = rounds[index];
    const {answer} = round;
    if (round.clip && !heardPrompt && !backup.open) {
      status.textContent = 'Сначала послушай заказ или открой его текст.';
      return;
    }
    if (selections.size !== answer.length) {
      status.textContent = answer.length === 2 ? 'Положи одно блюдо и один напиток.' : 'Выбери один продукт.';
      return;
    }
    const wrong = answer.map((item, group)=>item !== selections.get(group));
    if (wrong.includes(true)) {
      tried = true;
      if (answer.length === 2 && wrong[0] !== wrong[1]) {
        status.textContent = wrong[0] ? 'Напиток верный. Переслушай, какое нужно блюдо.' : 'Блюдо верное. Переслушай, какой нужен напиток.';
      } else {
        status.textContent = round.clip ? 'Переслушай заказ. Что звучит после 我要?' : 'Прочитай слово после 我要 и выбери ещё раз.';
      }
      return;
    }
    solved = true;
    if (!tried) firstCorrect++;
    opened++;
    if (score) score.textContent = `С первой попытки: ${firstCorrect} из ${opened}.`;
    updateTrack();
    seal.disabled = true;
    for (const field of shelf.children) field.disabled = true;
    next.hidden = opened >= count;
    bonus.hidden = homework || opened !== count;
    if (answerAudio && round.pinyin) answerAudio.hidden = false;
    if (opened >= count) {
      game.dataset.ready = 'true';
      status.textContent = homework ? 'Все четыре коробки готовы! Переходи к финишу.' :
        opened === count ? 'Команда получила завтрак! Можно взять бонус или идти дальше.' : 'Бонусный заказ готов!';
      playClip('media/homework-penalties/goal.mp3');
    } else {
      status.textContent = 'Готово! '+answer.map(item=>foods[item].name).join(' и ')+'.';
      next.focus();
    }
  });
  for (const advance of [next,bonus]) advance.addEventListener('click',()=>{
    if (!solved || index >= rounds.length-1) return;
    index++;
    render(true);
  });
  render();
}

wireChoices();
document.querySelectorAll('[data-packing]').forEach(setupPacking);
if (document.querySelector('#mark-complete')) wireCompletion('chinese-homework:askarchinese:task-packing-dec06');
startRoute();
