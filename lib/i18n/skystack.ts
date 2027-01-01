import type { Locale } from "./locale";

type GameCopy = readonly [task: string, title: string, status: string, summary: string, launch: string];

export const SKYSTACK: Record<Locale, GameCopy> = {
  ru: [
    "Построить башню в SkyStack", "SkyStack · Башня из живых блоков", "Личный проект",
    "Сможете построить башню высотой 100 метров? Направляйте блоки в полёте и следите за равновесием. Друзья подхватят соседа на краю, а соперники могут столкнуть его в воду. Выбирайте капитанов и объединяйте команды.",
    "Играть в SkyStack",
  ],
  en: [
    "Build a tower in SkyStack", "SkyStack · A tower of living blocks", "Personal project",
    "Can you build a 100-metre tower? Steer each block in the air and keep the tower balanced. Friends catch a neighbour on the edge, while rivals might push them into the water. Pick captains and form alliances.",
    "Play in Russian or English",
  ],
  zh: [
    "在 SkyStack 中搭建高塔", "SkyStack · 有生命的积木塔", "个人项目",
    "你能搭出一座 100 米高的塔吗？在空中调整积木的位置，保持塔身平衡。朋友会拉住快要掉下去的伙伴，对手却可能把它推入水中。选出队长，让队伍结成联盟。",
    "开始游戏（俄语或英语）",
  ],
  ko: [
    "SkyStack에서 탑 쌓기", "SkyStack · 살아 있는 블록으로 쌓는 탑", "개인 프로젝트",
    "100m 높이의 탑을 쌓을 수 있을까요? 공중에서 블록을 움직여 탑의 균형을 잡아 보세요. 친구는 떨어지려는 이웃을 붙잡아 주지만 경쟁자는 물로 밀어 버릴 수도 있어요. 대장을 뽑고 팀끼리 동맹을 맺어 보세요.",
    "러시아어 또는 영어로 플레이",
  ],
  de: [
    "Einen Turm in SkyStack bauen", "SkyStack · Ein Turm aus lebendigen Blöcken", "Persönliches Projekt",
    "Schaffen Sie 100 Meter? Steuern Sie die Blöcke im Flug und halten Sie den Turm im Gleichgewicht. Freunde fangen einander an der Kante auf, Rivalen schubsen sich ins Wasser. Wählen Sie Kapitäne und schmieden Sie Bündnisse.",
    "Auf Russisch oder Englisch spielen",
  ],
  fr: [
    "Construire une tour dans SkyStack", "SkyStack · Une tour de blocs vivants", "Projet personnel",
    "Saurez-vous bâtir une tour de 100 mètres ? Guidez les blocs en vol et gardez la tour en équilibre. Les amis se rattrapent au bord du vide, les rivaux risquent de se pousser à l’eau. Choisissez vos capitaines et formez des alliances.",
    "Jouer en russe ou en anglais",
  ],
  hi: [
    "SkyStack में टावर बनाएँ", "SkyStack · जीवंत ब्लॉकों का टावर", "निजी प्रोजेक्ट",
    "क्या आप 100 मीटर ऊँचा टावर बना सकते हैं? हवा में ब्लॉकों को दिशा दें और टावर का संतुलन बनाए रखें। दोस्त किनारे से गिरते साथी को बचा लेते हैं, जबकि प्रतिद्वंद्वी उसे पानी में धकेल सकते हैं। कप्तान चुनें और टीमों के बीच गठबंधन बनाएँ।",
    "रूसी या अंग्रेज़ी में खेलें",
  ],
  ja: [
    "SkyStack で塔を建てる", "SkyStack · 生きたブロックの塔", "個人プロジェクト",
    "高さ100メートルの塔を築けますか？ 空中でブロックを動かし、塔のバランスを保ちましょう。仲間は端から落ちそうなブロックを助けますが、ライバルは水に突き落とすことも。キャプテンを選び、チーム同士で同盟を結びましょう。",
    "ロシア語または英語でプレイ",
  ],
  es: [
    "Construir una torre en SkyStack", "SkyStack · Una torre de bloques vivos", "Proyecto personal",
    "¿Podrás construir una torre de 100 metros? Guía los bloques en el aire y mantén la torre en equilibrio. Los amigos se ayudan al borde de la caída, pero los rivales pueden empujarse al agua. Elige capitanes y forma alianzas.",
    "Jugar en ruso o inglés",
  ],
  pt: [
    "Construir uma torre no SkyStack", "SkyStack · Uma torre de blocos vivos", "Projeto pessoal",
    "Consegue construir uma torre de 100 metros? Guie os blocos no ar e mantenha a torre em equilíbrio. Os amigos salvam quem está prestes a cair, mas os rivais podem empurrar os outros para a água. Escolha capitães e forme alianças.",
    "Jogar em russo ou inglês",
  ],
  it: [
    "Costruire una torre in SkyStack", "SkyStack · Una torre di blocchi vivi", "Progetto personale",
    "Riuscirai a costruire una torre di 100 metri? Guida i blocchi in volo e mantieni la torre in equilibrio. Gli amici salvano chi sta per cadere, mentre i rivali possono spingersi in acqua. Scegli i capitani e forma alleanze.",
    "Gioca in russo o inglese",
  ],
  tr: [
    "SkyStack’te kule inşa et", "SkyStack · Canlı bloklardan bir kule", "Kişisel proje",
    "100 metrelik bir kule inşa edebilir misiniz? Bloklara havada yön verin ve kulenin dengesini koruyun. Dostlar düşmek üzere olan komşularını tutar, rakipler ise birbirlerini suya itebilir. Kaptanları seçin ve takımlar arasında ittifaklar kurun.",
    "Rusça veya İngilizce oyna",
  ],
  ar: [
    "ابنِ برجًا في SkyStack", "SkyStack · برج من المكعبات الحية", "مشروع شخصي",
    "هل يمكنك بناء برج بارتفاع 100 متر؟ وجّه المكعبات في الهواء وحافظ على توازن البرج. ينقذ الأصدقاء من يوشك على السقوط، بينما قد يدفع الخصوم بعضهم إلى الماء. اختر القادة وشكّل تحالفات بين الفرق.",
    "العب بالروسية أو الإنجليزية",
  ],
};
