const printButton = document.querySelector('#print-sheet');
const shuffleButton = document.querySelector('#shuffle-words');
const translations = document.querySelector('#translations');
const status = document.querySelector('#shuffle-status');

printButton.addEventListener('click', () => window.print());
shuffleButton.addEventListener('click', () => {
  const before = Array.from(translations.children);
  const shuffled = before.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (shuffled.every((row, i) => row === before[i])) shuffled.push(shuffled.shift());
  translations.replaceChildren(...shuffled);
  status.textContent = status.textContent === 'Переводы перемешаны.' ? 'Готов новый порядок переводов.' : 'Переводы перемешаны.';
});
printButton.disabled = false;
shuffleButton.disabled = false;
