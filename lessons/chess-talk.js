import { Chess, SQUARES } from '../vendor/chess-1.4.0.esm.js';
import { cards } from './chess-talk-cards.js';

const byId = id => document.getElementById(id);
const storageKey = 'askar.chess-talk.pgn.v1';
const pieces = {
  k: ['♚', 'Король'], q: ['♛', 'Ферзь'], r: ['♜', 'Ладья'],
  b: ['♝', 'Слон'], n: ['♞', 'Конь'], p: ['♟', 'Пешка'],
};
const board = byId('board');
const boardStatus = byId('board-status');
const answer = byId('prompt-answer');
const hint = byId('hint');
const listen = byId('listen');
const allow = byId('allow');
const promotion = byId('promote');
const reset = byId('reset');
const audio = new Audio();
const cells = new Map();
let game = new Chess();
let history = [];
let unlocked = false;
let selected = null;
let focusSquare = 'e2';
let promotionMove = null;
let playing = 0;

try {
  const saved = localStorage.getItem(storageKey);
  if (saved) game.loadPgn(saved);
} catch {
  game = new Chess();
}

for (const [index, square] of SQUARES.entries()) {
  const [file, rank] = square;
  const cell = document.createElement('button');
  cell.type = 'button';
  cell.dataset.square = square;
  const mark = (cls, value) => {
    const span = document.createElement('span');
    span.className = cls;
    span.textContent = value;
    span.setAttribute('aria-hidden', 'true');
    cell.append(span);
    return span;
  };
  const glyph = mark('piece', '');
  if (index % 8 === 0) mark('rank', rank);
  if (rank === '1') mark('file', file);
  cells.set(square, {cell, glyph, dark: (Math.floor(index / 8) + index % 8) % 2 === 1});
  board.append(cell);
}

function renderBoard() {
  const legal = selected ? new Set(game.moves({square: selected, verbose: true}).map(move => move.to)) : new Set();
  const last = history.at(-1);
  const finished = game.isGameOver();
  const check = !finished && game.isCheck();
  for (const [square, {cell, glyph, dark}] of cells) {
    const piece = game.get(square);
    const target = legal.has(square);
    const chosen = selected === square;
    const checked = check && piece?.type === 'k' && piece.color === game.turn();
    cell.className = [
      'cell', dark && 'dark', (last?.from === square || last?.to === square) && 'last',
      chosen && 'selected', target && (piece ? 'capture target' : 'target'), checked && 'checked',
    ].filter(Boolean).join(' ');
    cell.tabIndex = focusSquare === square ? 0 : -1;
    cell.setAttribute('aria-pressed', String(chosen));
    cell.setAttribute('aria-disabled', String(!unlocked || finished));
    const name = piece ? pieces[piece.type][1] + (piece.color === 'w' ? ' белых' : ' чёрных') : 'пусто';
    cell.setAttribute('aria-label', `${square}, ${name}${target ? ', доступный ход' : ''}`);
    glyph.className = 'piece' + (piece ? (piece.color === 'w' ? ' white' : ' black') : '');
    glyph.textContent = piece ? pieces[piece.type][0] : '';
  }
}

function turnLabel() {
  if (game.isCheckmate()) return game.turn() === 'w' ? 'Мат. Победили чёрные.' : 'Мат. Победили белые.';
  if (game.isStalemate()) return 'Пат. Ничья.';
  if (game.isDraw()) return 'Ничья.';
  return (game.turn() === 'w' ? 'Ход белых' : 'Ход чёрных') + (game.isCheck() ? ' · шах' : '');
}

function renderHistory() {
  const list = byId('history');
  list.replaceChildren();
  list.hidden = history.length === 0;
  byId('empty-history').hidden = !list.hidden;
  for (let i = 0; i < history.length; i += 2) {
    const line = document.createElement('li');
    for (const text of [`${i / 2 + 1}.`, history[i].san, history[i + 1]?.san ?? '']) {
      const span = document.createElement('span');
      span.textContent = text;
      line.append(span);
    }
    list.append(line);
  }
}

function stopAudio() {
  playing++;
  audio.pause();
  listen.textContent = 'Слушать';
  byId('audio-status').textContent = '';
}

function cardIndex() {
  return history.length % cards.length;
}

function renderTurn() {
  history = game.history({verbose: true});
  unlocked = false;
  selected = null;
  stopAudio();
  const finished = game.isGameOver();
  const [, zh, py, ru] = cards[cardIndex()];
  const pair = Math.floor(history.length / 2);
  const pass = Math.floor(history.length / cards.length);
  const toRussian = (pair + pass) % 2 === 1;
  byId('turn').textContent = turnLabel();
  byId('move-count').textContent = finished ? 'Конец партии' : 'Ход ' + game.moveNumber();
  byId('prompt-title').textContent = finished ? 'Партия закончилась' : toRussian ? 'Переведи на русский' : 'Скажи по-китайски';
  byId('prompt-question').textContent = finished ? 'Вспомни фразу, которую хочешь сказать в следующий раз.' : toRussian ? 'Послушай и скажи, что это значит.' : ru;
  byId('prompt-controls').hidden = finished;
  allow.disabled = false;
  allow.textContent = 'Ответили, можно ходить';
  answer.hidden = true;
  hint.textContent = 'Показать подсказку';
  hint.setAttribute('aria-expanded', 'false');
  answer.replaceChildren();
  for (const [text, lang, cls] of [[zh, 'zh-Hans', 'zh'], [py, 'zh-Latn', 'py'], [ru, 'ru', 'ru']]) {
    const span = document.createElement('span');
    span.className = cls;
    span.lang = lang;
    span.textContent = text;
    answer.append(span);
  }
  byId('undo').disabled = history.length === 0;
  boardStatus.textContent = finished ? '' : 'Сначала ответьте на карточку.';
  renderHistory();
  renderBoard();
}

