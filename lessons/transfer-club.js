"use strict";

const homework = document.body.dataset.mode === "homework";
const missions = homework ? homeMissions : lessonMissions;
const board = document.querySelector("#mission");
const route = document.querySelector("#route");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const lessonKey = "askar:transfer-club:2026-12-13:" + (homework ? "home" : "lesson");
const homeworkKey = "chinese-homework:askarchinese:task-transfer-detective-dec13";
const defaultState = () => ({ page: 0, done: {}, player: "", signed: false });
let state = defaultState();
try {
  const saved = JSON.parse(localStorage.getItem(lessonKey));
  if (saved && Number.isInteger(saved.page) && missions[saved.page]) state = saved;
} catch {}

const player = new Audio();
const audioStatus = document.querySelector("#audio-status");
let currentAudioButton = null;
let audioVersion = 0;
function save() {
  try { localStorage.setItem(lessonKey, JSON.stringify(state)); } catch {}
}
function stopAudio() {
  audioVersion++;
  player.pause();
  currentAudioButton?.setAttribute("aria-pressed", "false");
  currentAudioButton = null;
}
player.addEventListener("ended", stopAudio);

function node(tag, parent, value = "", className = "") {
  const item = document.createElement(tag);
  item.textContent = value;
  if (className) item.className = className;
  parent.append(item);
  return item;
}

