const world = {
  hq: { name:"Штаб", object:"Календарь", x:43, y:59, action:"Открыть календарь" },
  phone: { name:"Телефонная", object:"Телефон", x:33, y:59, action:"Взять трубку", word:["打电话","dǎ diànhuà","звонить по телефону"] },
  files: { name:"Отдел скаутов", object:"Досье", x:54, y:60, action:"Открыть досье", word:["球员","qiúyuán","игрок"] },
  lounge: { name:"VIP-зал", object:"Поднос", x:59, y:62, action:"Принять заказ" },
  archive: { name:"Архив Панды", object:"Карточки", x:44, y:55, action:"Начать проверку" },
  stadium: { name:"Выход на стадион", object:"Контракт", x:59, y:57, action:"Открыть контракт", word:["签合同","qiān hétong","подписать контракт"] },
};
const rooms = { home:["phone","lounge","archive"], lesson:["hq","phone","files","lounge","archive","stadium"] };
const props = {
  "茶":"media/team-studio/tea.webp",
  "水":"media/team-studio/water.webp",
  "饺子":"media/team-studio/dumplings.webp",
  "包子":"media/team-studio/bao.webp",
  "米饭":"media/team-studio/rice.webp",
  "苹果":"media/transfer-world/item-apple.webp",
  "芬达":"media/transfer-world/item-fanta.webp",
  "雪碧":"media/transfer-world/item-sprite.webp",
  "药":"media/transfer-world/item-medicine.webp",
};
const textReadings = new Map([
  ["打电话","dǎ diànhuà"],["球员","qiúyuán"],["签合同","qiān hétong"],
  ["葡萄牙人","Pútáoyárén"],["法国人","Fǎguórén"],["意大利人","Yìdàlìrén"],["美国人","Měiguórén"],
  ["哈萨克斯坦人","Hāsàkèsītǎnrén"],["阿根廷人","Āgēntíngrén"],
  ["茶","chá"],["水","shuǐ"],["饺子","jiǎozi"],["包子","bāozi"],["米饭","mǐfàn"],["苹果","píngguǒ"],["芬达","fēndá"],["雪碧","xuěbì"],["药","yào"],
  ["星期二","xīngqī’èr"],["星期四","xīngqīsì"],["星期五","xīngqīwǔ"],
  ["一百","yìbǎi"],["一千","yìqiān"],["一万","yíwàn"],["四千","sìqiān"],["五千","wǔqiān"],["六千","liùqiān"],
  ["吃","chī"],["生气","shēngqì"],["忘","wàng"],["我没有药","wǒ méiyǒu yào"],["我忘了","wǒ wàng le"],
  ["没关系","méi guānxi"],["晚上好","wǎnshang hǎo"],["生日快乐！","shēngrì kuàilè"],
  ["他在哪儿？","tā zài nǎr?"],["他是谁？","tā shì shéi?"],["这是什么？","zhè shì shénme?"],
  ["商店在哪儿？","shāngdiàn zài nǎr?"],["这个人是谁？","zhè ge rén shì shéi?"],
  ["一、六","yī, liù"],["零、幺","líng, yāo"],["幺、零","yāo, líng"],
  ["太冷了 / 雪碧","tài lěng le / xuěbì"],["晚上好 / 芬达","wǎnshang hǎo / fēndá"],["太冷了 / 茶","tài lěng le / chá"],
  ["二零二六年","èr líng èr liù nián"],["二十六年","èrshíliù nián"],["二零六二年","èr líng liù èr nián"],["早上好","zǎoshang hǎo"],
]);
const digitWords = ["零","幺","二","三","四","五","六","七","八","九"];
const nextTaskNarration = { "canna-profile":"task-canna-profile", "ronaldo-code":"task-ronaldo-code", "ronaldo-profile":"task-ronaldo-profile", "vip-second":"task-vip-second" };
