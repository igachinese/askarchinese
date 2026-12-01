const printButton = document.querySelector('#print-sheet');
const shuffleButton = document.querySelector('#shuffle-words');
const columns = [...document.querySelectorAll('.translations')];
const status = document.querySelector('#shuffle-status');

function shuffleColumn(translations) {
  const before = Array.from(translations.children);
  const shuffled = before.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (shuffled.every((row, i) => row === before[i])) shuffled.push(shuffled.shift());
  translations.replaceChildren(...shuffled);
}

printButton.addEventListener('click', () => window.print());
shuffleButton.addEventListener('click', () => {
  columns.forEach(shuffleColumn);
  const message = 'Переводы перемешаны на обоих листах.';
  status.textContent = status.textContent === message ? 'Готов новый порядок переводов.' : message;
});
printButton.disabled = false;
shuffleButton.disabled = false;
