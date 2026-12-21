/* One local state per activity. The lesson shell owns routing and oral ratings. */
window.games = function games(i, el, api) {
  const s = api.state
  const actions = []
  const btn = (label, action, cls='', disabled=false) =>
    `<button type="button" class="kgBtn ${cls}" data-kit="${actions.push(action)-1}" ${disabled?'disabled':''}>${label}</button>`
  const row = (...items) => '<div class="kgRow">'+items.join('')+'</div>'
  const prices = i===1 ? [26,16,36] : [18,28]
  const terms = [['我','wǒ'],['要','yào'],['这件','zhè jiàn'],['球衣','qiúyī'],['有','yǒu']]
  const help = [
    ['Посмотри на футболку. Скажи, что хочешь её купить.', '这件球衣   zhè jiàn qiúyī', '我 + 要 + какую вещь?', '我要这件球衣。'],
    ['Послушай ещё раз.','十 shí значит десять.', '二十 èrshí значит двадцать.', '十六 16　 二十六 26　 三十六 36'],
    ['Посчитай купюры ещё раз.', 'Ты можешь дать больше цены.', 'Отними 26 от суммы оплаты.', 'Если отдать 30, кассир вернёт 4.'],
    ['Прочитай сумму ещё раз.', '十 shí значит десять.', '二十 èrshí значит двадцать.', '二十八块 значит 28 юаней.'],
    ['Снова послушай начало цены.', '八 bā значит восемь.', '二十 èrshí значит двадцать.', '十八 18　 二十八 28'],
    ['Ищи название вещи.', '球衣 qiúyī значит футбольная майка.', 'Последние знаки говорят о цене.', '十八块 значит 18 юаней.'],
    ['Сначала найди нужный номер.', 'Потом сравни цену и бюджет.', 'Вычти цену из 20.', 'Подойдёт №7 за 18. У тебя останется 2.'],
    ['Подумай ещё немного.', '球衣 qiúyī', '我要…　多少…？', '你好！我要这件球衣。多少钱？']
  ][i]
  s.misses ??= 0
  s.level ??= 0
  const tip = () => {
    if(s.level===4) {s.level=0; return}
    s.level++
    api.hint(['Время на ответ','Подсказка к слову','Начало ответа','Образец'][s.level-1])
  }
  function judge(ok, yes, no, final=true) {
    s.msg = ok ? yes : no
    s.pass = ok
    if(!ok) s.misses++
    if(ok && final) s.complete = true
    if(!ok || final) api.mark((ok?'Выполнено':'Ещё тренируемся')+' · ошибок '+s.misses)
  }
  const play = (key, slow=false) => {
    if(slow || (s.listened && [1,4].includes(i))) api.hint(slow?'Медленное аудио':'Повтор аудио')
    s.listened=true
    api.play(key, slow)
  }
  const controls = key => row(
    btn(s.listened?'Ещё раз':'Слушать',()=>play(key),'kgGo'),
    btn('Медленно',()=>play(key,true))
  )
  const number = n => '<b class="kgPrice">'+n+'</b> ¥'
  const shirt = n => `<span class="kgShirt">${n}</span>`
  let title='', goal='', body=''
  if(i===0) {
    title='Выбери футболку'
    goal='Скажи «Я хочу эту футбольную майку». Затем собери фразу. Одно слово лишнее.'
    const a=s.picks??=[]
    body=row(shirt(7),...Array.from({length:4},(_,j)=>btn(a[j]===undefined?'…':terms[a[j]][0],()=>{a.splice(j,1);s.msg=''},'kgHan kgSlot',a[j]===undefined||s.complete)))+
      row(...[3,4,0,2,1].map(n=>btn(terms[n][0],()=>{a.push(n);s.msg=''},'kgHan',s.complete||a.includes(n)||a.length===4)))+
      row(s.complete?btn('Слушать фразу',()=>play('want'),'kgGo'):btn('Проверить',()=>judge(a.join('')==='0123','Заказ принят. Теперь узнай цену.','Нажми на слово в собранной фразе, чтобы вернуть его. Проверь порядок и смысл.'),'kgGo',a.length!==4),
        btn('Пиньинь слова',()=>{s.wordMode=!s.wordMode}))
    if(s.wordMode) body+=row(...terms.map(([w,p])=>btn(s.py===w?w+' '+p:w,()=>{s.py=w;api.hint('Пиньинь '+w)})))
  } else if(i===1||i===4) {
    const k=s.round??=0
    const n=prices[k], options=i===1?[16,36,26]:[28,8,18]
    title=i===1?'Что сказал продавец?':'Для запасного игрока'
    goal=(i===1?'Отличи цену от номера на форме.':'Запиши в уме цены двух маек. Сколько стоит каждая?')+' Вещь '+(k+1)+' из '+prices.length+'.'
    body=row(shirt([7,10,9][k]))+controls('p'+n)+row(...options.map(v=>btn(number(v),()=>{
      const last=k===prices.length-1
      judge(v===n,last?'Все цены найдены. Назови последнюю по-китайски.':'Верно! Слушай следующую цену.','Слушай десятки. Цену произносят целиком.',last)
      if(v===n&&!last){s.round++;s.listened=false;s.level=0}
    },'',s.complete||!s.listened)))+row(...prices.slice(0,k+(s.complete?1:0)).map((v,j)=>'№'+[7,10,9][j]+' за '+v+' ¥　'))
  } else if(i===2) {
    title='Сколько сдачи?'
    goal='Майка стоит 26 юаней. В кошельке 30. Выбери купюры и проверь сдачу.'
    const bills=[20,10], picked=s.bills??=[false,false]
    const given=bills.reduce((sum,n,j)=>sum+(picked[j]?n:0),0)
    body=row(shirt(7),'<strong>К оплате 26 ¥</strong>',btn('Слушать цену',()=>play('p26')))
    if(!s.paid) body+=row(...bills.map((v,j)=>btn((picked[j]?'Отдано ':'')+number(v),()=>{picked[j]=!picked[j];s.msg=''},'kgBill '+(picked[j]?'kgPick':''))))+
      row(btn('Оплатить '+given+' ¥',()=>{if(given<26)judge(false,'','Не хватает '+(26-given)+' ¥. Добавь ещё одну купюру.');else{s.paid=true;s.msg=''}},'kgGo',given===0))
    else body+=row('<strong>Ты дал 30 ¥. Сколько заберёшь?</strong>')+row(...[6,14,4].map(v=>btn(number(v),()=>judge(v===4,'Ты проверил сдачу! У тебя осталось 4 юаня.','Сложи цену и сдачу. Должно получиться 30.'),'',s.complete)))
  } else if(i===3) {
    title='Кассир перепутал цифры'
    goal='Это чек другого игрока. Сверь цену с запиской. Исправь чек и прочитай сумму продавцу.'
    const digits=s.digits??=[8,2]
    body='<div class="kgNote" lang="zh">这件球衣二十八块。</div>'+
      row('Чек',...digits.map((v,j)=>btn(v+' ↕',()=>{digits[j]=v===8?2:8;s.msg=''},'kgHan kgSlot',s.complete)),'¥')+
      row(s.complete?btn('Сверить на слух',()=>play('p28')):btn('Проверить чек',()=>judge(digits.join('')==='28','Цена исправлена. Спроси, сколько стоит другая майка.','Каждая цифра меняется по нажатию. Сколько здесь десятков?'),'kgGo'))
  } else if(i===5) {
    title='Записка капитана'
    goal='Прочитай записку. Найди майку на нужной полке и назови её цену.'
    body='<div class="kgNote" lang="zh">我要这件球衣。十八块。</div>'+row(...[28,18,8].map((v,j)=>btn(shirt([10,7,9][j])+number(v),()=>judge(v===18,'Капитан выбрал майку №7. Запомни номер!','В записке ищи 十. Перед ним есть ещё цифра?'),'kgOffer',s.complete)))
  } else if(i===6) {
    title='Две полки, один бюджет'
    goal='Нужна майка №7. У тебя 20 юаней. Выбери покупку и посчитай остаток.'
    if(!s.chosen) body=row(...[[7,28],[9,8],[7,18]].map(([num,v])=>btn(shirt(num)+number(v),()=>{
      if(num!==7||v>20)judge(false,'',num!==7?'Проверь номер игрока.':'Цена выше бюджета. Ищи ещё одну семёрку.')
      else {s.chosen=true;s.msg=''}
    },'kgOffer')))
    else body=row(shirt(7),'20 ¥ − 18 ¥ = ?')+row(...[12,2,8].map(v=>btn(number(v),()=>judge(v===2,'Отлично! Осталось 2 юаня.','Сколько нужно прибавить к 18, чтобы получить 20?'),'',s.complete)))
  } else if(i===7) {
    title='Голосовое для продавца'
    goal='Запиши голосовое сообщение и пришли преподавателю. Поздоровайся, попроси майку с картинки и спроси цену.'
    body='<div class="kgTalk"><img alt="Магазин клуба" src="'+api.img(0)+'"><div>Представь, что продавец видит твою картинку. Попробуй без текста.'+
      (s.level===4?row(btn('Слушать вопрос',()=>play('ask')),btn('Пиньинь',()=>{s.showPy=true;api.hint('Пиньинь образца')}))+(s.showPy?'Nǐ hǎo! Wǒ yào zhè jiàn qiúyī. Duōshao qián?':''):'')+'</div></div>'+
      '<details '+(s.teacher?'open':'')+'><summary>Оценка преподавателя</summary>'+api.grade()+'</details>'
  }
  el.innerHTML='<section class="kg"><h2>'+title+'</h2><p>'+goal+'</p>'+body+
    '<div class="kgMsg" role="status">'+(s.msg||'')+(!s.pass&&s.misses>=2&&!s.level?' Попробуй подсказку.':'')+'</div>'+
    row(btn(s.level===4?'Скрыть помощь':s.level?'Ещё опора':'Подсказка',tip),s.level?'<strong>'+help[s.level-1]+'</strong>':'')+'</section>'
  el.querySelectorAll('[data-kit]').forEach(b=>b.onclick=()=>{
    s.teacher=el.querySelector('details')?.open
    actions[Number(b.dataset.kit)]()
    api.save()
    games(i,el,api)
  })
}