function save() {
  try { localStorage.setItem(storageKey, game.pgn()); } catch {}
}

function playMove(move) {
  game.move(move);
  focusSquare = move.to;
  save();
  renderTurn();
  const next = byId('prompt-title');
  next.focus({preventScroll: true});
  next.scrollIntoView({block: 'nearest'});
}

function choose(square) {
  if (game.isGameOver()) return;
  if (!unlocked) {
    boardStatus.textContent = 'Сначала ответьте на карточку перед ходом.';
    return;
  }
  if (selected === square) {
    selected = null;
    boardStatus.textContent = 'Выбери фигуру.';
  } else if (game.get(square)?.color === game.turn()) {
    selected = square;
    boardStatus.textContent = game.moves({square}).length ? 'Выбери отмеченную клетку.' : 'У этой фигуры сейчас нет хода. Выбери другую.';
  } else if (selected) {
    const moves = game.moves({square: selected, verbose: true}).filter(move => move.to === square);
    if (moves[0]?.promotion) {
      promotionMove = {from: selected, to: square};
      promotion.returnValue = '';
      promotion.showModal();
      return;
    }
    if (moves.length) {
      playMove({from: selected, to: square});
      return;
    }
    boardStatus.textContent = 'На эту клетку сейчас нельзя. Посмотри на отмеченные клетки.';
  } else {
    boardStatus.textContent = 'Выбери свою фигуру.';
  }
  renderBoard();
}

board.addEventListener('focusin', event => {
  const square = event.target.dataset.square;
  if (!square || square === focusSquare) return;
  cells.get(focusSquare).cell.tabIndex = -1;
  focusSquare = square;
  event.target.tabIndex = 0;
});
board.addEventListener('click', event => {
  const square = event.target.closest('[data-square]')?.dataset.square;
  if (square) choose(square);
});
board.addEventListener('keydown', event => {
  const current = SQUARES.indexOf(event.target.dataset.square);
  const direction = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8}[event.key];
  if (current < 0 || !direction) return;
  event.preventDefault();
  if ((direction === -1 && current % 8 === 0) || (direction === 1 && current % 8 === 7)) return;
  cells.get(SQUARES[current + direction])?.cell.focus();
});

allow.addEventListener('click', () => {
  unlocked = true;
  stopAudio();
  allow.textContent = 'Можно ходить';
  allow.disabled = true;
  boardStatus.textContent = 'Выбери фигуру.';
  renderBoard();
  cells.get(focusSquare).cell.focus({preventScroll: true});
  board.scrollIntoView({block: 'nearest'});
});
hint.addEventListener('click', () => {
  answer.hidden = !answer.hidden;
  hint.textContent = answer.hidden ? 'Показать подсказку' : 'Скрыть подсказку';
  hint.setAttribute('aria-expanded', String(!answer.hidden));
});
listen.addEventListener('click', async () => {
  if (!audio.paused) { stopAudio(); return; }
  const request = ++playing;
  byId('audio-status').textContent = '';
  audio.src = `media/chess-talk/${cards[cardIndex()][0]}.mp3`;
  listen.textContent = 'Остановить';
  try {
    await audio.play();
  } catch {
    if (request !== playing) return;
    listen.textContent = 'Слушать';
    byId('audio-status').textContent = 'Запись не запустилась. Попробуй ещё раз или открой подсказку.';
  }
});
audio.addEventListener('ended', () => { listen.textContent = 'Слушать'; });
window.addEventListener('pagehide', stopAudio);

promotion.addEventListener('close', () => {
  if (promotionMove && ['q', 'r', 'b', 'n'].includes(promotion.returnValue)) {
    playMove({...promotionMove, promotion: promotion.returnValue});
  }
  promotionMove = null;
});
byId('undo').addEventListener('click', () => {
  const move = game.undo();
  if (!move) return;
  focusSquare = move.from;
  save();
  renderTurn();
});
byId('new-game').addEventListener('click', () => {
  reset.returnValue = '';
  reset.showModal();
});
reset.addEventListener('close', () => {
  if (reset.returnValue !== 'reset') return;
  game.reset();
  focusSquare = 'e2';
  save();
  renderTurn();
});
byId('guide-open').addEventListener('click', () => byId('guide').showModal());

renderTurn();
