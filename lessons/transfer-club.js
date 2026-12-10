"use strict";

const homework = document.body.dataset.mode === "homework";
const missions = homework ? homeMissions : lessonMissions;
const board = document.querySelector("#mission");
const route = document.querySelector("#route");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const roomKeys = homework ? rooms.home : rooms.lesson;
const scene = document.querySelector("#scene");
const backdrop = document.querySelector("#backdrop");
const agent = document.querySelector("#agent");
const objective = document.querySelector("#objective");
const prop = document.querySelector("#prop");
const radio = document.querySelector("#radio");
const effects = document.querySelector("#effects");
const worldState = document.querySelector("#mission-progress");
const lessonKey = "askar:transfer-club:2026-12-13:" + (homework ? "home" : "lesson");
const homeworkKey = "chinese-homework:askarchinese:task-transfer-detective-dec13";
const defaultState = () => ({ page: 0, done: {}, player: "", signed: false });
let state = defaultState();
try {
  const saved = JSON.parse(localStorage.getItem(lessonKey));
  if (saved && Number.isInteger(saved.page) && missions[saved.page]) state = saved;
} catch {}

const player = new Audio();
const effect = new Audio();
effect.volume = .27;
const audioStatus = document.querySelector("#audio-status");
let currentAudioButton = null;
let audioVersion = 0;
let entered = false;
function save() {
  try { localStorage.setItem(lessonKey, JSON.stringify(state)); } catch {}
}
function stopAudio() {
  audioVersion++;
  player.pause();
  audioStatus.textContent = "";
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
const soundPath = file => "media/transfer-world/audio/" + file + ".mp3";
async function playVoice(clip, control = null) {
  if (!clip) return;
  if (control && control === currentAudioButton) { stopAudio(); return; }
  stopAudio();
  const version = audioVersion;
  currentAudioButton = control;
  control?.setAttribute("aria-pressed", "true");
  player.src = soundPath(clip);
  try { await player.play(); } catch {
    if (version !== audioVersion) return;
    stopAudio();
    audioStatus.textContent = "Запись не запустилась. Попробуй ещё раз или открой текст.";
  }
}
function playEffect(file) {
  if (state.muted) return;
  effect.src = soundPath(file);
  effect.play().catch(() => {});
}
function guideClip() {
  return (homework ? "home-" : "lesson-") + state.page;
}
function listen(parent, clip, label = "Слушать запись") {
  const item = button(parent, label, () => playVoice(clip, item), "secondary speech");
  item.setAttribute("aria-pressed", "false");
  return item;
}
function art(parent, file, cls) {
  const image = node("img", parent, "", cls);
  image.src = file;
  image.alt = "";
  image.decoding = "async";
  return image;
}
function decorateTile(tile, value) {
  if (props[value]) art(tile, props[value], "item-art");
  node("span", tile, value, "tile-label");
  if (textReadings.has(value)) node("small", tile, textReadings.get(value), "tile-reading");
  tile.dataset.value = value;
}
function markAgent(x, y) {
  agent.style.setProperty("--agent-x", x + "%");
  agent.style.setProperty("--agent-y", y + "%");
}
function enter(focus = true) {
  const room = world[roomKeys[state.page]];
  markAgent(room.x - 7, Math.min(93, room.y + 23));
  if (entered) {
    if (focus) board.focus({preventScroll:true});
    return;
  }
  entered = true;
  renderMission();
  playEffect(roomKeys[state.page] === "files" ? "fx-open" : "fx-step");
  if (focus && window.matchMedia("(max-width: 760px)").matches) board.scrollIntoView({block:"start"});
  if (focus) board.focus({preventScroll:true});
}
function unlocked(index) {
  return missions.slice(0,index).every((_, i) => state.done[i]);
}
function support(parent, hint, transcript, clip) {
  const panel = node("details", parent);
  node("summary", panel, transcript ? "Подсказка и текст" : "Подсказка");
  node("p", panel, hint);
  if (transcript) language(node("p", panel, transcript, "chinese"), transcript);
  if (clip?.endsWith("-code") || clip?.startsWith("code-")) listen(panel, "one-zero", "Как звучат 幺 и 零");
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
    item.disabled = !unlocked(index) && index !== state.page;
    item.setAttribute("aria-label", missions[index].title + (state.done[index] ? ", готово" : item.disabled ? ", закрыто" : ""));
    if (state.page === index) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  document.querySelector("#position").textContent = (state.page + 1) + " / " + missions.length;
  const completed = missions.filter((_, i) => state.done[i]).length;
  worldState.textContent = completed + " / " + missions.length;
  const meter = document.querySelector("#campaign-meter");
  if (meter) {
    meter.max = missions.length;
    meter.value = completed;
    const destination = world[roomKeys[state.page + 1]];
    next.textContent = destination ? "Вперёд: " + destination.name : "Финал";
    next.hidden = !destination;
  }
  previous.disabled = !state.page;
  next.disabled = state.page === missions.length - 1 || !unlocked(state.page + 1);
  prop.classList.toggle("ready", Boolean(state.done[state.page]));
}
function go(position, focus = true) {
  if (!missions[position] || !unlocked(position)) return;
  stopAudio();
  effect.pause();
  state.page = position;
  save();
  render();
  if (focus) {
    prop.focus({preventScroll:true});
    scene.scrollIntoView({block:"start"});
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
  if (clip) listen(parent, clip, task.listenLabel || "Слушать запись");
  support(parent, hint, transcript, clip);
  node("p", parent, phone ? "Нажимай цифры по порядку или перетащи их в ячейки." : "Перетащи карточку в ячейку или выбери её и нажми нужную ячейку.", "instruction");
  const destinations = node("div", parent, "", phone ? "slots phone" : "slots");
  if (phone) destinations.style.setProperty("--slots", String(slots.length));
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
    node("small", control, slot);
    const value = node("span", control);
    control.draggable = true;
    control.addEventListener("dragstart", event => drag(event, selected[index], index));
    control.addEventListener("dragover", event => { if (!locked && picked) event.preventDefault(); });
    control.addEventListener("drop", event => { event.preventDefault(); assign(index, picked); });
    return {control, value};
  });
  const tileButtons = choices.map(value => {
    const tile = language(button(pool, "", () => {
      const blank = selected.indexOf(null);
      if (phone && blank !== -1) {
        assign(blank, {value});
        playVoice(tileClips[digitWords[Number(value)]]);
        return;
      }
      picked = picked?.value === value ? null : {value};
      message.textContent = picked ? "Выбери ячейку." : "";
      if (picked) playVoice(tileClips[phone ? digitWords[Number(value)] : value]);
      update();
    }, "tile"), value);
    decorateTile(tile, value);
    tile.draggable = true;
    tile.setAttribute("aria-pressed", "false");
    tile.addEventListener("dragstart", event => drag(event, value));
    return tile;
  });
  for (const tile of [...tileButtons, ...slotButtons.map(item => item.control)]) {
    tile.addEventListener("dragend", () => { picked = null; update(); });
  }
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
      playEffect(phone ? "fx-ring" : roomKeys[state.page] === "lounge" ? "fx-tray" : "fx-clear");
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
      tile.setAttribute("aria-pressed", String(tile.dataset.value === picked?.value));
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
    const task = mission.tasks[index];
    const narrated = homework && task.clip === "vip-first" ? "task-home-second" : nextTaskNarration[task.clip];
    if (narrated) listen(content, narrated, "Слушать задание");
    assemble(task, content, () => {
      if (index + 1 < count) {
        const advance = button(content, "Следующее задание", () => taskAt(index + 1), "secondary");
        advance.focus();
      } else {
        complete(state.page);
        playVoice("mission-ready");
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
    stopAudio();
    content.replaceChildren();
    const [question, choices, answer, hint] = quiz[index];
    node("p", content, (index + 1) + " из " + quiz.length, "step");
    node("h3", content, question);
    listen(content, "quiz-" + allBlitz.indexOf(quiz[index]), "Послушать ситуацию");
    const buttons = node("div", content, "", "tiles");
    const result = feedbackLine(content);
    support(content, hint);
    choices.forEach(value => {
      const option = node("div", buttons, "", "quiz-option");
      const pick = language(button(option, "", () => {
      if (value !== answer) {
        result.textContent = "Перечитай ситуацию и попробуй другую карточку.";
        return;
      }
      result.textContent = "Верно. " + hint;
      buttons.querySelectorAll(".tile").forEach(item => { item.disabled = true; });
      pick.classList.add("verified");
      playEffect("fx-clear");
      playVoice(tileClips[value]);
      if (index + 1 < quiz.length) button(content, "Следующая ситуация", () => questionAt(index + 1), "secondary").focus();
      else {
        complete(state.page);
        if (homework) {
          node("h3", content, "Досье принято");
          listen(content, "home-win", "Слушать итог");
          if (started) node("p", content, "Твой результат: " + Math.round((Date.now() - started) / 1000) + " сек.");
          node("p", content, "Если первые две миссии тоже готовы, домашка отмечена в кабинете.");
          link(content,"Вернуться в кабинет","../index.html#homework");
        } else next.focus({preventScroll:true});
      }
      }, "tile"), value);
      decorateTile(pick, value);
      const replay = listen(option, tileClips[value], "♪");
      replay.setAttribute("aria-label", "Озвучить «" + value + "»");
    });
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
    const option = button(choices, "", () => select(id), "tile player-card");
    art(option, "media/transfer-world/player-" + id + ".webp", "portrait");
    node("span", option, person.name);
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
    if (state.done[2]) { checkDossier(id); return; }
    details.replaceChildren();
    const person = candidates[id];
    node("h3", details, person.name);
    const digitsToDial = person.extension.split("");
    const code = a("У агента короткий внутренний код.", ["1","2","3"], digits, digitsToDial,
      "Подсказка: в номере 幺 — 1, 零 — 0.", "code-" + id, digitsToDial.map(n => digitWords[Number(n)]).join("、") + "。");
    assemble({...code, listenLabel:"Слушать код"}, details, () => {
      button(details, "Открыть анкету", () => checkDossier(id), "secondary").focus();
    });
  }
  function checkDossier(id) {
    stopAudio();
    details.replaceChildren();
    const person = candidates[id];
    node("h3", details, person.name);
    node("p", details, "Цена контракта: " + person.price.toLocaleString("ru-RU") + " игровых единиц. В клубе 一万.");
    const price = {4000:"六千", 5000:"五千", 6000:"四千"};
    const days = ["星期二","星期四","星期五","法国人","美国人","四千","五千","六千"];
    listen(details, "task-candidate", "Слушать задание");
    const file = a("Из записи возьми страну и день. Затем посчитай остаток бюджета.", ["Национальность","День встречи","Остаток"], days, [person.nation,person.day,price[person.price]], "После 我是 ищи страну с 人, перед 见 — день. Вычти цену из 10 000.", id, person.transcript);
    assemble({...file, listenLabel:"Позвонить игроку"}, details, () => {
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
      renderMission();
      playEffect("fx-stadium");
      playVoice("win");
      parent.querySelector("h3")?.focus({preventScroll:true});
    });
    return;
  }
  const celebration = node("div", parent, "", "celebration");
  node("h3", celebration, "Контракт подписан!").tabIndex = -1;
  node("p", celebration, signedPlayer.name + " теперь в составе Аскара FC.");
  art(celebration, "media/transfer-world/player-" + state.player + ".webp", "signed-portrait");
  const roster = node("ul", celebration, "", "roster");
  for (const name of [...club,signedPlayer.name]) node("li", roster, name);
  node("p", celebration, "Ты завершил 10 уроков абонемента №3. В следующем блоке тебя ждут новые мини-диалоги и подготовка к YCT 1.");
  listen(celebration,"win","Слушать поздравление");
  link(celebration,"В кабинет","../index.html");
}
function renderMission() {
  const mission = missions[state.page];
  board.replaceChildren();
  node("h2", board, mission.title);
  node("p", board, mission.intro, "intro");
  if (!entered && !(mission.signature && state.signed)) {
    const room = world[roomKeys[state.page]];
    button(board, room.action, () => enter(), "enter");
    return;
  }
  const word = world[roomKeys[state.page]].word;
  if (word && !state.signed) {
    const vocab = node("div", board, "", "vocab");
    language(node("b", vocab, word[0]), word[0]);
    node("small", vocab, word[1]);
    node("span", vocab, word[2]);
    listen(vocab, tileClips[word[0]], "Слушать слово");
  }
  if (!homework && state.page === 0) listen(board, "office", "Приветствие штаба");
  if (state.done[state.page] && !mission.signature) node("p",board,"Этап пройден. Можно сыграть ещё раз.","step");
  if (mission.tasks) renderTasks(mission, board);
  else if (mission.quiz) renderQuiz(mission.quiz, board);
  else if (mission.candidate) dossier(board);
  else contract(board);
}
function render() {
  entered = false;
  const room = world[roomKeys[state.page]];
  scene.dataset.room = roomKeys[state.page];
  backdrop.src = "media/transfer-world/" + roomKeys[state.page] + ".webp";
  objective.textContent = room.name;
  prop.textContent = room.object;
  prop.style.setProperty("--prop-x", room.x + "%");
  prop.style.setProperty("--prop-y", room.y + "%");
  markAgent(22,86);
  radio.setAttribute("aria-pressed","false");
  if (state.page === missions.length - 1 && state.signed) markAgent(room.x - 7, room.y + 23);
  renderMission();
  refreshRoute();
}
missions.forEach((_, index) => {
  const key = roomKeys[index];
  const stop = button(route, world[key].name, () => go(index), "secondary");
  if (route.closest(".campaign-map")) {
    const thumbnail = node("img", stop);
    thumbnail.src = "media/transfer-world/" + key + ".webp";
    thumbnail.alt = "";
    thumbnail.width = 144;
    thumbnail.height = 81;
    stop.prepend(thumbnail);
  }
});
previous.addEventListener("click", () => go(state.page - 1));
next.addEventListener("click", () => go(state.page + 1));
prop.addEventListener("click", () => enter());
radio.addEventListener("click", () => playVoice(guideClip(), radio));
function reflectEffects() {
  effects.setAttribute("aria-pressed", String(!state.muted));
  effects.textContent = "Эффекты: " + (state.muted ? "выкл." : "вкл.");
}
effects.addEventListener("click", () => { state.muted = !state.muted; effect.pause(); reflectEffects(); save(); });
reflectEffects();
const guide = document.querySelector("#guide");
document.querySelector("#open-guide")?.addEventListener("click", () => { stopAudio(); effect.pause(); guide.showModal(); });
window.addEventListener("pagehide", () => { stopAudio(); effect.pause(); });
render();
