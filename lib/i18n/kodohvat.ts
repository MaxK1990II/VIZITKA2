import type { Locale } from "./locale";

type TrainerCopy = readonly [task: string, title: string, status: string, summary: string, launch: string];

export const ROBOT_TRAINER: Record<Locale, TrainerCopy> = {
  ru: [
    "Научить робота переносить детали", "Кодохват · 3D-тренажёр роботов FANUC", "Личный проект",
    "Напишите первую команду на виртуальном пульте и посмотрите, как движется робот. За 30 уроков с нуля вы поработаете с тремя моделями FANUC и соберёте ячейку с двумя роботами, конвейером, датчиками и контроллером (ПЛК). В личном кабинете можно продолжить с другого устройства, пройти задания дня и войти в рейтинг гильдии.",
    "Открыть тренажёр",
  ],
  en: [
    "Teach a robot to move parts", "Kodohvat · FANUC robot simulator in 3D", "Personal project",
    "Write your first command on a virtual teach pendant and watch the robot move. In 30 beginner lessons, try three FANUC models and build a cell with two robots, a conveyor, sensors and a programmable logic controller (PLC). Save your progress across devices, take on daily challenges and join the guild leaderboard.",
    "Launch simulator in Russian",
  ],
  zh: [
    "教机器人搬运零件", "Kodohvat · FANUC 机器人 3D 仿真训练", "个人项目",
    "在虚拟示教器上编写第一条指令，观察机器人如何移动。通过 30 节零基础课程，你将操作三款 FANUC 机器人，搭建一个包含两台机器人、输送带、传感器和可编程逻辑控制器（PLC）的工作站。登录个人账户后，可跨设备继续学习、完成每日任务并加入公会排行榜。",
    "打开俄语版模拟器",
  ],
  ko: [
    "로봇에 부품 이송 방법 가르치기", "Kodohvat · FANUC 로봇 3D 시뮬레이터", "개인 프로젝트",
    "가상 티치 펜던트에 첫 명령을 입력하고 로봇의 움직임을 확인해 보세요. 초보자를 위한 30개 수업에서 FANUC 로봇 세 기종을 다루고 로봇 두 대와 컨베이어, 센서, 제어기(PLC)로 작업 셀을 구성합니다. 프로필에 진도를 저장하고 다른 기기에서 이어서 학습하세요. 일일 과제와 길드 순위표도 있습니다.",
    "러시아어 시뮬레이터 열기",
  ],
  de: [
    "Einem Roboter den Teiletransport beibringen", "Kodohvat · 3D-Simulator für FANUC-Roboter", "Persönliches Projekt",
    "Geben Sie Ihren ersten Befehl am virtuellen Bediengerät ein und beobachten Sie die Bewegung. In 30 Lektionen für Einsteiger lernen Sie drei FANUC-Modelle kennen und bauen eine Zelle mit zwei Robotern, einem Förderband, Sensoren und einer Steuerung (SPS) auf. Mit einem Profil können Sie auf anderen Geräten weitermachen, Tagesaufgaben lösen und an der Gildenrangliste teilnehmen.",
    "Simulator auf Russisch öffnen",
  ],
  fr: [
    "Apprendre à un robot à déplacer des pièces", "Kodohvat · Simulateur 3D de robots FANUC", "Projet personnel",
    "Saisissez votre première commande sur le pupitre virtuel et observez le robot en mouvement. En 30 leçons pour débutants, découvrez trois modèles FANUC et assemblez une cellule avec deux robots, un convoyeur, des capteurs et un automate programmable. Avec un profil, reprenez sur un autre appareil, relevez les défis du jour et rejoignez le classement de la guilde.",
    "Ouvrir le simulateur en russe",
  ],
  hi: [
    "रोबोट को पुर्ज़े उठाना और रखना सिखाएँ", "Kodohvat · FANUC रोबोट का 3D सिम्युलेटर", "निजी प्रोजेक्ट",
    "वर्चुअल कंट्रोल पैनल पर पहला निर्देश लिखें और रोबोट को चलते देखें। शुरुआती स्तर के 30 पाठों में आप FANUC के तीन मॉडल चलाएँगे और दो रोबोट, एक कन्वेयर, सेंसर और प्रोग्राम करने योग्य कंट्रोलर (PLC) को जोड़कर एक रोबोटिक सेल बनाएँगे। अपनी प्रगति सेव करें, दूसरे डिवाइस पर सीखना जारी रखें और रोज़ के मिशन पूरे करके गिल्ड की रैंकिंग में शामिल हों।",
    "रूसी में सिम्युलेटर खोलें",
  ],
  ja: [
    "ロボットに部品の搬送を教える", "Kodohvat · FANUC ロボットの 3D シミュレーター", "個人プロジェクト",
    "仮想のティーチペンダントに最初の命令を入力し、ロボットの動きを確認します。初心者向けの全30レッスンで FANUC の3機種を操作し、ロボット2台、コンベヤー、センサー、制御装置（PLC）を組み合わせてロボットセルを構築します。プロフィールを作ると、別の端末で続きから学べるほか、毎日の課題やギルドのランキングにも参加できます。",
    "ロシア語版を開く",
  ],
  es: [
    "Enseñar a un robot a trasladar piezas", "Kodohvat · Simulador 3D de robots FANUC", "Proyecto personal",
    "Escribe tu primera instrucción en el panel virtual y observa cómo se mueve el robot. En 30 lecciones desde cero, manejarás tres modelos de FANUC y montarás una célula con dos robots, una cinta transportadora, sensores y un controlador programable (PLC). Con un perfil puedes continuar en otro dispositivo, completar retos diarios y participar en la clasificación del gremio.",
    "Abrir el simulador en ruso",
  ],
  pt: [
    "Ensinar um robô a mover peças", "Kodohvat · Simulador 3D de robôs FANUC", "Projeto pessoal",
    "Escreva seu primeiro comando no painel virtual e veja o robô se mover. Em 30 aulas para iniciantes, você vai operar três modelos da FANUC e montar uma célula com dois robôs, uma esteira, sensores e um controlador lógico programável (CLP). Com um perfil, você pode continuar em outro dispositivo, cumprir missões diárias e entrar no ranking da guilda.",
    "Abrir o simulador em russo",
  ],
  it: [
    "Insegnare a un robot a spostare i pezzi", "Kodohvat · Simulatore 3D di robot FANUC", "Progetto personale",
    "Inserisci il primo comando sul pannello virtuale e osserva il movimento del robot. In 30 lezioni per principianti imparerai a usare tre modelli FANUC e a costruire una cella con due robot, un nastro trasportatore, sensori e un controllore programmabile (PLC). Con un profilo puoi continuare su un altro dispositivo, completare le sfide quotidiane e partecipare alla classifica della gilda.",
    "Apri il simulatore in russo",
  ],
  tr: [
    "Robota parça taşımayı öğretmek", "Kodohvat · FANUC robotları için 3D simülatör", "Kişisel proje",
    "Sanal kumandada ilk komutunuzu yazın ve robotun hareketini izleyin. Başlangıç düzeyindeki 30 derste üç FANUC modelini kullanacak, iki robot, bir konveyör, sensörler ve programlanabilir kontrolör (PLC) ile bir robot hücresi kuracaksınız. Profilinizle başka bir cihazdan devam edebilir, günlük görevleri tamamlayabilir ve lonca sıralamasına katılabilirsiniz.",
    "Simülatörü Rusça aç",
  ],
  ar: [
    "تدريب روبوت على نقل القطع", "Kodohvat · محاكي ثلاثي الأبعاد لروبوتات FANUC", "مشروع شخصي",
    "اكتب أول أمر على لوحة التحكم الافتراضية وراقب حركة الروبوت. في 30 درسًا للمبتدئين، ستجرّب ثلاثة طرازات من FANUC وتبني خلية تضم روبوتين وسيرًا ناقلًا وحساسات ووحدة تحكم منطقية قابلة للبرمجة (PLC). يمكنك متابعة التعلّم من جهاز آخر عبر ملفك الشخصي وإكمال المهام اليومية والمشاركة في ترتيب النقابة.",
    "افتح المحاكي باللغة الروسية",
  ],
};