function button(parent, label, action, className = "") {
  const item = node("button", parent, label, className);
  item.type = "button";
  item.addEventListener("click", action);
  return item;
}
function language(item, value) {
  if (/[\u3400-\u9fff]/.test(value)) item.lang = "zh-CN";
  return item;
}
function listen(parent, clip, label = "Слушать запись") {
  const item = button(parent, label, async () => {
    if (item === currentAudioButton) { stopAudio(); return; }
    stopAudio();
    const version = audioVersion;
    audioStatus.textContent = "";
    currentAudioButton = item;
    item.setAttribute("aria-pressed", "true");
    player.src = clip.startsWith("media/") ? clip : "media/transfer-club/" + clip + ".mp3";
    try { await player.play(); } catch {
      if (version !== audioVersion) return;
      stopAudio();
      audioStatus.textContent = "Запись не запустилась. Попробуй ещё раз или открой текст.";
    }
  }, "secondary");
  item.setAttribute("aria-pressed", "false");
  return item;
}
function support(parent, hint, transcript, clip) {
  const panel = node("details", parent);
  node("summary", panel, transcript ? "Подсказка и текст" : "Подсказка");
  node("p", panel, hint);
  if (transcript) language(node("p", panel, transcript, "chinese"), transcript);
  if (clip?.endsWith("-code")) listen(panel, "one-zero", "Как звучат 幺 и 零");
}
function complete(id) {
  state.done[id] = true;
  save();
  refreshRoute();
  if (homework && missions.slice(0, 3).every((_, i) => state.done[i])) {
    try { localStorage.setItem(homeworkKey, "true"); } catch {}
  }
}
function refreshRoute() {
  route.querySelectorAll("button").forEach((item, index) => {
    item.toggleAttribute("data-done", Boolean(state.done[index]));
    item.setAttribute("aria-label", missions[index].title + (state.done[index] ? ", готово" : ""));
    if (state.page === index) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  document.querySelector("#position").textContent = (state.page + 1) + " / " + missions.length;
  previous.disabled = !state.page;
  next.disabled = state.page === missions.length - 1;
}
function go(position, focus = true) {
  stopAudio();
  state.page = position;
  save();
  render();
  if (focus) {
    board.focus({preventScroll:true});
    board.scrollIntoView({block:"start"});
  }
}
function feedbackLine(parent) {
  const status = node("p", parent, "", "feedback");
  status.setAttribute("role", "status");
  return status;
}
function assemble(task, parent, onSuccess) {
  const { cue, slots, choices, answers, hint, clip, transcript } = task;
  const phone = choices === digits;
  const selected = Array(slots.length).fill(null);
  let picked = null;
  let locked = false;
  node("h3", parent, cue);
  if (clip) listen(parent, clip);
  support(parent, hint, transcript, clip);
  node("p", parent, phone ? "Нажимай цифры по порядку или перетащи их в ячейки." : "Перетащи карточку в ячейку или выбери её и нажми нужную ячейку.", "instruction");
  const destinations = node("div", parent, "", phone ? "slots phone" : "slots");
  const pool = node("div", parent, "", phone ? "tiles keypad" : "tiles");
  const controls = node("div", parent, "", "actions");
  const message = feedbackLine(parent);

  function assign(index, token) {
    if (locked || !token) return;
    if (token.index !== undefined) {
      selected[token.index] = selected[index];
    }
    selected[index] = token.value;
    picked = null;
    message.textContent = "";
    update();
  }
  function drag(event, value, index) {
    if (locked || value === null) {event.preventDefault();return;}
    event.dataTransfer.setData("text/plain", value);
    picked = {value, index};
  }
  const slotButtons = slots.map((slot, index) => {
    const control = button(destinations, "", () => {
      if (picked) assign(index, picked);
      else {
        selected[index] = null;
        message.textContent = "";
        update();
      }
    }, "slot");
    const title = node("small", control, slot);
    const value = node("span", control);
    control.draggable = true;
    control.addEventListener("dragstart", event => drag(event, selected[index], index));
    control.addEventListener("dragover", event => { if (!locked && picked) event.preventDefault(); });
    control.addEventListener("drop", event => { event.preventDefault(); assign(index, picked); });
    return {control, title, value};
  });
  const tileButtons = choices.map(value => {
    const tile = language(button(pool, value, () => {
      const blank = selected.indexOf(null);
      if (phone && blank !== -1) { assign(blank, {value}); return; }
      picked = picked?.value === value ? null : {value};
      message.textContent = picked ? "Выбери ячейку." : "";
      update();
    }, "tile"), value);
    tile.draggable = true;
    tile.setAttribute("aria-pressed", "false");
    tile.addEventListener("dragstart", event => drag(event, value));
    return tile;
  });
  parent.addEventListener("dragend", () => { picked = null; update(); });
  const reset = button(controls, "Очистить", () => {
    selected.fill(null);
    picked = null;
    message.textContent = "";
    update();
  }, "secondary");
  const check = button(controls, phone ? "Позвонить" : "Проверить", () => {
    if (selected.some(value => value === null)) {
      message.textContent = "Заполни все ячейки перед проверкой.";
      return;
    }
    const matches = selected.map((value, i) => value === answers[i]);
    if (matches.every(Boolean)) {
      locked = true;
      message.textContent = phone ? "Есть связь! Код принят." : "Данные совпали.";
      update();
      onSuccess();
    } else {
      message.textContent = "Совпало " + matches.filter(Boolean).length + " из " + matches.length +
        ". Перепроверь все позиции. Можно открыть подсказку.";
    }
  });
  function update() {
    slotButtons.forEach(({control, value}, index) => {
      value.textContent = selected[index] ?? "—";
      language(value, value.textContent);
      control.setAttribute("aria-label", slots[index] + ": " + (selected[index] ?? "пусто"));
      control.disabled = locked;
      control.draggable = !locked && selected[index] !== null;
    });
    tileButtons.forEach(tile => {
      tile.disabled = locked;
      tile.setAttribute("aria-pressed", String(tile.textContent === picked?.value));
    });
    reset.disabled = locked;
    check.disabled = locked;
  }
  update();
}
function renderTasks(mission, parent) {
  const count = mission.tasks.length;
  const content = node("div", parent, "", "task");
  function taskAt(index) {
    stopAudio();
    content.replaceChildren();
    if (count > 1) node("p", content, "Задание " + (index + 1) + " из " + count, "step");
    assemble(mission.tasks[index], content, () => {
      if (index + 1 < count) {
        const advance = button(content, "Следующее задание", () => taskAt(index + 1), "secondary");
        advance.focus();
      } else {
        complete(state.page);
        if (mission.extra) node("p", content, mission.extra, "spoken");
        if (state.page < missions.length - 1) next.focus({preventScroll:true});
      }
    });
  }
  taskAt(0);
}
function renderQuiz(quiz, parent) {
  const content = node("div", parent, "", "task quiz");
  let started = 0;
  if (homework) {
    const timer = button(parent, "Засечь время по желанию", () => {
      started = Date.now();
      timer.disabled = true;
      timer.textContent = "Время пошло";
      questionAt(0);
    }, "secondary");
    parent.insertBefore(timer, content);
  }
  function questionAt(index) {
    content.replaceChildren();
    const [question, choices, answer, hint] = quiz[index];
    node("p", content, (index + 1) + " из " + quiz.length, "step");
    node("h3", content, question);
    const buttons = node("div", content, "", "tiles");
    const result = feedbackLine(content);
    support(content, hint);
    choices.forEach(value => language(button(buttons, value, () => {
      if (value !== answer) {
        result.textContent = "Перечитай ситуацию и попробуй другую карточку.";
        return;
      }
      result.textContent = "Верно. " + hint;
      buttons.querySelectorAll("button").forEach(option => {
        option.disabled = true;
        if (option.textContent === answer) option.classList.add("verified");
      });
      if (index + 1 < quiz.length) button(content, "Следующая ситуация", () => questionAt(index + 1), "secondary").focus();
      else {
        complete(state.page);
        if (homework) {
          node("h3", content, "Досье принято");
          if (started) node("p", content, "Твой результат: " + Math.round((Date.now() - started) / 1000) + " сек.");
          node("p", content, "Если первые две миссии тоже готовы, домашка отмечена в кабинете.");
          link(content,"Вернуться в кабинет","../index.html#homework");
        } else next.focus({preventScroll:true});
      }
    }, "tile"), value));
  }
  questionAt(0);
}
function link(parent,label,href) {
  const anchor=node("a",parent,label,"secondary anchor");
  anchor.href=href;
  return anchor;
}
function dossier(parent) {
  const choices = node("div", parent, "", "tiles candidate-row");
  const details = node("div", parent, "", "task");
  for (const [id, person] of Object.entries(candidates)) {
    const option = button(choices, person.name, () => select(id), "tile");
    option.dataset.candidate = id;
  }
  function select(id) {
    stopAudio();
    if (state.player !== id) {
      state.player = id;
      delete state.done[2];
      delete state.done[5];
      state.signed = false;
      save();
      refreshRoute();
    }
    choices.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", String(item.dataset.candidate === id)));
    details.replaceChildren();
    const person = candidates[id];
    node("h3", details, person.name);
    node("p", details, "Цена контракта: " + person.price.toLocaleString("ru-RU") + " игровых единиц. В клубе 一万.");
    const price = {4000:"六千", 5000:"五千", 6000:"四千"};
    const days = ["星期二","星期四","星期五","法国人","美国人","四千","五千","六千"];
    assemble(a("Из записи возьми страну и день. Затем посчитай остаток бюджета.", ["Национальность","День встречи","Остаток"], days, [person.nation,person.day,price[person.price]], "После 我是 ищи страну с 人, перед 见 — день. Вычти цену из 10 000.", id, person.transcript), details, () => {
      const practice=node("p",details,"Устно: 他会踢足球。 Спроси агента 他几岁？, затем поменяйтесь ролями и спросите 你住在哪儿？ Агент отвечает от лица вымышленного стажёра штаба.","spoken");
      practice.id = "dossier-practice";
      const model=node("details",details);
      node("summary",model,"Пример устного диалога");
      language(node("p",model,"你几岁？我七岁。你住在哪儿？我住在阿斯塔纳。"),"你几岁");
      complete(state.page);
      next.focus({preventScroll:true});
    });
  }
  if (state.player) select(state.player);
}
function contract(parent) {
  const remaining = lessonMissions.slice(0, 5).filter((_, i) => !state.done[i]);
  if (remaining.length) {
    node("p", parent, "Сначала закончи: " + remaining.map(item => item.title).join(", ") + ".");
    button(parent, "К первому незавершённому этапу", () => go(lessonMissions.indexOf(remaining[0])));
    return;
  }
  const signedPlayer = candidates[state.player];
  if (!signedPlayer) return;
  if (!state.signed) {
    node("h3", parent, signedPlayer.name);
    node("p", parent, "Цена: " + signedPlayer.price.toLocaleString("ru-RU") + " игровых единиц.");
    node("p", parent, "Скажи: «Это наш новый игрок. Он умеет играть в футбол». Потом подпиши карточку.");
    support(parent, "Скажи имя, затем используй 他会踢足球。");
    button(parent, "Подписать контракт", () => {
      state.signed = true;
      complete(5);
      parent.replaceChildren();
      contract(parent);
      parent.querySelector("h3")?.focus({preventScroll:true});
    });
    return;
  }
  const celebration = node("div", parent, "", "celebration");
  node("h3", celebration, "Контракт подписан!").tabIndex = -1;
  node("p", celebration, signedPlayer.name + " теперь в составе Аскара FC.");
  const roster = node("ul", celebration, "", "roster");
  for (const name of [...club,signedPlayer.name]) node("li", roster, name);
  node("p", celebration, "Ты завершил 10 уроков абонемента №3. В следующем блоке тебя ждут новые мини-диалоги и подготовка к YCT 1.");
  listen(celebration,"win","Слушать поздравление");
  link(celebration,"В кабинет","../index.html");
}
function render() {
  const mission = missions[state.page];
  board.replaceChildren();
  audioStatus.textContent = "";
  node("h2", board, mission.title);
  node("p", board, mission.intro, "intro");
  if (!homework && state.page === 0) listen(board, "office", "Приветствие штаба");
  if (state.done[state.page] && !mission.signature) node("p",board,"Этап пройден. Можно сыграть ещё раз.","step");
  if (mission.tasks) renderTasks(mission, board);
  else if (mission.quiz) renderQuiz(mission.quiz, board);
  else if (mission.candidate) dossier(board);
  else contract(board);
  refreshRoute();
}
missions.forEach((mission,index) => button(route,mission.title,() => go(index),"secondary"));
previous.addEventListener("click", () => go(state.page - 1));
next.addEventListener("click", () => go(state.page + 1));
document.querySelector("#start").addEventListener("click", () => go(0));
const guide = document.querySelector("#guide");
document.querySelector("#open-guide")?.addEventListener("click", () => { stopAudio(); guide.showModal(); });
render();
