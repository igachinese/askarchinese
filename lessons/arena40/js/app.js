/* Arena 40 NEON — Complete 8-Episode Interactive Lesson Engine
 * Local file:// safe. Saves under askar.arena40.neon.v1. Zero external requests. */
(function () {
  'use strict';

  var STORAGE_KEY = 'askar.arena40.neon.v1';
  var CHESS_URL = 'https://igachinese.github.io/askarchinese/lessons/chess-talk.html';

  var EPISODES = [
    { id: 0, label: '1. Шахматы клуба' },
    { id: 1, label: '2. Дверь в ложу' },
    { id: 2, label: '3. Своя VIP-ложа' },
    { id: 3, label: '4. Магазин №40' },
    { id: 4, label: '5. Часы-пульт стадиона' },
    { id: 5, label: '6. Перенос матча и пенальти' },
    { id: 6, label: '7. Прямой эфир' },
    { id: 7, label: '8. Гость и финал в зале' }
  ];

  // 8 VIP lounge items — NO text on tile until tapped!
  var VIP_ITEMS = [
    { id: 'football', img: 'media/football-signed.webp', hanzi: '足球', pinyin: 'zúqiú', ru: 'футбольный мяч', audio: 'football' },
    { id: 'goldball', img: 'media/gold-ball.webp', hanzi: '金球', pinyin: 'jīnqiú', ru: 'золотой мяч клуба', audio: null },
    { id: 'silvercup', img: 'media/silver-cup.webp', hanzi: '奖杯', pinyin: 'jiǎngbēi', ru: 'серебряный кубок', audio: null },
    { id: 'crest40', img: 'media/crest-40.webp', hanzi: '队徽', pinyin: 'duìhuī', ru: 'герб клуба 40', audio: null },
    { id: 'table', img: 'media/vip-table.webp', hanzi: '桌子', pinyin: 'zhuōzi', ru: 'стол', audio: null },
    { id: 'teamphoto', img: 'media/team-photo.webp', hanzi: '球队照片', pinyin: 'qiúduì zhàopiàn', ru: 'фотография команды', audio: null },
    { id: 'apple', img: 'media/item-apple.webp', hanzi: '苹果', pinyin: 'píngguǒ', ru: 'яблоко', audio: 'tile-14' },
    { id: 'tea', img: 'media/tea.webp', hanzi: '茶', pinyin: 'chá', ru: 'чай', audio: 'tile-9' }
  ];

  var DRINK_ITEMS = [
    { id: 'water', img: 'media/water.webp', hanzi: '水', pinyin: 'shuǐ', ru: 'вода', audio: 'tile-10' },
    { id: 'tea', img: 'media/tea.webp', hanzi: '茶', pinyin: 'chá', ru: 'чай', audio: 'tile-9' },
    { id: 'apple', img: 'media/item-apple.webp', hanzi: '苹果', pinyin: 'píngguǒ', ru: 'яблоко', audio: 'tile-14' }
  ];

  function defaultState() {
    return {
      ep: 0,
      slow: false,
      reducedMotion: false,
      largeSubs: false,
      chessFallback: false,
      doorOpen: false,
      doorHelp: false,
      loungeItems: {},
      loungeUndo: [],
      loungeSelected: '',
      loungeWindowHour: 7,
      shopCoins: [],
      shopBought: false,
      shopAttempts: 0,
      shopTextShown: false,
      clockSub: 'drink', // 'drink' | 'locker' | 'free'
      drinkHour: 12,
      drinkPicked: '',
      drinkDone: false,
      drinkTextShown: false,
      drinkHelpOpen: false,
      lockerHour: 12,
      lockerTagPicked: false,
      lockerDone: false,
      lockerTextShown: false,
      lockerHelpOpen: false,
      lockerRattle: false,
      freeHour: 5,
      matchPhase: 'ticket', // 'ticket' | 'penalty' | 'done' | 'roleswap'
      ticketHour: 8,
      ticketStamped: false,
      ticketBlocked: false,
      matchTextShown: false,
      matchHelpOpen: false,
      coachCorner: null, // 0 left, 1 right, null random
      penaltyResult: '',
      penaltyGoals: 0,
      swapChildHour: 7,
      swapCoachHour: 8,
      swapFixed: false,
      airHelp: false,
      airStage: 'question', // 'question' | 'dub'
      airDubMuted: false,
      airDubTimer: 0,
      guestHour: 12,
      guestPassed: false,
      guestTextShown: false,
      guestHelpOpen: false,
      guestEditMode: false,
      lastMessage: '',
      lastStatusKind: ''
    };
  }

  var state = defaultState();
  var dubInterval = null;
  var clockDragPointer = null;
  var roomDragPointer = null;
  var roomDragKey = null;
  var paused = false;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          var base = defaultState();
          for (var k in base) {
            if (Object.prototype.hasOwnProperty.call(parsed, k)) base[k] = parsed[k];
          }
          state = base;
        }
      }
    } catch (e) {
      setSaveNote('Локальное сохранение недоступно');
    }
  }

  function saveState() {
    try {
      // Keep undo history bounded
      if (state.loungeUndo.length > 15) state.loungeUndo = state.loungeUndo.slice(-15);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setSaveNote('Сохранено локально');
    } catch (e) {
      setSaveNote('Локальное сохранение отключено');
    }
  }

  function setSaveNote(text) {
    var el = document.getElementById('save-note');
    if (el) el.textContent = text;
  }

  function $(sel) { return document.querySelector(sel); }

  function ico(name) {
    if (name === 'play') return '<svg class="ico ico-fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>';
    if (name === 'lock') return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
    if (name === 'unlock') return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/></svg>';
    if (name === 'tag') return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 13l-7 7-9-9V4h7l9 9z"/><circle cx="8.5" cy="8.5" r="1.5"/></svg>';
    if (name === 'stamp') return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20h14M6 16h12v-2a2 2 0 0 0-2-2h-2V8a2 2 0 1 0-4 0v4H8a2 2 0 0 0-2 2v2z"/></svg>';
    if (name === 'scan') return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7V5h3M17 5h3v2M20 17v2h-3M7 19H4v-2M4 12h16"/></svg>';
    if (name === 'ext') return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 14L20 4M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>';
    if (name === 'undo') return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a5 5 0 1 1 0 10h-2"/></svg>';
    if (name === 'camera') return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/></svg>';
    if (name === 'mic') return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>';
    return '';
  }

  // Mandatory triad: ALWAYS hanzi / pinyin / (Russian translation) together!
  function triad(hanzi, pinyin, ru, large) {
    return '<span class="zh-triad">' +
      '<span class="zh-hanzi' + (large ? ' zh-hanzi-lg' : '') + '" lang="zh-Hans">' + hanzi + '</span>' +
      '<span class="zh-pinyin">' + pinyin + '</span>' +
      '<span class="zh-ru">(' + ru + ')</span>' +
      '</span>';
  }

  function audioPhraseButton(clip, hanzi, pinyin, ru) {
    return '<button class="audio-phrase-btn" type="button" data-action="audio" data-clip="' + clip + '">' +
      '<span class="audio-badge" aria-hidden="true">' + ico('play') + '</span>' +
      triad(hanzi, pinyin, ru, false) +
      '</button>';
  }

  // a20-seven and a20-eight contain BOTH short and full phrases back-to-back — ALWAYS show both!
  function twoTimeSamplesHtml() {
    return '<div class="help-panel">' +
      '<span class="phrase-role">Сравни две записи (в каждой короткий и полный ответ подряд)</span>' +
      '<button class="audio-phrase-btn" type="button" data-action="audio" data-clip="a20-seven">' +
        '<span class="audio-badge" aria-hidden="true">' + ico('play') + '</span>' +
        '<span class="zh-triad">' +
          '<span class="zh-hanzi" lang="zh-Hans">七点。现在七点。</span>' +
          '<span class="zh-pinyin">Qī diǎn. Xiànzài qī diǎn.</span>' +
          '<span class="zh-ru">(Семь часов. Сейчас семь часов.)</span>' +
        '</span>' +
      '</button>' +
      '<button class="audio-phrase-btn" type="button" data-action="audio" data-clip="a20-eight">' +
        '<span class="audio-badge" aria-hidden="true">' + ico('play') + '</span>' +
        '<span class="zh-triad">' +
          '<span class="zh-hanzi" lang="zh-Hans">八点。现在八点。</span>' +
          '<span class="zh-pinyin">Bā diǎn. Xiànzài bā diǎn.</span>' +
          '<span class="zh-ru">(Восемь часов. Сейчас восемь часов.)</span>' +
        '</span>' +
      '</button>' +
    '</div>';
  }


  function renderClockDial(hour, interactive, idPrefix) {
    var nums = '';
    for (var n = 1; n <= 12; n++) {
      var angle = (n * Math.PI) / 6;
      var left = (50 + 39 * Math.sin(angle)).toFixed(2);
      var top = (50 - 39 * Math.cos(angle)).toFixed(2);
      var sel = n === hour ? ' is-selected' : '';
      nums += interactive
        ? '<button type="button" class="clock-num-btn' + sel + '" data-action="set-hour" data-hour="' + n + '" style="left:' + left + '%;top:' + top + '%" aria-label="' + n + ' часов">' + n + '</button>'
        : '<span class="clock-num-btn' + sel + '" style="left:' + left + '%;top:' + top + '%" aria-hidden="true">' + n + '</span>';
    }
    var deg = (hour % 12) * 30;
    return '<div class="clock-console">' +
      '<div class="clock-dial' + (interactive ? ' is-interactive' : '') + '" id="' + idPrefix + '-dial" ' +
      (interactive ? 'tabindex="0" role="slider" aria-label="Стрелка часов стадиона" aria-valuemin="1" aria-valuemax="12" aria-valuenow="' + hour + '"' : 'aria-label="Часы показывают ' + hour + ' часов"') + '>' +
        nums +
        '<div class="clock-hand-minute" aria-hidden="true"></div>' +
        '<div class="clock-hand-hour" id="' + idPrefix + '-hand" style="transform:rotate(' + deg + 'deg)" aria-hidden="true">' +
          (interactive ? '<span class="clock-hand-knob"></span>' : '') +
        '</div>' +
        '<div class="clock-hub" aria-hidden="true"></div>' +
      '</div>' +
      '<div class="clock-readout num" id="' + idPrefix + '-digital">' + String(hour).padStart(2, '0') + ':00</div>' +
    '</div>';
  }

  function renderLoungeProps(editable) {
    var html = '';
    var keys = Object.keys(state.loungeItems);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var item = findVipItem(k);
      if (!item) continue;
      var pos = state.loungeItems[k];
      var sc = pos.scale || 1;
      var selClass = editable && state.loungeSelected === k ? ' is-selected' : '';
      html += '<div class="room-prop' + selClass + '" data-prop="' + k + '" ' +
        'style="transform:translate3d(calc(' + pos.x + 'px - 50%),calc(' + pos.y + 'px - 50%),0) scale(' + sc.toFixed(2) + ')" ' +
        'tabindex="' + (editable ? '0' : '-1') + '" role="' + (editable ? 'button' : 'img') + '" aria-label="' + item.ru + '">' +
        '<img draggable="false" src="' + item.img + '" alt="' + item.ru + '">' +
      '</div>';
    }
    return html;
  }

  function findVipItem(id) {
    for (var i = 0; i < VIP_ITEMS.length; i++) {
      if (VIP_ITEMS[i].id === id) return VIP_ITEMS[i];
    }
    return null;
  }

  function findDrinkItem(id) {
    for (var i = 0; i < DRINK_ITEMS.length; i++) {
      if (DRINK_ITEMS[i].id === id) return DRINK_ITEMS[i];
    }
    return null;
  }

  function setStatus(text, kind) {
    state.lastMessage = text || '';
    state.lastStatusKind = kind || '';
    var el = document.getElementById('live-status');
    if (el) {
      el.textContent = state.lastMessage;
      el.className = 'live-status' + (kind ? ' is-' + kind : '');
    }
  }

  function clearDubTimer() {
    if (dubInterval) {
      clearInterval(dubInterval);
      dubInterval = null;
    }
  }

  function updateChrome() {
    var sel = $('#episode-select');
    if (sel) sel.value = String(state.ep);

    var fill = $('#progress-fill');
    if (fill) {
      var ratio = (state.ep + 1) / EPISODES.length;
      fill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }

    var prevBtn = $('#btn-prev');
    if (prevBtn) prevBtn.disabled = state.ep === 0;

    var nextLabel = $('#btn-next-label');
    if (nextLabel) {
      nextLabel.textContent = state.ep === EPISODES.length - 1 ? 'В начало' : 'Дальше';
    }

    var speedBtn = $('#btn-speed');
    if (speedBtn) {
      speedBtn.textContent = state.slow ? 'Звук ×0,76' : 'Звук ×1';
      speedBtn.setAttribute('aria-pressed', state.slow ? 'true' : 'false');
    }

    var subsBtn = $('#btn-subs');
    if (subsBtn) subsBtn.setAttribute('aria-pressed', state.largeSubs ? 'true' : 'false');
    document.documentElement.classList.toggle('large-subs', !!state.largeSubs);

    var motionBtn = $('#btn-motion');
    if (motionBtn) motionBtn.setAttribute('aria-pressed', state.reducedMotion ? 'true' : 'false');
    document.documentElement.classList.toggle('reduced-motion', !!state.reducedMotion);

    window.ArenaAudio.setSlow(state.slow);
  }

  function render() {
    clearDubTimer();
    updateChrome();

    var left = '';
    var right = '';
    var canvasMode = 'stadium';
    var canvasHour = 8;

    // ---------------------------------------------------------
    // EPISODE 0: Club Chess Board (0–5 min)
    // ---------------------------------------------------------
    if (state.ep === 0) {
      canvasMode = 'stadium';
      canvasHour = 7;
      left = '<h1 class="scene-title">Клубная партия</h1>' +
        '<p class="scene-lead">Сделайте по одному ходу и возвращайтесь в ложу капитана.</p>' +
        '<div class="action-row">' +
          '<a class="btn btn-primary" href="' + CHESS_URL + '" target="_blank" rel="noopener noreferrer">' +
            '<span>Открыть партию клуба</span>' + ico('ext') +
          '</a>' +
          '<button class="btn btn-secondary" type="button" data-action="toggle-chess-fallback" aria-pressed="' + (state.chessFallback ? 'true' : 'false') + '">' +
            'Если доска не открылась' +
          '</button>' +
        '</div>' +
        '<hr class="divider-hair">' +
        audioPhraseButton('my-turn', '该我了。', 'Gāi wǒ le.', 'Мой ход.') +
        audioPhraseButton('your-turn', '该你了。', 'Gāi nǐ le.', 'Твой ход.') +
        audioPhraseButton('bishop', '象', 'xiàng', 'шахматный слон');

      right = '<div class="stage-viewport is-active-scene">' +
          '<img class="stage-bg" src="media/stadium-neon.webp" width="1280" height="720" alt="Вечерний изумрудный стадион">' +
          '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
          '<div class="stage-overlay">' +
            (state.chessFallback
              ? '<div class="chess-piece-stage">' +
                  '<div class="chess-glyph" aria-hidden="true">&#9821;</div>' +
                  '<p class="scene-lead">Чья очередь ходить слоном?</p>' +
                  '<div class="action-row">' +
                    '<button class="btn btn-primary" type="button" data-action="audio" data-clip="bishop">' + ico('play') + '<span>Послушать фигуру</span></button>' +
                  '</div>' +
                '</div>'
              : '<div class="chess-piece-stage">' +
                  '<img src="media/crest-40.webp" width="110" height="110" alt="Герб клуба 40">' +
                  '<p class="scene-lead">После двух полуходов вернитесь сюда — вечерний матч ждёт капитана.</p>' +
                '</div>') +
          '</div>' +
        '</div>';
    }

    // ---------------------------------------------------------
    // EPISODE 1: Door to the VIP Lounge (5–7 min) — Fixed 8:00
    // ---------------------------------------------------------
    if (state.ep === 1) {
      canvasMode = 'stadium';
      canvasHour = 8;
      left = '<h1 class="scene-title">Дверь в VIP-ложу</h1>' +
        '<p class="scene-lead">Посмотри на неподвижные часы на входе. Тренер задаёт вопрос, а капитан называет час.</p>' +
        '<div class="phrase-surface phrase-surface-coach">' +
          '<span class="phrase-role">Спрашивает тренер</span>' +
          triad('现在几点？', 'Xiànzài jǐ diǎn?', 'Который сейчас час?', true) +
        '</div>' +
        '<div class="action-row">' +
          '<button class="btn btn-primary" type="button" data-action="open-door">' +
            ico(state.doorOpen ? 'unlock' : 'lock') +
            '<span>' + (state.doorOpen ? 'Дверь открыта' : 'Открыть дверь в ложу') + '</span>' +
          '</button>' +
          '<button class="btn btn-secondary" type="button" data-action="toggle-door-help" aria-pressed="' + (state.doorHelp ? 'true' : 'false') + '">' +
            'Послушать два ответа' +
          '</button>' +
        '</div>' +
        (state.doorHelp ? twoTimeSamplesHtml() : '');

      right = '<div class="stage-viewport' + (state.doorOpen ? ' is-active-scene' : '') + '">' +
          '<img class="stage-bg" src="media/stadium-neon.webp" width="1280" height="720" alt="Стадион на 8 часов">' +
          '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
          '<div class="scene-hud-bar">' +
            '<span class="scene-hud-chip">Вход в ложу капитана</span>' +
            '<span class="scene-hud-chip">' + (state.doorOpen ? 'Доступ открыт' : 'Ожидание ответа') + '</span>' +
          '</div>' +
          '<div class="stage-overlay">' +
            '<div class="vip-door-frame">' +
              renderClockDial(8, false, 'door') +
              '<div class="vip-door-status' + (state.doorOpen ? ' is-open' : '') + '">' +
                (state.doorOpen ? 'Ложа открыта — добро пожаловать, капитан!' : 'Назови час, чтобы открыть дверь') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    // ---------------------------------------------------------
    // EPISODE 2: Own VIP Lounge (7–12 min) — Pick 3, drag/tap/resize/undo
    // ---------------------------------------------------------
    if (state.ep === 2) {
      canvasMode = 'lounge-window';
      canvasHour = state.loungeWindowHour;
      var placedCount = Object.keys(state.loungeItems).length;
      var selItem = state.loungeSelected ? findVipItem(state.loungeSelected) : null;

      var trayHtml = '<div class="item-grid" role="group" aria-label="Предметы для VIP-ложи">';
      for (var v = 0; v < VIP_ITEMS.length; v++) {
        var vi = VIP_ITEMS[v];
        var isSel = state.loungeSelected === vi.id;
        var isPlaced = !!state.loungeItems[vi.id];
        trayHtml += '<button type="button" class="item-tile' + (isSel ? ' is-selected' : '') + (isPlaced ? ' is-placed' : '') + '" ' +
          'data-action="vip-pick" data-item="' + vi.id + '" aria-label="' + vi.ru + '" aria-pressed="' + (isPlaced ? 'true' : 'false') + '">' +
          '<img draggable="false" src="' + vi.img + '" alt="">' +
        '</button>';
      }
      trayHtml += '</div>';

      // Selected item reveals full triad ONLY when tapped!
      var selectedPanel = '';
      if (selItem) {
        selectedPanel = '<div class="phrase-surface">' +
          '<span class="phrase-role">Выбранный предмет</span>' +
          (selItem.audio
            ? audioPhraseButton(selItem.audio, selItem.hanzi, selItem.pinyin, selItem.ru)
            : triad(selItem.hanzi, selItem.pinyin, selItem.ru, false)) +
        '</div>';
      } else {
        selectedPanel = '<p class="save-note">Нажми на предмет — откроется слово, и вещь появится в зале. Выбери до 3 предметов.</p>';
      }

      left = '<h1 class="scene-title">Твоя VIP-ложа</h1>' +
        '<p class="scene-lead">Выбери 3 предмета. Двигай их пальцем, мышью или нажми на предмет и потом на место в зале.</p>' +
        trayHtml +
        selectedPanel;

      right = '<div class="stage-viewport is-active-scene" id="lounge-stage">' +
          '<img class="stage-bg" src="media/lounge-neon.webp" width="1280" height="720" alt="Вечерняя VIP-ложа с панорамным окном на стадион">' +
          '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
          '<div class="scene-hud-bar">' +
            '<span class="scene-hud-chip num">В зале: ' + placedCount + ' из 3</span>' +
            '<button class="scene-hud-chip" type="button" data-action="toggle-window-hour">' +
              'За окном ' + String(state.loungeWindowHour).padStart(2, '0') + ':00' +
            '</button>' +
          '</div>' +
          '<div class="lounge-dropzone" id="lounge-dropzone" aria-label="Пространство VIP-ложи">' +
            renderLoungeProps(true) +
          '</div>' +
        '</div>' +
        '<div class="action-row">' +
          '<button class="btn btn-secondary" type="button" data-action="vip-scale" data-delta="-0.15"' + (!selItem || !state.loungeItems[selItem.id] ? ' disabled' : '') + '>Меньше</button>' +
          '<button class="btn btn-secondary" type="button" data-action="vip-scale" data-delta="0.15"' + (!selItem || !state.loungeItems[selItem.id] ? ' disabled' : '') + '>Больше</button>' +
          '<button class="btn btn-secondary" type="button" data-action="vip-remove"' + (!selItem || !state.loungeItems[selItem.id] ? ' disabled' : '') + '>Убрать</button>' +
          '<button class="btn btn-secondary" type="button" data-action="vip-undo"' + (state.loungeUndo.length === 0 ? ' disabled' : '') + '>' + ico('undo') + '<span>Отменить</span></button>' +
        '</div>' +
        '<div class="phrase-surface phrase-surface-coach vip-ask">' +
          '<span class="phrase-role">Куда поставим мяч? (Читает тренер)</span>' +
          '<div class="action-row">' +
            triad('左', 'zuǒ', 'слева', false) +
            triad('右', 'yòu', 'справа', false) +
          '</div>' +
        '</div>';
    }

    // ---------------------------------------------------------
    // EPISODE 3: Club Shop — Jersey #40, 20 yuan wallet, price 18 (12–15 min)
    // ---------------------------------------------------------
    if (state.ep === 3) {
      canvasMode = 'stadium';
      canvasHour = 6;
      var cashTotal = 0;
      for (var c = 0; c < state.shopCoins.length; c++) cashTotal += state.shopCoins[c];
      var remaining = 20 - cashTotal;

      left = '<h1 class="scene-title">Магазин клуба</h1>' +
        '<p class="scene-lead">У тебя 20 юаней. Послушай цену майки №40 и собери точную сумму монетами, чтобы получить бирку шкафчика.</p>' +
        '<div class="action-row">' +
          '<button class="btn btn-primary" type="button" data-action="audio" data-clip="p18">' +
            ico('play') + '<span>Послушать продавца</span>' +
          '</button>' +
          '<button class="btn btn-secondary" type="button" data-action="toggle-shop-text" aria-pressed="' + (state.shopTextShown ? 'true' : 'false') + '">' +
            'Показать слова' +
          '</button>' +
        '</div>' +
        (state.shopTextShown
          ? '<div class="phrase-surface">' +
              audioPhraseButton('p18', '十八块。', 'Shíbā kuài.', '18 юаней.') +
              audioPhraseButton('jersey', '球衣', 'qiúyī', 'футбольная майка') +
              audioPhraseButton('price', '多少钱？', 'Duōshao qián?', 'Сколько стоит?') +
            '</div>'
          : '') +
        (state.shopBought
          ? '<div class="phrase-surface">' +
              '<span class="phrase-role">Бирка шкафчика №40 получена!</span>' +
              audioPhraseButton('thanks', '谢谢！', 'Xièxie!', 'Спасибо!') +
            '</div>'
          : '');

      right = '<div class="stage-viewport' + (state.shopBought ? ' is-active-scene' : '') + '">' +
          '<img class="stage-bg" src="media/stadium-neon.webp" width="1280" height="720" alt="Вечерний стадион">' +
          '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
          '<div class="stage-overlay">' +
            '<div class="shop-stage-inner">' +
              '<img class="jersey-showcase" src="media/captain-jersey.webp" width="210" height="205" alt="Золотая форма капитана номер 40">' +
              (state.shopBought
                ? '<div class="locker-tag-chip is-selected">' + ico('tag') + '<span>Бирка шкафчика №40 получена</span></div>' +
                  '<button class="btn btn-secondary" type="button" data-action="shop-retry">Повторить оплату</button>'
                : '<div class="cash-counter num">' + cashTotal + ' ¥ <span class="save-note">(в кошельке осталось ' + remaining + ' ¥)</span></div>' +
                  '<div class="coin-rack">' +
                    '<button class="coin-btn" type="button" data-action="shop-coin" data-val="10">10 ¥</button>' +
                    '<button class="coin-btn" type="button" data-action="shop-coin" data-val="5">5 ¥</button>' +
                    '<button class="coin-btn" type="button" data-action="shop-coin" data-val="2">2 ¥</button>' +
                    '<button class="coin-btn" type="button" data-action="shop-coin" data-val="1">1 ¥</button>' +
                  '</div>' +
                  '<div class="action-row">' +
                    '<button class="btn btn-secondary" type="button" data-action="shop-undo"' + (state.shopCoins.length === 0 ? ' disabled' : '') + '>Убрать монету</button>' +
                    '<button class="btn btn-secondary" type="button" data-action="shop-clear"' + (state.shopCoins.length === 0 ? ' disabled' : '') + '>Сброс</button>' +
                    '<button class="btn btn-primary" type="button" data-action="shop-pay">Оплатить</button>' +
                  '</div>') +
            '</div>' +
          '</div>' +
        '</div>';
    }

    // ---------------------------------------------------------
    // EPISODE 4: Arena Time Console — 2 Rounds + Free Stadium Light Mode (15–24 min)
    // ---------------------------------------------------------
    if (state.ep === 4) {
      canvasMode = 'stadium';
      var sub = state.clockSub;
      var activeHour = sub === 'drink' ? state.drinkHour : (sub === 'locker' ? state.lockerHour : state.freeHour);
      canvasHour = activeHour;

      var modeTabs = '<div class="action-row" role="tablist" aria-label="Режимы часов">' +
        '<button class="btn btn-secondary' + (sub === 'drink' ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (sub === 'drink') + '" data-action="clock-sub" data-sub="drink">Раунд 1: вода</button>' +
        '<button class="btn btn-secondary' + (sub === 'locker' ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (sub === 'locker') + '" data-action="clock-sub" data-sub="locker">Раунд 2: шкафчик</button>' +
        '<button class="btn btn-secondary' + (sub === 'free' ? ' is-active' : '') + '" type="button" role="tab" aria-selected="' + (sub === 'free') + '" data-action="clock-sub" data-sub="free">Свет стадиона</button>' +
      '</div>';

      var subBody = '';
      var stageDock = '';

      if (sub === 'drink') {
        var dGrid = '<div class="item-grid item-grid-drinks">';
        for (var di = 0; di < DRINK_ITEMS.length; di++) {
          var dr = DRINK_ITEMS[di];
          dGrid += '<button type="button" class="item-tile' + (state.drinkPicked === dr.id ? ' is-selected' : '') + '" ' +
            'data-action="drink-pick" data-item="' + dr.id + '" aria-label="' + dr.ru + '">' +
            '<img draggable="false" src="' + dr.img + '" alt="">' +
          '</button>';
        }
        dGrid += '</div>';

        var selDrink = state.drinkPicked ? findDrinkItem(state.drinkPicked) : null;
        subBody = '<p class="scene-lead">Послушай запись, поверни красную стрелку на нужный час и подай игроку воду вместо чая.</p>' +
          '<div class="action-row">' +
            '<button class="btn btn-primary" type="button" data-action="audio" data-clip="a20-clock">' + ico('play') + '<span>Послушать время</span></button>' +
            '<button class="btn btn-secondary" type="button" data-action="toggle-drink-text" aria-pressed="' + (state.drinkTextShown ? 'true' : 'false') + '">Показать слова</button>' +
            '<button class="btn btn-secondary" type="button" data-action="toggle-drink-help" aria-pressed="' + (state.drinkHelpOpen ? 'true' : 'false') + '">Сравнить 7 и 8</button>' +
          '</div>' +
          (state.drinkTextShown
            ? '<div class="phrase-surface">' + audioPhraseButton('a20-clock', '现在七点。', 'Xiànzài qī diǎn.', 'Сейчас семь часов.') + '</div>'
            : '') +
          dGrid +
          (selDrink
            ? '<div class="phrase-surface">' + audioPhraseButton(selDrink.audio, selDrink.hanzi, selDrink.pinyin, selDrink.ru) + '</div>'
            : '') +
          '<div class="action-row">' +
            '<button class="btn btn-primary" type="button" data-action="check-drink">Подать напиток</button>' +
            (state.drinkDone ? '<button class="btn btn-secondary" type="button" data-action="clock-sub" data-sub="locker">К шкафчику с формой</button>' : '') +
          '</div>' +
          (state.drinkHelpOpen ? twoTimeSamplesHtml() : '');

        stageDock = '<div class="scene-interactive-dock' + (state.drinkDone ? ' is-open' : '') + '">' +
          '<div><strong>' + (state.drinkDone ? 'Вода подана ровно в 07:00!' : 'Бар команды') + '</strong>' +
          '<p class="save-note">' + (state.drinkDone ? 'Прожекторы стадиона горят, капитан готов к разминке.' : 'Выстави час на циферблате и выбери напиток.') + '</p></div>' +
          (state.drinkDone ? '<img src="media/water.webp" width="56" height="64" alt="Вода">' : '') +
        '</div>';
      } else if (sub === 'locker') {
        subBody = '<p class="scene-lead">Послушай новое время. Выстави час и перетащи бирку №40 на шкафчик (или нажми бирку и шкафчик), чтобы надеть золотую форму.</p>' +
          '<div class="action-row">' +
            '<button class="btn btn-primary" type="button" data-action="audio" data-clip="a3">' + ico('play') + '<span>Послушать время</span></button>' +
            '<button class="btn btn-secondary" type="button" data-action="toggle-locker-text" aria-pressed="' + (state.lockerTextShown ? 'true' : 'false') + '">Показать слова</button>' +
            '<button class="btn btn-secondary" type="button" data-action="toggle-locker-help" aria-pressed="' + (state.lockerHelpOpen ? 'true' : 'false') + '">Сравнить 7 и 8</button>' +
          '</div>' +
          (state.lockerTextShown
            ? '<div class="phrase-surface">' + audioPhraseButton('a3', '现在八点。', 'Xiànzài bā diǎn.', 'Сейчас восемь часов.') + '</div>'
            : '') +
          (state.lockerHelpOpen ? twoTimeSamplesHtml() : '');

        stageDock = '<div class="scene-interactive-dock' + (state.lockerDone ? ' is-open' : (state.lockerRattle ? ' is-locked-shake' : '')) + '" id="locker-dock">' +
          (state.lockerDone
            ? '<div><strong>Шкафчик открылся в 08:00 — золотая форма №40 на капитане!</strong>' +
                '<p class="save-note">Футболисты вышли на поле под прожекторами.</p>' +
                '<div class="action-row"><button class="btn btn-secondary" type="button" data-action="locker-reset">Повторить раунд</button></div>' +
              '</div>' +
              '<img src="media/captain-jersey.webp" width="96" height="94" alt="Золотая форма капитана 40">'
            : '<div class="action-row">' +
                '<button type="button" class="locker-tag-chip' + (state.lockerTagPicked ? ' is-selected' : '') + '" id="locker-tag" draggable="true" data-action="locker-pick-tag">' +
                  ico('tag') + '<span>Бирка №40</span>' +
                '</button>' +
                '<button type="button" class="locker-door" id="locker-door" data-action="locker-apply">' +
                  ico('lock') + '<span>Шкафчик формы (приложи бирку)</span>' +
                '</button>' +
              '</div>') +
        '</div>';
      } else {
        subBody = '<p class="scene-lead">Свободный режим пульта! Вращай красную стрелку по кругу и смотри, как живёт стадион.</p>' +
          '<div class="phrase-surface">' +
            '<span class="phrase-role">Что происходит на арене</span>' +
            '<p>5–6 часов — выезжает машина для газона. 7 часов — включаются прожекторы. 8 часов — выходят футболисты. 9–12 — вечерняя тишина.</p>' +
          '</div>' +
          twoTimeSamplesHtml();

        stageDock = '<div class="scene-interactive-dock is-open">' +
          '<div><strong>Пульт арены</strong><p class="save-note" id="world-desc">' + window.ArenaWorld.describeHourState(activeHour) + '</p></div>' +
        '</div>';
      }

      left = '<h1 class="scene-title">Арена времени</h1>' +
        modeTabs +
        subBody;

      right = '<div class="stage-viewport is-active-scene">' +
          '<img class="stage-bg" src="media/stadium-neon.webp" width="1280" height="720" alt="Стадион под управлением часов">' +
          '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
          '<div class="scene-hud-bar">' +
            '<span class="scene-hud-chip" id="world-hud-desc">' + window.ArenaWorld.describeHourState(activeHour) + '</span>' +
          '</div>' +
          '<div class="stage-overlay">' +
            renderClockDial(activeHour, true, 'arena') +
          '</div>' +
        '</div>' +
        stageDock;
    }

    // ---------------------------------------------------------
    // EPISODE 5: New Day — Match Rescheduled + Turnstile + 3/4 Penalty + Role Swap (24–32 min)
    // ---------------------------------------------------------
    if (state.ep === 5) {
      var mp = state.matchPhase;
      canvasMode = mp === 'penalty' || mp === 'done' ? 'penalty' : 'stadium';
      canvasHour = mp === 'roleswap' ? state.swapCoachHour : state.ticketHour;

      if (mp === 'ticket') {
        left = '<h1 class="scene-title">Матч перенесли!</h1>' +
          '<p class="scene-lead">Стадион на профилактике, старый билет на 08:00 больше не открывает турникет. Слушай тренера, переведи часы, поставь штамп и проведи билет через сканер.</p>' +
          '<div class="phrase-surface phrase-surface-coach">' +
            '<span class="phrase-role">Объявляет тренер (живым голосом)</span>' +
            '<div class="action-row">' +
              '<button class="btn btn-secondary" type="button" data-action="toggle-match-text" aria-pressed="' + (state.matchTextShown ? 'true' : 'false') + '">Показать объявление и вопрос</button>' +
              '<button class="btn btn-secondary" type="button" data-action="toggle-match-help" aria-pressed="' + (state.matchHelpOpen ? 'true' : 'false') + '">Сравнить 7 и 8</button>' +
            '</div>' +
            (state.matchTextShown
              ? triad('七点比赛。', 'Qī diǎn bǐsài.', 'Матч в семь.', true) +
                '<hr class="divider-hair">' +
                triad('几点比赛？', 'Jǐ diǎn bǐsài?', 'Во сколько матч?', false)
              : '<p class="save-note">Сначала послушай тренера без подсказки на экране.</p>') +
          '</div>' +
          (state.matchHelpOpen ? twoTimeSamplesHtml() : '') +
          '<div class="ticket-pass' + (state.ticketStamped ? ' is-stamped' : ' is-expired') + '" id="match-ticket" draggable="true">' +
            '<div>' +
              '<div class="save-note">Билет на завтрашний матч</div>' +
              '<span class="ticket-old-time">08:00</span>' +
              (state.ticketStamped ? ' <span class="ticket-new-time">' + String(state.ticketHour).padStart(2, '0') + ':00</span>' : '') +
            '</div>' +
            '<button class="btn btn-primary" type="button" data-action="stamp-ticket">' + ico('stamp') + '<span>Поставить штамп</span></button>' +
          '</div>' +
          '<div class="turnstile-slot' + (state.ticketBlocked ? ' is-blocked' : '') + '" id="turnstile-scanner">' +
            '<span>Турникет стадиона (перетащи билет или нажми сканер)</span>' +
            '<button class="btn btn-secondary" type="button" data-action="scan-ticket">' + ico('scan') + '<span>Сканировать</span></button>' +
          '</div>';

        right = '<div class="stage-viewport is-active-scene">' +
            '<img class="stage-bg" src="media/stadium-neon.webp" width="1280" height="720" alt="Вечерний стадион перед переносом матча">' +
            '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
            '<div class="scene-hud-bar">' +
              '<span class="scene-hud-chip">Билет: ' + (state.ticketStamped ? 'штамп ' + String(state.ticketHour).padStart(2, '0') + ':00' : 'старый 08:00 перечёркнут') + '</span>' +
            '</div>' +
            '<div class="stage-overlay">' +
              renderClockDial(state.ticketHour, true, 'ticket') +
            '</div>' +
          '</div>';
      } else if (mp === 'penalty' || mp === 'done') {
        var goalUnlocked = state.penaltyGoals >= 1;
        left = '<h1 class="scene-title">' + (goalUnlocked ? 'Гол! Эфир открыт!' : 'Пенальти капитана') + '</h1>' +
          '<p class="scene-lead">' + (goalUnlocked
            ? 'Турникет пропустил команду, мяч в сетке! Можно идти в прямой эфир или поменяться ролями.'
            : 'Турникет открыт! Тренер тайно выбирает угол для вратаря, а капитан бьёт влево или вправо (нажатием, свайпом по воротам или клавишами ← / →).') + '</p>' +
          '<div class="phrase-surface">' +
            '<span class="phrase-role">Угол удара (нажми, смахни по полю или назови вслух)</span>' +
            '<div class="penalty-targets">' +
              '<button class="btn btn-secondary" type="button" data-action="penalty-kick" data-side="0">' + triad('左', 'zuǒ', 'влево', false) + '</button>' +
              '<button class="btn btn-secondary" type="button" data-action="penalty-kick" data-side="1">' + triad('右', 'yòu', 'вправо', false) + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="phrase-surface phrase-surface-coach">' +
            '<span class="phrase-role">Секретный выбор тренера (клавиши Q влево / E вправо)</span>' +
            '<div class="action-row">' +
              '<button class="btn btn-quiet" type="button" data-action="coach-corner" data-side="0">Спрятать: угол 1</button>' +
              '<button class="btn btn-quiet" type="button" data-action="coach-corner" data-side="1">Спрятать: угол 2</button>' +
              '<span class="save-note">' + (state.coachCorner === null ? 'Авто-вратарь' : 'Угол вратаря засекречен') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="action-row">' +
            (goalUnlocked ? '<button class="btn btn-primary" type="button" data-action="goto" data-ep="6">Открыть прямой эфир</button>' : '') +
            '<button class="btn btn-secondary" type="button" data-action="start-roleswap">Поменяться ролями</button>' +
            '<button class="btn btn-quiet" type="button" data-action="reset-ticket">Назад к билету</button>' +
          '</div>';

        right = '<div class="stage-viewport is-active-scene" id="penalty-stage">' +
            '<img class="stage-bg" src="media/stadium-neon.webp" width="1280" height="720" alt="Ворота вечернего стадиона в три четверти">' +
            '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
            '<div class="scene-hud-bar">' +
              '<span class="scene-hud-chip num">Голы: ' + state.penaltyGoals + '</span>' +
              '<span class="scene-hud-chip">' + (state.penaltyResult === 'goal' ? 'ГОЛ!' : (state.penaltyResult === 'saved' ? 'Сейв — бей сразу ещё!' : 'Выбери угол удара')) + '</span>' +
            '</div>' +
          '</div>';
      } else {
        // Role-swap mode: child picks match hour, coach deliberately puts wrong hour, captain fixes!
        left = '<h1 class="scene-title">Смена ролей: капитан проверяет тренера</h1>' +
          '<p class="scene-lead">Аскар выбирает час нового матча. Тренер «ошибся» на часах — поправь тренера!</p>' +
          '<div class="action-row">' +
            '<span class="phrase-role">Капитан назначил матч на:</span>' +
            [6, 7, 8, 9].map(function (hr) {
              return '<button class="btn btn-secondary' + (state.swapChildHour === hr ? ' is-active' : '') + '" type="button" data-action="swap-pick-hour" data-hour="' + hr + '">' + hr + ':00</button>';
            }).join('') +
          '</div>' +
          '<div class="phrase-surface">' +
            '<span class="phrase-role">Исправь стрелку часов на ' + state.swapChildHour + ':00 и нажми проверку</span>' +
            '<div class="action-row">' +
              '<button class="btn btn-primary" type="button" data-action="swap-check">Проверить исправление</button>' +
              '<button class="btn btn-secondary" type="button" data-action="back-to-penalty">К пенальти</button>' +
            '</div>' +
          '</div>';

        right = '<div class="stage-viewport is-active-scene">' +
            '<img class="stage-bg" src="media/stadium-neon.webp" width="1280" height="720" alt="Стадион в режиме смены ролей">' +
            '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
            '<div class="scene-hud-bar">' +
              '<span class="scene-hud-chip">Нужный час: ' + String(state.swapChildHour).padStart(2, '0') + ':00</span>' +
              '<span class="scene-hud-chip">' + (state.swapFixed ? 'Тренер исправлен!' : 'Тренер ошибся!') + '</span>' +
            '</div>' +
            '<div class="stage-overlay">' +
              renderClockDial(state.swapCoachHour, true, 'swap') +
            '</div>' +
          '</div>';
      }
    }

    // ---------------------------------------------------------
    // EPISODE 6: Live Broadcast (32–37 min) — Same 8:00 check + Optional Dubbing
    // ---------------------------------------------------------
    if (state.ep === 6) {
      canvasMode = 'stadium';
      canvasHour = 8;

      left = '<h1 class="scene-title">Прямой эфир</h1>' +
        '<p class="scene-lead">Те же часы на 8 и тот же вопрос, что у входа. Сначала без образца — потом короткая сцена комментатора по желанию.</p>' +
        '<div class="phrase-surface phrase-surface-coach">' +
          '<span class="phrase-role">Вопрос в прямом эфире (читает тренер)</span>' +
          triad('现在几点？', 'Xiànzài jǐ diǎn?', 'Который сейчас час?', true) +
        '</div>' +
        '<div class="action-row">' +
          '<button class="btn btn-secondary" type="button" data-action="toggle-air-help" aria-pressed="' + (state.airHelp ? 'true' : 'false') + '">Послушать два ответа</button>' +
          '<button class="btn btn-primary" type="button" data-action="toggle-air-stage">' +
            ico('mic') + '<span>' + (state.airStage === 'dub' ? 'Скрыть сцену дубляжа' : 'Сцена комментатора') + '</span>' +
          '</button>' +
        '</div>' +
        (state.airHelp ? twoTimeSamplesHtml() : '') +
        (state.airStage === 'dub'
          ? '<div class="phrase-surface">' +
              '<span class="phrase-role">Сцена комментатора (можно отказаться от дубляжа и сказать только час)</span>' +
              '<div class="action-row">' +
                '<button class="btn btn-secondary" type="button" data-action="toggle-dub-mute" aria-pressed="' + (state.airDubMuted ? 'true' : 'false') + '">' +
                  (state.airDubMuted ? 'Озвучка комментатора выключена (дубляж)' : 'Выключить озвучку для дубляжа') +
                '</button>' +
                '<button class="btn btn-primary" type="button" data-action="play-dub-scene">' +
                  ico('play') + '<span>Запустить 5 секунд эфира</span>' +
                '</button>' +
              '</div>' +
              '<p class="save-note" id="dub-status">' + (state.airDubMuted ? 'Пауза 5 секунд: озвучь час сам, без голоса диктора.' : 'Сначала прозвучит диктор, затем пауза для твоего голоса.') + '</p>' +
              '<button class="btn btn-quiet" type="button" data-action="skip-dub">Без дубляжа — только назвать час</button>' +
            '</div>'
          : '') +
        '<div class="action-row">' +
        '</div>';

      right = '<div class="stage-viewport is-active-scene">' +
          '<img class="stage-bg" src="media/stadium-neon.webp" width="1280" height="720" alt="Прямой эфир с вечернего стадиона">' +
          '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
          '<div class="scene-hud-bar">' +
            '<span class="scene-hud-chip">Прямой эфир АСКАР FC 40</span>' +
            '<span class="scene-hud-chip" id="air-badge">' + (state.airStage === 'dub' ? 'Микрофон открыт' : 'Эфир готов') + '</span>' +
          '</div>' +
          '<div class="stage-overlay">' +
            renderClockDial(8, false, 'air') +
          '</div>' +
        '</div>';
    }

    // ---------------------------------------------------------
    // EPISODE 7: New Context — Guest at VIP Lounge + Celebration Photo (37–40 min)
    // ---------------------------------------------------------
    if (state.ep === 7) {
      canvasMode = state.guestPassed ? 'lounge-window' : 'stadium';
      canvasHour = state.guestPassed ? 7 : state.guestHour;

      if (!state.guestPassed) {
        left = '<h1 class="scene-title">Гость у VIP-зала</h1>' +
          '<p class="scene-lead">Новый контекст! Ведущий назначает встречу. Поставь нужный час на гостевом пропуске и передай время охране.</p>' +
          '<div class="phrase-surface phrase-surface-coach">' +
            '<span class="phrase-role">Говорит ведущий (читает тренер)</span>' +
            '<div class="action-row">' +
              '<button class="btn btn-secondary" type="button" data-action="toggle-guest-text" aria-pressed="' + (state.guestTextShown ? 'true' : 'false') + '">Показать фразу встречи</button>' +
              '<button class="btn btn-secondary" type="button" data-action="toggle-guest-help" aria-pressed="' + (state.guestHelpOpen ? 'true' : 'false') + '">Послушать 7 и 8</button>' +
            '</div>' +
            (state.guestTextShown
              ? triad('七点见！', 'Qī diǎn jiàn!', 'Увидимся в семь!', true)
              : '<p class="save-note">Послушай ведущего и выставь время на пропуске.</p>') +
          '</div>' +
          (state.guestHelpOpen ? twoTimeSamplesHtml() : '') +
          '<div class="action-row">' +
            '<button class="btn btn-primary" type="button" data-action="pass-guest">Передать гостевой пропуск</button>' +
          '</div>';

        right = '<div class="stage-viewport is-active-scene">' +
            '<img class="stage-bg" src="media/stadium-neon.webp" width="1280" height="720" alt="Вход в VIP-зал вечером">' +
            '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
            '<div class="scene-hud-bar">' +
              '<span class="scene-hud-chip">Гостевой пропуск</span>' +
              '<span class="scene-hud-chip num">' + String(state.guestHour).padStart(2, '0') + ':00</span>' +
            '</div>' +
            '<div class="stage-overlay">' +
              renderClockDial(state.guestHour, true, 'guest') +
            '</div>' +
          '</div>';
      } else {
        var traySwap = '';
        if (state.guestEditMode) {
          traySwap = '<div class="item-grid">';
          for (var gi = 0; gi < VIP_ITEMS.length; gi++) {
            var gItem = VIP_ITEMS[gi];
            var gPlaced = !!state.loungeItems[gItem.id];
            traySwap += '<button type="button" class="item-tile' + (state.loungeSelected === gItem.id ? ' is-selected' : '') + (gPlaced ? ' is-placed' : '') + '" ' +
              'data-action="vip-pick" data-item="' + gItem.id + '" aria-label="' + gItem.ru + '">' +
              '<img draggable="false" src="' + gItem.img + '" alt="">' +
            '</button>';
          }
          traySwap += '</div>' +
            '<div class="action-row">' +
              '<button class="btn btn-secondary" type="button" data-action="vip-remove"' + (!state.loungeSelected || !state.loungeItems[state.loungeSelected] ? ' disabled' : '') + '>Убрать выбранный</button>' +
              '<button class="btn btn-secondary" type="button" data-action="vip-undo"' + (state.loungeUndo.length === 0 ? ' disabled' : '') + '>' + ico('undo') + '<span>Отменить</span></button>' +
            '</div>';
        }

        // Honest completion text — NEVER claims "умеешь говорить" automatically!
        left = '<h1 class="scene-title">Гость в твоём VIP-зале!</h1>' +
          '<p class="scene-lead">Пропуск на 07:00 принят. Вот зал с твоими предметами и вечерним стадионом за окном.</p>' +
          '<div class="phrase-surface">' +
            triad('七点见！', 'Qī diǎn jiàn!', 'Увидимся в семь!', false) +
            audioPhraseButton('thanks', '谢谢！', 'Xièxie!', 'Спасибо!') +
          '</div>' +
          '<div class="action-row">' +
            '<button class="btn btn-primary" type="button" data-action="save-club-photo">' + ico('camera') + '<span>Сохранить фото зала</span></button>' +
            '<button class="btn btn-secondary" type="button" data-action="toggle-guest-edit" aria-pressed="' + (state.guestEditMode ? 'true' : 'false') + '">' +
              (state.guestEditMode ? 'Готово' : 'Поменять один предмет') +
            '</button>' +
          '</div>' +
          traySwap +
          '<div class="action-row">' +
            '<button class="btn btn-quiet" type="button" data-action="guest-reset">Повторить пропуск</button>' +
          '</div>';

        right = '<div class="stage-viewport is-active-scene" id="lounge-stage">' +
            '<img class="stage-bg" src="media/lounge-neon.webp" width="1280" height="720" alt="Праздничный VIP-зал Аскар FC 40">' +
            '<canvas class="stage-canvas" id="arena-canvas" aria-hidden="true"></canvas>' +
            '<div class="scene-hud-bar">' +
              '<span class="scene-hud-chip">Клуб 40 — Пропуск 07:00</span>' +
              '<span class="scene-hud-chip">Гость в зале</span>' +
            '</div>' +
            '<div class="lounge-dropzone' + (state.guestEditMode ? '' : ' is-readonly') + '" id="lounge-dropzone">' +
              renderLoungeProps(state.guestEditMode) +
            '</div>' +
          '</div>';
      }
    }

    var workspace = $('#workspace');
    workspace.innerHTML =
      '<section class="action-pane">' +
        left +
        '<div class="live-status' + (state.lastStatusKind ? ' is-' + state.lastStatusKind : '') + '" id="live-status" role="status" aria-live="polite">' + state.lastMessage + '</div>' +
      '</section>' +
      '<section class="world-stage" aria-label="Сцена стадиона">' +
        right +
      '</section>';

    // Attach canvas world renderer
    var canvas = $('#arena-canvas');
    if (canvas && window.ArenaWorld) {
      window.ArenaWorld.attach(canvas, canvasMode, canvasHour);
    }

    // Bind interactive scenes
    if (state.ep === 2 || (state.ep === 7 && state.guestPassed && state.guestEditMode)) {
      bindLoungeInteractions();
    }
    if (state.ep === 4) {
      bindClockDrag('arena-dial', function (h) { setEpisode4Hour(h); }, function () {
        if (state.clockSub === 'drink') checkDrinkRound();
        else if (state.clockSub === 'locker') tryOpenLocker();
      });
      if (state.clockSub === 'locker' && !state.lockerDone) {
        bindLockerDragDrop();
      }
    }
    if (state.ep === 5) {
      if (state.matchPhase === 'ticket') {
        bindClockDrag('ticket-dial', function (h) {
          state.ticketHour = h;
          state.ticketStamped = false;
          state.ticketBlocked = false;
          updateClockVisual('ticket', h);
          window.ArenaWorld.setHour(h);
          saveState();
        }, function () { stampTicket(); });
        bindTicketDragDrop();
      } else if (state.matchPhase === 'penalty' || state.matchPhase === 'done') {
        bindPenaltySwipe();
      } else if (state.matchPhase === 'roleswap') {
        bindClockDrag('swap-dial', function (h) {
          state.swapCoachHour = h;
          state.swapFixed = false;
          updateClockVisual('swap', h);
          window.ArenaWorld.setHour(h);
          saveState();
        }, function () { checkRoleSwap(); });
      }
    }
    if (state.ep === 7 && !state.guestPassed) {
      bindClockDrag('guest-dial', function (h) {
        state.guestHour = h;
        updateClockVisual('guest', h);
        window.ArenaWorld.setHour(h);
        saveState();
      }, function () { passGuest(); });
    }
  }

  function updateClockVisual(prefix, h) {
    var hand = document.getElementById(prefix + '-hand');
    var dig = document.getElementById(prefix + '-digital');
    var dial = document.getElementById(prefix + '-dial');
    if (hand) hand.style.transform = 'rotate(' + ((h % 12) * 30) + 'deg)';
    if (dig) dig.textContent = String(h).padStart(2, '0') + ':00';
    if (dial) {
      dial.setAttribute('aria-valuenow', String(h));
      var btns = dial.querySelectorAll('.clock-num-btn');
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('is-selected', Number(btns[i].dataset.hour) === h);
      }
    }
    var desc = document.getElementById('world-desc');
    var hud = document.getElementById('world-hud-desc');
    var text = window.ArenaWorld.describeHourState(h);
    if (desc) desc.textContent = text;
    if (hud) hud.textContent = text;
  }

  function bindClockDrag(dialId, onChangeHour, onEnter) {
    var dial = document.getElementById(dialId);
    if (!dial) return;
    var prefix = dialId.replace('-dial', '');
    var hand = document.getElementById(prefix + '-hand');

    function calcHour(ev) {
      var rect = dial.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = ev.clientX - cx;
      var dy = ev.clientY - cy;
      if (Math.hypot(dx, dy) < rect.width * 0.08) return null;
      var raw = Math.round((Math.atan2(dx, -dy) * 6) / Math.PI);
      return ((raw % 12) + 12) % 12 || 12;
    }

    dial.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest('.clock-num-btn')) return;
      clockDragPointer = ev.pointerId;
      if (dial.setPointerCapture) dial.setPointerCapture(ev.pointerId);
      if (hand) hand.classList.add('is-dragging');
      var h = calcHour(ev);
      if (h !== null) onChangeHour(h);
    });

    dial.addEventListener('pointermove', function (ev) {
      if (clockDragPointer !== ev.pointerId) return;
      var h = calcHour(ev);
      if (h !== null) onChangeHour(h);
    });

    function endDrag(ev) {
      if (clockDragPointer !== ev.pointerId) return;
      clockDragPointer = null;
      if (hand) hand.classList.remove('is-dragging');
    }

    dial.addEventListener('pointerup', endDrag);
    dial.addEventListener('pointercancel', endDrag);

    dial.addEventListener('keydown', function (ev) {
      var cur = Number(dial.getAttribute('aria-valuenow')) || 12;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        onChangeHour((cur % 12) + 1);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        onChangeHour(((cur + 10) % 12) + 1);
      } else if (ev.key === 'Enter' && typeof onEnter === 'function') {
        ev.preventDefault();
        onEnter();
      }
    });
  }

  function bindLoungeInteractions() {
    var zone = document.getElementById('lounge-dropzone');
    if (!zone) return;

    function clampPos(clientX, clientY) {
      var rect = zone.getBoundingClientRect();
      var x = Math.max(rect.width * 0.10, Math.min(rect.width * 0.90, clientX - rect.left));
      var y = Math.max(rect.height * 0.16, Math.min(rect.height * 0.86, clientY - rect.top));
      return { x: Math.round(x), y: Math.round(y), rw: rect.width, rh: rect.height };
    }

    // Re-normalize any legacy percentage-like coords on first layout
    var rectInit = zone.getBoundingClientRect();
    var changed = false;
    var keys = Object.keys(state.loungeItems);
    for (var i = 0; i < keys.length; i++) {
      var p = state.loungeItems[keys[i]];
      if (p.rx !== undefined && rectInit.width > 0) {
        p.x = Math.round(p.rx * rectInit.width);
        p.y = Math.round(p.ry * rectInit.height);
        var elProp = zone.querySelector('[data-prop="' + keys[i] + '"]');
        if (elProp) elProp.style.transform = 'translate3d(calc(' + p.x + 'px - 50%),calc(' + p.y + 'px - 50%),0) scale(' + (p.scale || 1).toFixed(2) + ')';
        changed = true;
      }
    }
    if (changed) saveState();

    zone.addEventListener('pointerdown', function (ev) {
      var propEl = ev.target.closest('[data-prop]');
      if (propEl) {
        var k = propEl.dataset.prop;
        pushLoungeUndo();
        state.loungeSelected = k;
        roomDragKey = k;
        roomDragPointer = ev.pointerId;
        if (zone.setPointerCapture) zone.setPointerCapture(ev.pointerId);
        var vi = findVipItem(k);
        if (vi && vi.audio) window.ArenaAudio.playSpeech(vi.audio);
        return;
      }
      // Tap-to-place alternative (no drag required!)
      if (state.loungeSelected && state.loungeItems[state.loungeSelected]) {
        pushLoungeUndo();
        var pos = clampPos(ev.clientX, ev.clientY);
        state.loungeItems[state.loungeSelected].x = pos.x;
        state.loungeItems[state.loungeSelected].y = pos.y;
        state.loungeItems[state.loungeSelected].rx = pos.x / pos.rw;
        state.loungeItems[state.loungeSelected].ry = pos.y / pos.rh;
        saveState();
        render();
      }
    });

    zone.addEventListener('pointermove', function (ev) {
      if (roomDragPointer !== ev.pointerId || !roomDragKey) return;
      var pos = clampPos(ev.clientX, ev.clientY);
      var itemState = state.loungeItems[roomDragKey];
      if (!itemState) return;
      itemState.x = pos.x;
      itemState.y = pos.y;
      itemState.rx = pos.x / pos.rw;
      itemState.ry = pos.y / pos.rh;
      var propEl = zone.querySelector('[data-prop="' + roomDragKey + '"]');
      if (propEl) {
        propEl.style.transform = 'translate3d(calc(' + pos.x + 'px - 50%),calc(' + pos.y + 'px - 50%),0) scale(' + (itemState.scale || 1).toFixed(2) + ')';
      }
    });

    function finishRoomDrag(ev) {
      if (roomDragPointer !== ev.pointerId) return;
      roomDragPointer = null;
      roomDragKey = null;
      saveState();
      render();
    }

    zone.addEventListener('pointerup', finishRoomDrag);
    zone.addEventListener('pointercancel', finishRoomDrag);
  }

  function pushLoungeUndo() {
    state.loungeUndo.push(JSON.parse(JSON.stringify(state.loungeItems)));
  }

  function bindLockerDragDrop() {
    var tag = document.getElementById('locker-tag');
    var door = document.getElementById('locker-door');
    if (!tag || !door) return;
    tag.addEventListener('dragstart', function (ev) {
      state.lockerTagPicked = true;
      ev.dataTransfer.setData('text/plain', 'tag40');
    });
    door.addEventListener('dragover', function (ev) { ev.preventDefault(); });
    door.addEventListener('drop', function (ev) {
      ev.preventDefault();
      state.lockerTagPicked = true;
      tryOpenLocker();
    });
  }

  function bindTicketDragDrop() {
    var ticket = document.getElementById('match-ticket');
    var scanner = document.getElementById('turnstile-scanner');
    if (!ticket || !scanner) return;
    ticket.addEventListener('dragstart', function (ev) {
      ev.dataTransfer.setData('text/plain', 'ticket');
    });
    scanner.addEventListener('dragover', function (ev) { ev.preventDefault(); });
    scanner.addEventListener('drop', function (ev) {
      ev.preventDefault();
      scanTicket();
    });
  }

  function bindPenaltySwipe() {
    var stage = document.getElementById('penalty-stage');
    if (!stage) return;
    var startX = null;
    stage.addEventListener('pointerdown', function (ev) {
      startX = ev.clientX;
    });
    stage.addEventListener('pointerup', function (ev) {
      if (startX === null) return;
      var dx = ev.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 26) {
        takePenalty(dx > 0 ? 1 : 0);
      } else {
        var rect = stage.getBoundingClientRect();
        var relX = (ev.clientX - rect.left) / rect.width;
        takePenalty(relX >= 0.5 ? 1 : 0);
      }
    });
  }

  function setEpisode4Hour(h) {
    if (state.clockSub === 'drink') {
      state.drinkHour = h;
      state.drinkDone = false;
    } else if (state.clockSub === 'locker') {
      state.lockerHour = h;
      state.lockerRattle = false;
    } else {
      state.freeHour = h;
    }
    updateClockVisual('arena', h);
    window.ArenaWorld.setHour(h);
    saveState();
  }

  function checkDrinkRound() {
    if (state.drinkHour !== 7) {
      state.drinkHelpOpen = true;
      if (state.drinkPicked === 'water') {
        setStatus('Вода уже выбрана — оставляем её! Но час другой: послушай ещё раз и сравни 7 и 8.', 'error');
      } else {
        setStatus('Время пока не совпадает. Послушай запись и сравни 7 и 8.', 'error');
      }
      saveState();
      render();
      return;
    }
    if (state.drinkPicked !== 'water') {
      setStatus('Час 07:00 верный — прожекторы горят! Теперь выбери воду вместо чая.', 'error');
      saveState();
      render();
      return;
    }
    state.drinkDone = true;
    setStatus('Отлично! В 07:00 игрок получил воду.', 'success');
    window.ArenaAudio.playSfx('fx-clear');
    saveState();
    render();
  }

  function tryOpenLocker() {
    if (state.lockerHour !== 8) {
      state.lockerRattle = true;
      state.lockerHelpOpen = true;
      state.lockerTagPicked = true; // keep tag ready without resetting!
      window.ArenaAudio.playSfx('whistle');
      setStatus('Шкафчик остался закрытым! Бирка на месте — сравни записи 7 и 8 и переведи стрелку.', 'error');
      saveState();
      render();
      return;
    }
    state.lockerDone = true;
    state.lockerRattle = false;
    window.ArenaAudio.playSfx('fx-open');
    setStatus('Шкафчик открылся в 08:00! Капитан надел золотую форму №40.', 'success');
    saveState();
    render();
  }

  function stampTicket() {
    if (state.ticketHour === 8) {
      setStatus('На старом билете уже было 08:00 — переведи стрелку на новый час матча.', 'error');
      return;
    }
    state.ticketStamped = true;
    state.ticketBlocked = false;
    window.ArenaAudio.playSfx('fx-clear');
    setStatus('Штамп ' + String(state.ticketHour).padStart(2, '0') + ':00 поставлен! Теперь проведи билет через сканер.', 'success');
    saveState();
    render();
  }

  function scanTicket() {
    if (!state.ticketStamped || state.ticketHour !== 7) {
      state.ticketBlocked = true;
      state.matchHelpOpen = true;
      window.ArenaAudio.playSfx('whistle');
      if (!state.ticketStamped) {
        setStatus('Турникет не пропустил старый билет 08:00! Поменяй час, поставь штамп и сканируй снова.', 'error');
      } else {
        setStatus('Турникет закрыт: время на билете не совпадает с переносом. Сравни 7 и 8.', 'error');
      }
      saveState();
      render();
      return;
    }
    state.ticketBlocked = false;
    state.matchPhase = 'penalty';
    state.penaltyResult = '';
    window.ArenaAudio.playSfx('fx-open');
    setStatus('Турникет открыт на 07:00! Капитан выходит на пенальти.', 'success');
    saveState();
    render();
  }

  function takePenalty(kickSide) {
    var keeperSide = state.coachCorner !== null ? state.coachCorner : Math.floor(Math.random() * 2);
    window.ArenaAudio.playSfx('kick');
    window.ArenaWorld.launchPenalty(kickSide, keeperSide, function (scored) {
      state.coachCorner = null;
      if (scored) {
        state.penaltyGoals += 1;
        state.penaltyResult = 'goal';
        state.matchPhase = 'done';
        window.ArenaAudio.playSfx('goal');
        setStatus('Гол! Прямой эфир открыт.', 'success');
      } else {
        state.penaltyResult = 'saved';
        window.ArenaAudio.playSfx('whistle');
        setStatus('Вратарь поймал мяч — мгновенная переигровка без штрафа! Бей ещё раз.', 'error');
      }
      saveState();
      render();
    });
  }

  function checkRoleSwap() {
    if (state.swapCoachHour !== state.swapChildHour) {
      setStatus('На часах пока ' + state.swapCoachHour + ':00, а капитан назначил ' + state.swapChildHour + ':00. Поправь тренера!', 'error');
      return;
    }
    state.swapFixed = true;
    window.ArenaAudio.playSfx('fx-clear');
    setStatus('Точно! Капитан исправил тренера на ' + state.swapChildHour + ':00.', 'success');
    saveState();
    render();
  }

  function passGuest() {
    if (state.guestHour !== 7) {
      state.guestHelpOpen = true;
      setStatus('Охрана ждёт другой час. Послушай 7 и 8 и переведи стрелку на пропуске.', 'error');
      saveState();
      render();
      return;
    }
    state.guestPassed = true;
    window.ArenaAudio.playSfx('goal');
    setStatus('Пропуск на 07:00 выдан — гость зашёл в твой VIP-зал!', 'success');
    saveState();
    render();
  }

  // Export decorated club VIP lounge photo locally (ZERO child/personal data!)
  function saveClubPhoto() {
    var zone = document.getElementById('lounge-dropzone');
    var rect = zone ? zone.getBoundingClientRect() : { width: 800, height: 500 };
    var c = document.createElement('canvas');
    c.width = 1280;
    c.height = 720;
    var ctx = c.getContext('2d');

    var bgImg = document.querySelector('#lounge-stage .stage-bg');
    var fxCanvas = document.getElementById('arena-canvas');

    try {
      if (bgImg && bgImg.complete) ctx.drawImage(bgImg, 0, 0, 1280, 720);
      if (fxCanvas) ctx.drawImage(fxCanvas, 0, 0, 1280, 720);

      // Draw placed items cleanly scaled to 1280x720
      var keys = Object.keys(state.loungeItems);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var pos = state.loungeItems[k];
        var domImg = document.querySelector('[data-prop="' + k + '"] img');
        if (domImg && domImg.complete) {
          var rx = pos.rx !== undefined ? pos.rx : (pos.x / Math.max(1, rect.width));
          var ry = pos.ry !== undefined ? pos.ry : (pos.y / Math.max(1, rect.height));
          var sc = pos.scale || 1;
          var size = 180 * sc;
          var ratio = domImg.naturalWidth / Math.max(1, domImg.naturalHeight);
          var dw = ratio >= 1 ? size : size * ratio;
          var dh = ratio >= 1 ? size / ratio : size;
          ctx.drawImage(domImg, rx * 1280 - dw / 2, ry * 720 - dh / 2, dw, dh);
        }
      }

      // Club 40 badge watermark (no personal data)
      ctx.fillStyle = 'rgba(8, 34, 27, 0.82)';
      ctx.fillRect(28, 640, 290, 52);
      ctx.strokeStyle = '#e5b842';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 640, 290, 52);
      ctx.fillStyle = '#f5faf8';
      ctx.font = '700 24px Bahnschrift, Segoe UI, sans-serif';
      ctx.fillText('CLUB 40  VIP LOUNGE', 46, 675);

      var url = c.toDataURL('image/png');
      var a = document.createElement('a');
      a.href = url;
      a.download = 'club-40-vip-lounge.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setStatus('Клубное фото VIP-зала сохранено на устройство (без личных данных).', 'success');
    } catch (err) {
      // On strict file:// SecurityError tainted canvas, fall back seamlessly to print-postcard view!
      setStatus('Открываем печать открытки VIP-зала (можно сохранить в PDF).', 'success');
      window.print();
    }
  }

  function gotoEpisode(ep) {
    var clamped = Math.max(0, Math.min(EPISODES.length - 1, ep));
    window.ArenaAudio.stopSpeech();
    state.ep = clamped;
    state.lastMessage = '';
    state.lastStatusKind = '';
    saveState();
    render();
    window.scrollTo(0, 0);
  }

  function handleAction(btn) {
    var action = btn.dataset.action;
    if (!action) return;

    if (action === 'audio') {
      window.ArenaAudio.playSpeech(btn.dataset.clip, btn);
      return;
    }
    if (action === 'goto') {
      gotoEpisode(Number(btn.dataset.ep));
      return;
    }
    if (action === 'toggle-chess-fallback') {
      state.chessFallback = !state.chessFallback;
      saveState();
      render();
      return;
    }
    if (action === 'open-door') {
      state.doorOpen = true;
      window.ArenaAudio.playSfx('fx-open');
      setStatus('Дверь в ложу капитана открыта!', 'success');
      saveState();
      render();
      return;
    }
    if (action === 'toggle-door-help') {
      state.doorHelp = !state.doorHelp;
      saveState();
      render();
      return;
    }
    if (action === 'toggle-window-hour') {
      state.loungeWindowHour = state.loungeWindowHour === 7 ? 8 : 7;
      window.ArenaWorld.setHour(state.loungeWindowHour);
      saveState();
      render();
      return;
    }
    if (action === 'vip-pick') {
      var id = btn.dataset.item;
      var vi = findVipItem(id);
      if (vi && vi.audio) window.ArenaAudio.playSpeech(vi.audio);
      if (!state.loungeItems[id]) {
        var count = Object.keys(state.loungeItems).length;
        if (count >= 3) {
          state.loungeSelected = id;
          setStatus('В зале уже 3 предмета. Выбери лишний предмет в зале и нажми «Убрать».', 'error');
          saveState();
          render();
          return;
        }
        pushLoungeUndo();
        var zone = document.getElementById('lounge-dropzone');
        var rect = zone ? zone.getBoundingClientRect() : { width: 640, height: 400 };
        var rx = 0.25 + count * 0.25;
        var ry = 0.64;
        state.loungeItems[id] = { x: Math.round(rx * rect.width), y: Math.round(ry * rect.height), rx: rx, ry: ry, scale: 1 };
        setStatus('Предмет добавлен в зал! Двигай его или нажми на место в зале.', 'success');
      } else {
        setStatus('Предмет выбран — можно подвинуть, изменить размер или убрать.', '');
      }
      state.loungeSelected = id;
      saveState();
      render();
      return;
    }
    if (action === 'vip-scale') {
      var k = state.loungeSelected;
      if (!k || !state.loungeItems[k]) return;
      pushLoungeUndo();
      var delta = Number(btn.dataset.delta);
      var nextScale = Math.max(0.65, Math.min(1.5, (state.loungeItems[k].scale || 1) + delta));
      state.loungeItems[k].scale = nextScale;
      saveState();
      render();
      return;
    }
    if (action === 'vip-remove') {
      var rk = state.loungeSelected;
      if (!rk || !state.loungeItems[rk]) return;
      pushLoungeUndo();
      delete state.loungeItems[rk];
      state.loungeSelected = '';
      setStatus('Предмет убран из зала.', '');
      saveState();
      render();
      return;
    }
    if (action === 'vip-undo') {
      if (state.loungeUndo.length === 0) return;
      state.loungeItems = state.loungeUndo.pop();
      setStatus('Последнее действие отменено.', '');
      saveState();
      render();
      return;
    }
    if (action === 'toggle-shop-text') {
      state.shopTextShown = !state.shopTextShown;
      saveState();
      render();
      return;
    }
    if (action === 'shop-coin') {
      var val = Number(btn.dataset.val);
      var sum = state.shopCoins.reduce(function (a, b) { return a + b; }, 0);
      if (sum + val > 20) {
        setStatus('В кошельке ровно 20 юаней. Убери лишнюю монету.', 'error');
        return;
      }
      state.shopCoins.push(val);
      window.ArenaAudio.playSfx('fx-clear');
      setStatus('', '');
      saveState();
      render();
      return;
    }
    if (action === 'shop-undo') {
      state.shopCoins.pop();
      setStatus('', '');
      saveState();
      render();
      return;
    }
    if (action === 'shop-clear') {
      state.shopCoins = [];
      setStatus('', '');
      saveState();
      render();
      return;
    }
    if (action === 'shop-pay') {
      var total = state.shopCoins.reduce(function (a, b) { return a + b; }, 0);
      if (total !== 18) {
        state.shopAttempts += 1;
        if (state.shopAttempts >= 1) state.shopTextShown = true;
        setStatus('Сейчас ' + total + ' юаней. 40 — это номер майки, а цена другая! Послушай продавца и собери точную сумму.', 'error');
        saveState();
        render();
        return;
      }
      state.shopBought = true;
      window.ArenaAudio.playSfx('goal');
      setStatus('Оплата 18 юаней прошла! Бирка шкафчика №40 теперь у тебя.', 'success');
      saveState();
      render();
      return;
    }
    if (action === 'shop-retry') {
      state.shopBought = false;
      state.shopCoins = [];
      setStatus('', '');
      saveState();
      render();
      return;
    }
    if (action === 'clock-sub') {
      state.clockSub = btn.dataset.sub;
      state.lastMessage = '';
      state.lastStatusKind = '';
      saveState();
      render();
      return;
    }
    if (action === 'set-hour') {
      var h = Number(btn.dataset.hour);
      if (state.ep === 4) {
        setEpisode4Hour(h);
      } else if (state.ep === 5 && state.matchPhase === 'ticket') {
        state.ticketHour = h;
        state.ticketStamped = false;
        state.ticketBlocked = false;
        updateClockVisual('ticket', h);
        window.ArenaWorld.setHour(h);
        saveState();
      } else if (state.ep === 5 && state.matchPhase === 'roleswap') {
        state.swapCoachHour = h;
        state.swapFixed = false;
        updateClockVisual('swap', h);
        window.ArenaWorld.setHour(h);
        saveState();
      } else if (state.ep === 7 && !state.guestPassed) {
        state.guestHour = h;
        updateClockVisual('guest', h);
        window.ArenaWorld.setHour(h);
        saveState();
      }
      return;
    }
    if (action === 'drink-pick') {
      var did = btn.dataset.item;
      state.drinkPicked = did;
      var diObj = findDrinkItem(did);
      if (diObj && diObj.audio) window.ArenaAudio.playSpeech(diObj.audio);
      setStatus('', '');
      saveState();
      render();
      return;
    }
    if (action === 'toggle-drink-text') {
      state.drinkTextShown = !state.drinkTextShown;
      saveState();
      render();
      return;
    }
    if (action === 'toggle-drink-help') {
      state.drinkHelpOpen = !state.drinkHelpOpen;
      saveState();
      render();
      return;
    }
    if (action === 'check-drink') {
      checkDrinkRound();
      return;
    }
    if (action === 'toggle-locker-text') {
      state.lockerTextShown = !state.lockerTextShown;
      saveState();
      render();
      return;
    }
    if (action === 'toggle-locker-help') {
      state.lockerHelpOpen = !state.lockerHelpOpen;
      saveState();
      render();
      return;
    }
    if (action === 'locker-pick-tag') {
      state.lockerTagPicked = !state.lockerTagPicked;
      setStatus(state.lockerTagPicked ? 'Бирка №40 в руке — нажми на шкафчик или перетащи на него.' : '', '');
      saveState();
      render();
      return;
    }
    if (action === 'locker-apply') {
      state.lockerTagPicked = true;
      tryOpenLocker();
      return;
    }
    if (action === 'locker-reset') {
      state.lockerDone = false;
      state.lockerHour = 12;
      state.lockerTagPicked = false;
      saveState();
      render();
      return;
    }
    if (action === 'toggle-match-text') {
      state.matchTextShown = !state.matchTextShown;
      saveState();
      render();
      return;
    }
    if (action === 'toggle-match-help') {
      state.matchHelpOpen = !state.matchHelpOpen;
      saveState();
      render();
      return;
    }
    if (action === 'stamp-ticket') {
      stampTicket();
      return;
    }
    if (action === 'scan-ticket') {
      scanTicket();
      return;
    }
    if (action === 'coach-corner') {
      state.coachCorner = Number(btn.dataset.side);
      setStatus('Угол вратаря спрятан. Капитан может бить!', '');
      saveState();
      render();
      return;
    }
    if (action === 'penalty-kick') {
      takePenalty(Number(btn.dataset.side));
      return;
    }
    if (action === 'reset-ticket') {
      state.matchPhase = 'ticket';
      state.ticketHour = 8;
      state.ticketStamped = false;
      state.ticketBlocked = false;
      saveState();
      render();
      return;
    }
    if (action === 'start-roleswap') {
      state.matchPhase = 'roleswap';
      state.swapChildHour = 7;
      state.swapCoachHour = 8;
      state.swapFixed = false;
      setStatus('Капитан выбрал 07:00, а тренер случайно поставил 08:00 — исправь!', '');
      saveState();
      render();
      return;
    }
    if (action === 'swap-pick-hour') {
      var sh = Number(btn.dataset.hour);
      state.swapChildHour = sh;
      state.swapCoachHour = sh === 8 ? 7 : 8; // coach intentionally picks wrong hour!
      state.swapFixed = false;
      setStatus('Тренер поставил ' + state.swapCoachHour + ':00 вместо ' + sh + ':00 — исправь его на часах!', '');
      saveState();
      render();
      return;
    }
    if (action === 'swap-check') {
      checkRoleSwap();
      return;
    }
    if (action === 'back-to-penalty') {
      state.matchPhase = state.penaltyGoals >= 1 ? 'done' : 'penalty';
      saveState();
      render();
      return;
    }
    if (action === 'toggle-air-help') {
      state.airHelp = !state.airHelp;
      saveState();
      render();
      return;
    }
    if (action === 'toggle-air-stage') {
      state.airStage = state.airStage === 'dub' ? 'question' : 'dub';
      saveState();
      render();
      return;
    }
    if (action === 'toggle-dub-mute') {
      state.airDubMuted = !state.airDubMuted;
      saveState();
      render();
      return;
    }
    if (action === 'play-dub-scene') {
      clearDubTimer();
      var badge = document.getElementById('air-badge');
      var st = document.getElementById('dub-status');
      if (!state.airDubMuted) {
        window.ArenaAudio.playSpeech('a3');
      }
      var leftSec = 5;
      if (badge) badge.textContent = 'В эфире: ' + leftSec + ' с';
      if (st) st.textContent = state.airDubMuted ? 'Дубляж капитана — назови час! (' + leftSec + ' с)' : 'Слушай и повтори в эфире (' + leftSec + ' с)';
      dubInterval = setInterval(function () {
        leftSec -= 1;
        if (leftSec <= 0) {
          clearDubTimer();
          if (badge) badge.textContent = 'Пауза эфира завершена';
          if (st) st.textContent = 'Эфир готов — можно повторить или перейти к гостю.';
        } else {
          if (badge) badge.textContent = 'В эфире: ' + leftSec + ' с';
        }
      }, 1000);
      return;
    }
    if (action === 'skip-dub') {
      clearDubTimer();
      state.airStage = 'question';
      setStatus('Без дубляжа — достаточно назвать час вслух.', '');
      saveState();
      render();
      return;
    }
    if (action === 'toggle-guest-text') {
      state.guestTextShown = !state.guestTextShown;
      saveState();
      render();
      return;
    }
    if (action === 'toggle-guest-help') {
      state.guestHelpOpen = !state.guestHelpOpen;
      saveState();
      render();
      return;
    }
    if (action === 'pass-guest') {
      passGuest();
      return;
    }
    if (action === 'toggle-guest-edit') {
      state.guestEditMode = !state.guestEditMode;
      saveState();
      render();
      return;
    }
    if (action === 'save-club-photo') {
      saveClubPhoto();
      return;
    }
    if (action === 'guest-reset') {
      state.guestPassed = false;
      state.guestHour = 12;
      state.guestEditMode = false;
      saveState();
      render();
      return;
    }
  }

  function init() {
    loadState();
    var startEpisode = /^#scene-([1-8])$/.exec(location.hash);
    if (startEpisode) {
      state.ep = Number(startEpisode[1]) - 1;
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }

    // Populate episode selector
    var sel = $('#episode-select');
    if (sel) {
      sel.innerHTML = EPISODES.map(function (e) {
        return '<option value="' + e.id + '">' + e.label + '</option>';
      }).join('');
      sel.addEventListener('change', function () {
        gotoEpisode(Number(sel.value));
      });
    }

    $('#btn-prev').addEventListener('click', function () {
      gotoEpisode(state.ep - 1);
    });
    $('#btn-next').addEventListener('click', function () {
      gotoEpisode((state.ep + 1) % EPISODES.length);
    });
    $('#btn-speed').addEventListener('click', function () {
      state.slow = !state.slow;
      saveState();
      updateChrome();
    });
    $('#btn-audio-pause').addEventListener('click', function () {
      window.ArenaAudio.togglePauseSpeech();
    });
    $('#btn-subs').addEventListener('click', function () {
      state.largeSubs = !state.largeSubs;
      saveState();
      updateChrome();
    });
    $('#btn-motion').addEventListener('click', function () {
      state.reducedMotion = !state.reducedMotion;
      saveState();
      updateChrome();
      render();
    });

    function togglePause(force) {
      paused = typeof force === 'boolean' ? force : !paused;
      var ov = $('#pause-overlay');
      var btn = $('#btn-pause');
      if (ov) ov.hidden = !paused;
      if (btn) btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      if (paused) {
        window.ArenaAudio.stopSpeech();
        clearDubTimer();
      }
      window.ArenaWorld.setPaused(paused);
    }

    $('#btn-pause').addEventListener('click', function () { togglePause(); });
    $('#btn-resume').addEventListener('click', function () { togglePause(false); });

    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-action]');
      if (btn) handleAction(btn);
    });

    // Global keyboard shortcuts (Escape closes pause, penalty Q/E for coach secret corner, Left/Right for penalty kick)
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && paused) {
        togglePause(false);
        return;
      }
      if (paused) return;
      if (state.ep === 5 && (state.matchPhase === 'penalty' || state.matchPhase === 'done')) {
        if (ev.code === 'KeyQ') {
          state.coachCorner = 0;
          setStatus('Угол вратаря спрятан. Капитан может бить!', '');
          saveState();
          render();
        } else if (ev.code === 'KeyE') {
          state.coachCorner = 1;
          setStatus('Угол вратаря спрятан. Капитан может бить!', '');
          saveState();
          render();
        } else if (ev.key === 'ArrowLeft') {
          ev.preventDefault();
          takePenalty(0);
        } else if (ev.key === 'ArrowRight') {
          ev.preventDefault();
          takePenalty(1);
        }
      }
    });

    window.ArenaAudio.onState(function (st) {
      var pauseBtn = $('#btn-audio-pause');
      if (pauseBtn) {
        pauseBtn.textContent = st.playing ? 'Пауза звука' : (st.paused ? 'Продолжить звук' : 'Повтор звука');
      }
      if (st.error) {
        setStatus('Звук не запустился — нажмите ещё раз или прочитайте вместе с тренером.', 'error');
      }
    });

    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
