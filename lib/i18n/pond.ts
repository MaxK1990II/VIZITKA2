import type { Locale } from "./locale";

type PondCopy = readonly [task: string, title: string, status: string, summary: string, launch: string];

export const POND: Record<Locale, PondCopy> = {
  ru: [
    "Поиграть в «До первого заплыва»", "До первого заплыва · Большая заводь", "Личный проект",
    "Как дотянуться до солнца и двух кувшинок, если у вас 100 икринок? Стройте из живой кладки, переносите икринки и следите за нагрузкой. При разрыве подруги делятся слизью. Когда рвутся сразу две ветки, каждая решает, кому помочь первой.",
    "Играть в «Большую заводь»",
  ],
  en: [
    "Play Before the First Swim", "Before the First Swim · The Big Pond", "Personal project",
    "Can you reach the sun and two water lilies with 100 frog eggs? Move eggs to build a living structure and balance the load. When two branches start to tear, each egg weighs the danger against its friendships and decides where to send its gel.",
    "Play in Russian",
  ],
  zh: [
    "试玩《第一次游泳之前》", "第一次游泳之前 · 大池塘", "个人项目",
    "用 100 颗蛙卵搭出一座活的结构，伸向阳光和两朵睡莲。移动蛙卵来分散重量。当两条分支同时撕裂，每颗蛙卵都会权衡险情和友情，决定先把胶质送给谁。",
    "开始游戏（俄语）",
  ],
  ko: [
    "첫 헤엄을 앞두고 플레이하기", "첫 헤엄을 앞두고 · 큰 연못", "개인 프로젝트",
    "개구리알 100개로 햇살과 수련 두 송이에 닿아 보세요. 알을 옮겨 무게를 분산하세요. 두 갈래가 동시에 찢어지면 알들은 위험과 우정의 깊이를 따져 누구에게 먼저 젤을 보낼지 결정합니다.",
    "러시아어로 플레이",
  ],
  de: [
    "Vor dem ersten Schwimmen spielen", "Vor dem ersten Schwimmen · Der große Teich", "Privates Projekt",
    "Erreiche mit 100 Froscheiern die Sonne und zwei Seerosen. Versetze die Eier, um die Last zu verteilen. Reißen zwei Äste gleichzeitig, wägt jedes Ei Gefahr und Freundschaft ab und entscheidet, wem es zuerst sein Gel schickt.",
    "Auf Russisch spielen",
  ],
  fr: [
    "Jouer à Avant la première nage", "Avant la première nage · Le grand étang", "Projet personnel",
    "Avec 100 œufs de grenouille, rejoignez le soleil et deux nénuphars. Déplacez les œufs pour répartir le poids. Si deux branches se déchirent, chaque œuf tient compte du danger et de ses amitiés pour décider à qui envoyer son gel en premier.",
    "Jouer en russe",
  ],
  hi: [
    "पहली तैराकी से पहले खेलें", "पहली तैराकी से पहले · बड़ा तालाब", "निजी प्रोजेक्ट",
    "मेंढक के 100 अंडों से ऐसी संरचना बनाएँ जो सूरज और दो कुमुदिनियों तक पहुँचे। वज़न बाँटने के लिए अंडों की जगह बदलें। दो शाखाएँ एक साथ टूटने लगें तो हर अंडा खतरे और दोस्ती को तौलकर तय करता है कि पहले किसे जेल भेजे।",
    "रूसी में खेलें",
  ],
  ja: [
    "「初めて泳ぐ日まで」を遊ぶ", "初めて泳ぐ日まで · 大きな池", "個人プロジェクト",
    "100個のカエルの卵をつなげて、太陽と2輪のスイレンを目指そう。卵を動かして重さを分散させます。2本の枝が同時に裂け始めると、卵たちは危険の大きさと友情の深さを考えて、誰に先にジェルを送るか決めます。",
    "ロシア語で遊ぶ",
  ],
  es: [
    "Jugar a Antes del primer chapuzón", "Antes del primer chapuzón · El gran estanque", "Proyecto personal",
    "Alcanza el sol y dos nenúfares con 100 huevos de rana. Mueve los huevos para repartir el peso. Si dos ramas se desgarran a la vez, cada huevo sopesa el peligro y la amistad para decidir a quién enviar primero su gel.",
    "Jugar en ruso",
  ],
  pt: [
    "Jogar Antes do primeiro mergulho", "Antes do primeiro mergulho · A grande lagoa", "Projeto pessoal",
    "Chegue ao sol e a dois nenúfares com 100 ovos de rã. Mova os ovos para distribuir o peso. Se dois ramos começarem a se romper ao mesmo tempo, cada ovo avalia o perigo e a amizade para decidir a quem enviar o gel primeiro.",
    "Jogar em russo",
  ],
  it: [
    "Gioca a Prima della prima nuotata", "Prima della prima nuotata · Il grande stagno", "Progetto personale",
    "Raggiungi il sole e due ninfee con 100 uova di rana. Sposta le uova per distribuire il peso. Quando due rami iniziano a cedere insieme, ogni uovo valuta il pericolo e i legami di amicizia per decidere a chi mandare il gel per primo.",
    "Gioca in russo",
  ],
  tr: [
    "İlk Yüzüşten Önce oyununu oyna", "İlk Yüzüşten Önce · Büyük Gölet", "Kişisel proje",
    "100 kurbağa yumurtasıyla güneşe ve iki nilüfere ulaş. Ağırlığı dağıtmak için yumurtaların yerini değiştir. İki dal aynı anda kopmaya başladığında her yumurta tehlikeyi ve dostluklarını tartarak jeli önce kime göndereceğine karar verir.",
    "Rusça oyna",
  ],
  ar: [
    "العب «قبل السباحة الأولى»", "قبل السباحة الأولى · البركة الكبيرة", "مشروع شخصي",
    "صِل إلى الشمس وزهرتي نيلوفر باستخدام ١٠٠ بيضة ضفدع. حرّك البيض لتوزيع الوزن. عندما يبدأ فرعان بالتمزق معًا، توازن كل بيضة بين شدة الخطر وقوة الصداقة لتقرر لمن ترسل الهلام أولًا.",
    "العب بالروسية",
  ],
};
