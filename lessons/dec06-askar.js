import {playClip, startRoute, wireChoices, wireCompletion} from './dec06-activities.js';

const fair = 'media/riddle-fair/';
const images = {
  apple: ['苹果','Яблоко'], phone: ['手机','Телефон'], elephant: ['大象','Слон'],
  crab: ['螃蟹','Краб'], goalie: ['门将','Вратарь'],
};
const pantry = {
  rice: ['米饭','Рис','🍚'], bao: ['包子','Баоцзы',''], dumplings: ['饺子','Пельмени','🥟'],
  water: ['水','Вода','💧'], tea: ['茶','Чай','🍵'],
};
const lockRounds = [
  {clip:'phoneword', answer:'phone', text:'手机', options:['apple','crab','phone']},
  {clip:'appleword', answer:'apple', text:'苹果', options:['apple','phone','elephant']},
  {clip:'elephant', answer:'elephant', text:'我的耳朵很大，鼻子很长。我是什么动物？', options:['crab','elephant','apple']},
  {clip:'crab', answer:'crab', text:'我会往左走，也会往右走。我有两把大剪刀。我是什么？', options:['elephant','goalie','crab']},
  {clip:'goalie', answer:'goalie', text:'我是一个球员。我站在球门前，可以用手接球。我是谁？', options:['goalie','phone','elephant']},
];
const orders = [
  {clip:'rice-tea', food:'rice', drink:'tea', text:'你好！我要米饭和茶，谢谢！'},
  {clip:'bao-water', food:'bao', drink:'water', text:'你好！我要包子和水，谢谢！'},
  {clip:'dumplings-tea', food:'dumplings', drink:'tea', text:'你好！我要饺子和茶，谢谢！'},
];

function setupGame(game) {
  const locks = game.dataset.game === 'locks';
  const rounds = locks ? lockRounds : orders;
  const listen = game.querySelector('[data-listen]');
  const next = game.querySelector('[data-more]');
  const check = game.querySelector('[data-check]');
  const options = game.querySelector('[data-options]');
  const status = game.querySelector('[role=status]');
  const transcript = game.querySelector('[data-transcript]');
  const lockTrack = game.querySelector('[data-lock-track]');
  let index = 0;
  let done = false;
  const selected = new Map();

  function drawLocks(opened) {
    if (!locks) return;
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
    drawLocks(index + 1);
    for (const button of options.querySelectorAll('button')) button.disabled = true;
    check.disabled = true;
    playClip(effect);
    next.hidden = index === rounds.length - 1;
    if (next.hidden) {
      game.dataset.ready = 'true';
      status.textContent += locks ? ' Все пять замков открыты! Переходи к финишу.' : ' Все заказы готовы! Теперь твоя очередь.';
    }
  }

  function chooseLock(id, button) {
    if (id !== rounds[index].answer) {
      button.classList.add('retry-choice');
      status.textContent = 'Этот замок не открылся. Послушай ещё раз.';
      return;
    }
    button.classList.remove('retry-choice');
    button.classList.add('right-choice');
    status.textContent = `${images[id][0]} — ${images[id][1].toLowerCase()}. Замок открыт!`;
    finish(`${fair}effects/${id}.mp3`);
  }

  function chooseFood(group, id, button) {
    selected.set(group,id);
    for (const option of options.querySelectorAll(`[data-group=${group}]`)) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    const tray = [...selected.values()].map(item=>pantry[item][1].toLowerCase());
    status.textContent = `На подносе: ${tray.join(' и ')}.`;
  }

  function addOption(id, group) {
    const entry = (locks ? images : pantry)[id];
    const button = document.createElement('button');
    button.className = 'btn secondary';
    button.type = 'button';
    button.dataset.item = id;
    if (locks) {
      const image = new Image();
      image.src = `${fair}${id}.webp`;
      image.alt = '';
      button.append(image);
    } else {
      const symbol = document.createElement('span');
      symbol.className = id === 'bao' ? 'dec-bao' : 'dec-symbol';
      symbol.setAttribute('aria-hidden','true');
      symbol.textContent = entry[2];
      button.append(symbol);
      button.dataset.group = group;
      button.setAttribute('aria-pressed','false');
    }
    button.append(entry[1]);
    button.addEventListener('click',()=>{
      if (done) return;
      if (locks) chooseLock(id,button);
      else chooseFood(group,id,button);
    });
    options.append(button);
  }

  function render() {
    const round = rounds[index];
    done = false;
    selected.clear();
    options.replaceChildren();
    game.querySelector('[data-round]').textContent = `${locks ? 'Замок' : 'Заказ'} ${index + 1} из ${rounds.length}`;
    drawLocks(index);
    transcript.textContent = round.text;
    transcript.closest('details').open = false;
    status.textContent = '';
    next.hidden = true;
    check.hidden = locks;
    check.disabled = false;
    if (locks) round.options.forEach(id => addOption(id));
    else {
      ['rice','bao','dumplings'].forEach(id => addOption(id,'food'));
      ['water','tea'].forEach(id => addOption(id,'drink'));
    }
  }

  listen.addEventListener('click',()=>{
    const clip = rounds[index].clip;
    playClip(locks ? `${fair}studio/${clip}.mp3` : `media/dec06/order-${clip}.mp3`);
  });
  check.addEventListener('click',()=>{
    if (selected.size < 2) {
      status.textContent = 'Выбери одно блюдо и один напиток.';
      return;
    }
    const {food, drink} = rounds[index];
    const foodOK = selected.get('food') === food;
    const drinkOK = selected.get('drink') === drink;
    if (!foodOK || !drinkOK) {
      status.textContent = foodOK ? 'Блюдо верное. Переслушай, что гость хочет пить.' :
        drinkOK ? 'Напиток верный. Переслушай, что гость хочет съесть.' : 'Переслушай заказ. Найди блюдо и напиток после 我要.';
      return;
    }
    status.textContent = `Заказ готов! ${pantry[food][0]}和${pantry[drink][0]}。`;
    finish('media/homework-penalties/goal.mp3');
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
