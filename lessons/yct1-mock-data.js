const YCT_MOCK = (() => {
  const match = (line, art, yes, explanation, pinyin='') => ({line,pinyin,art,answer:yes?0:1,explanation});
  const choose = (line, options, answer, explanation, pinyin='') => ({line,pinyin,options,answer,explanation});
  const dialogue = (question, response, options, answer, explanation) => ({lines:[question,response],options,answer,explanation});
  const gap = (line,pinyin,art,answer,explanation) => ({line,pinyin,art,answer,explanation});
  return {
    art: {
      bird2:'Воробей',cat2:'Кошка',dog2:'Небольшая белая собака',noodleboy:'Ребёнок ест лапшу',happygirl:'Радостная девочка',family3:'Семья из трёх человек',
      family4:'Семья из четырёх человек',longhair:'Девушка с длинными волосами',school2:'Школьное здание',
      bird:'Птица',cat:'Кошка',dog:'Собака',home:'Дом',school:'Школьное здание',shop:'Магазин',father:'Папа',mother:'Мама',sister:'Старшая сестра',brother:'Старший брат',teacher:'Учительница',
      nose:'Нос',eyes:'Глаза',hand:'Рука',fish:'Рыба',apple:'Яблоко',drink:'Ребёнок пьёт воду',look:'Ребёнок смотрит книгу',walk:'Ребёнок идёт в школу',
      rice:'Рис',noodles:'Лапша',milk:'Молоко',water:'Вода',
    },
    newArt:['bird2','cat2','dog2','noodleboy','happygirl','family3','family4','longhair','school2'],
    parts: [
      {title:'Слово и картинка',type:'match',skill:'listen',instructions:'Послушай слово. Оно подходит к картинке?',items:[
        match('鸟。','bird2',true,'鸟 — птица.'),
        match('面条。','rice',false,'Звучит «лапша», на картинке рис.'),
        match('鼻子。','nose',true,'鼻子 — нос.'),
        match('商店。','school2',false,'Звучит «магазин», показана школа.'),
        match('牛奶。','milk',true,'牛奶 — молоко.'),
      ]},
      {title:'Фраза и три картинки',type:'choose',skill:'listen',instructions:'Послушай короткую фразу и выбери одну из трёх картинок.',items:[
        choose('四个苹果。',['apples3','apples4','apples5'],1,'四个苹果 — четыре яблока.'),
        choose('我姐姐。',['brother','sister','teacher'],1,'姐姐 — старшая сестра.'),
        choose('十点。',['clock7','clock10','clock9'],1,'十点 — десять часов.'),
        choose('小鸟。',['cat2','dog2','bird2'],2,'小鸟 — маленькая птица.'),
        choose('长头发。',['longhair','father','brother'],0,'长头发 — длинные волосы.'),
      ]},
      {title:'Предложение и картинка',type:'match',skill:'listen',instructions:'Послушай всю фразу. Реши, совпадает ли она с картинкой.',items:[
        match('他在吃面条。','noodleboy',true,'Мальчик ест лапшу.'),
        match('他在喝牛奶。','drink',false,'Звучит «пьёт молоко», на картинке вода.'),
        match('她很高兴。','happygirl',true,'Девочка рада.'),
        match('他在家。','walk',false,'Звучит «он дома», а ребёнок у школы.'),
        match('我家有三口人。','family3',true,'В семье три человека.'),
      ]},
      {title:'Короткие диалоги',type:'choose',skill:'listen',instructions:'Послушай обе реплики и выбери подходящую картинку.',items:[
        dialogue('这是什么？','是我的狗。',['dog2','cat2','bird2'],0,'В ответе звучит 狗 — собака.'),
        dialogue('你几岁？','我九岁。',['age6','age7','age9'],2,'九岁 — девять лет.'),
        dialogue('你去哪儿？','我去商店。',['school2','shop','home'],1,'Ребёнок идёт в магазин.'),
        dialogue('你喜欢什么？','我喜欢面条。',['rice','noodles','water'],1,'Ему нравится лапша.'),
        dialogue('她是谁？','她是我姐姐。',['mother','teacher','sister'],2,'Это старшая сестра.'),
      ]},
      {title:'Прочитай слово',type:'match',skill:'read',instructions:'Прочитай слово с пиньинем. Оно подходит к картинке?',items:[
        match('手','eyes',false,'手 — рука. Показаны глаза.','shǒu'),
        match('哥哥','brother',true,'哥哥 — старший брат.','gēge'),
        match('苹果','fish',false,'苹果 — яблоко. Показана рыба.','píngguǒ'),
        match('眼睛','eyes',true,'眼睛 — глаза.','yǎnjing'),
        match('学校','school2',true,'学校 — школа.','xuéxiào'),
      ]},
      {title:'Прочитай фразу',type:'pool-art',skill:'read',instructions:'Соедини каждую фразу с одной из шести картинок. Одна картинка останется лишней.',pool:['bird2','father','rice','family4','look','dog2'],items:[
        choose('她在看书。',null,4,'Подходит картинка, где девочка смотрит книгу.','Tā zài kàn shū.'),
        choose('我的狗很小。',null,5,'Подходит маленькая собака.','Wǒ de gǒu hěn xiǎo.'),
        choose('我家有四口人。',null,3,'Подходит семья из четырёх человек.','Wǒ jiā yǒu sì kǒu rén.'),
        choose('他是我爸爸。',null,1,'Подходит папа.','Tā shì wǒ bàba.'),
        choose('我喜欢米饭。',null,2,'Подходит варёный рис.','Wǒ xǐhuan mǐfàn.'),
      ]},
      {title:'Дополни диалог',type:'pool-word',skill:'read',instructions:'Посмотри на картинку, прочитай две реплики и выбери слово для пропуска. Одно слово останется лишним.',pool:[['学校','xuéxiào'],['哥哥','gēge'],['谢谢','xièxie'],['鱼','yú'],['九','jiǔ'],['牛奶','niúnǎi']],items:[
        gap('这是什么？\n这是____。','Zhè shì shénme?\nZhè shì ____.','fish',3,'Это рыба, значит 这是鱼。'),
        gap('你去哪儿？\n我去____。','Nǐ qù nǎr?\nWǒ qù ____.','school',0,'Ребёнок отправляется в школу, значит 我去学校。'),
        gap('你喝什么？\n我喝____。','Nǐ hē shénme?\nWǒ hē ____.','milk',5,'На картинке молоко, значит 我喝牛奶。'),
        gap('你几岁？\n我____岁。','Nǐ jǐ suì?\nWǒ ____ suì.','age9',4,'На карточке девять лет, значит 我九岁。'),
        gap('他是谁？\n他是我____。','Tā shì shéi?\nTā shì wǒ ____.','brother',1,'На картинке старший брат, значит 他是我哥哥。'),
      ]},
    ],
  };
})();
