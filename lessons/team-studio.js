export const foods = {
  rice: {word:'米饭', pinyin:'mǐfàn', name:'Рис'},
  bao: {word:'包子', pinyin:'bāozi', name:'Баоцзы'},
  dumplings: {word:'饺子', pinyin:'jiǎozi', name:'Пельмени'},
  water: {word:'水', pinyin:'shuǐ', name:'Вода'},
  tea: {word:'茶', pinyin:'chá', name:'Чай'},
  milk: {word:'牛奶', pinyin:'niúnǎi', name:'Молоко'},
};

export function productArt(id) {
  const img = new Image(384,384);
  img.src = `media/team-studio/${id}.webp`;
  img.alt = '';
  img.className = 'team-product';
  return img;
}

for (const item of document.querySelectorAll('[data-food-art]')) {
  item.prepend(productArt(item.dataset.foodArt));
}

for (const role of document.querySelectorAll('[data-role-card]')) {
  const reveal = role.querySelector('details');
  const choices = role.querySelector('[data-role-options]');
  const chinese = reveal.querySelector('[lang="zh-Hans"]');
  const pinyin = reveal.querySelector('[lang="zh-Latn"]');
  const status = role.querySelector('[role=status]');
  for (const id of role.dataset.roleCard.split(' ')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn secondary';
    button.setAttribute('aria-pressed','false');
    const {word, pinyin:pronunciation, name} = foods[id];
    button.append(productArt(id),name);
    button.addEventListener('click', () => {
      for (const choice of choices.children) choice.setAttribute('aria-pressed', String(choice === button));
      reveal.hidden = false;
      reveal.open = false;
      chinese.textContent = `我要${word}。`;
      pinyin.textContent = `Wǒ yào ${pronunciation}.`;
      status.textContent = 'Готово. Теперь попроси это у преподавателя.';
    });
    choices.append(button);
  }
}
