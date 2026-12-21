import { CASEBOOK } from "@/lib/i18n/casebook";
import { PROFILE_FACTS } from "@/lib/profile-facts";
import heroImage from "@/lib/hero-image.json";

export type ContactItem = {
  id: string;
  label: string;
  value: string;
  href?: string;
};

export type PowerStackItem = {
  id: string;
  title: string;
  category: string;
  stack: string[];
  essence: string;
  keySolution: string;
  result: string;
};

export type ProjectItem = {
  id: string;
  title: string;
  category: string;
  summary: string;
  result: string;
  technologies: string[];
};

export type DomainMetric = {
  value: string;
  label: string;
};

export type BentoDomainIcon = "brain" | "robot" | "cube" | "shield";

export type BentoDomainCard = {
  id: string;
  title: string;
  description: string;
  icon: BentoDomainIcon;
  metrics?: [DomainMetric, DomainMetric];
  bullets?: readonly string[];
  showWireframe?: boolean;
};

export type ImpactMetric = {
  value: string;
  label: string;
};

export const PROFILE = {
  name: "Максим Каночкин",
  title: "Начальник отдела развития, инноваций и аддитивных технологий",
  company: "Автомобильный завод ГАЗ",
  location: "Нижний Новгород",
  website: "https://kanochkinmm.ru",
  email: "kanochkinmm@gaz.ru",
  emailPersonal: "maxi.k@mail.ru",
  phone: "+7 953 565 50 88",
  telegram: "@MaxSames",
  github: "MaxK1990II",
  githubUrl: "https://github.com/MaxK1990II",
  vkUrl: "https://vk.com/id18385380",
  maxUrl:
    "https://max.ru/u/f9LHodD0cOI9U_5US95o__gmjkzq3_4IJkK4hCHRr-2xfA-RMUTsLW011es",
  wechatId: "Maxim_Ka",
  /** Deep-link в приложение WeChat (на сайте часто блокируется ОС — есть fallback copy) */
  wechatDeepLink: "weixin://contacts/profile/Maxim_Ka",
  wechatQrSrc: "/icons/wechat-qr.png",
  photoSrc: "/maxim-kanochkin-portrait.png",
  bentoHeroSrc: heroImage.src,
  photoAlt: "Портрет Максима Каночкина",
  availabilityLabel: "Доступен",
  bentoDisplayName: "Максим Каночкин",
  heroHeadline: "Руководитель технологического развития",
  heroTagline:
    "Создал и возглавил Центр аддитивных технологий ГАЗ. С командой внедряю робототехнику и цифровые системы в производство.",
  aboutShort:
    `С ${PROFILE_FACTS.careerStartYear} года прошёл путь от слесаря-ремонтника окрасочных роботов до начальника отдела развития, инноваций и аддитивных технологий и руководителя ЦАТ на Горьковском автозаводе. В моей команде четыре сотрудника. Мы выполняем заказы шести подразделений предприятия.`,
  aboutMetaLocation: "Нижний Новгород",
  aboutMetaAvailability: "Открыт к диалогу с работодателями и редакцией",
  bentoAboutTitle: "Обо мне",
  bentoImpactTitle: "Цифры, которые говорят за себя",
  bentoConnectTitle: "Связаться",
  bentoSaveContact: "Сохранить контакт",
  bentoProjectsTitle: "Проекты",
  statusLine:
    "Now: Industrial AI & Robotics @ GAZ Group | Expert Judge @ International Engineering Contests",

  aboutManifesto:
    "Я занимаюсь цифровой трансформацией промышленности не на бумаге, а в цехах. Мой подход — создание автономных систем, которые решают конкретные задачи: от контроля качества окраски до обучения коллаборативных роботов сложным траекториям.",
  aboutPrinciples: [
    "Автономность: Разработка ИИ-решений, независимых от внешних облаков и санкционных рисков.",
    "Гибкость: Использование аддитивных технологий для моментальной адаптации производства.",
    "Безопасность: Интеграция технологий с учётом промышленной безопасности и человеческого фактора.",
  ],
  aboutKeyCompetencies: [
    "AI/CV: Построение пайплайнов детекции дефектов (YOLO/DINO), локальные голосовые интерфейсы на базе Whisper/Vosk/Qwen.",
    "Robotics: Офлайн-программирование и пусконаладка роботов.",
    "Software: Fullstack-разработка инженерных интерфейсов и дашбордов (React, Node.js, Python).",
    "Expertise: Экспертная оценка инженерных проектов и наставничество.",
  ],

  roles: [
    "Робототехник",
    "Автоматизатор",
    "Интегратор систем",
    "Мехатроник",
    "ИИ-специалист",
    "CV-инженер",
    "Data Engineer",
    "ML-архитектор",
    "Программист",
    "Разработчик",
    "Fullstack Dev",
    "Архитектор ПО",
    "3D-дизайнер",
    "Конструктор",
    "Промдизайнер",
    "Аддитивщик",
    "Инженер",
    "Проектировщик",
    "Руководитель R&D",
    "Технолог",
    "Исследователь",
    "Новатор",
    "Визуализатор",
    "Эксперт-судья",
    "Наставник",
  ] as const,

  tags: ["Робототехника", "ИИ", "3D", "Computer Vision"],

  powerStack: [
    {
      id: "industrial-ai",
      title: "Industrial AI & Vision",
      category: "AI Systems",
      stack: ["Python", "React", "Microservices", "Qwen", "Vosk", "Porcupine"],
      essence:
        "Разработка панели мониторинга цеха окраски.",
      keySolution:
        "Реализация полностью автономного голосового ассистента (Edge AI). Обработка команд в закрытом контуре предприятия без облачных сервисов.",
      result:
        "Голосовые запросы к показателям цеха в локальной сети предприятия.",
    },
    {
      id: "robotics",
      title: "Robotics & Automation",
      category: "Robotics",
      stack: ["RoboDK", "Python", "CAD"],
      essence:
        "Проектирование и пусконаладка роботизированных ячеек для высокоточных операций.",
      keySolution:
        "Разработка и оптимизация траекторий движения роботов для нанесения мастик и клеевых составов на сложные геометрические поверхности (кузова автомобилей). Интеграция систем компьютерного зрения для детекции дефектов.",
      result:
        "Собственная оснастка и программное обеспечение команды ЦАТ; опытная партия автомобилей прошла аудит качества.",
    },
    {
      id: "additive",
      title: "Additive Manufacturing",
      category: "3D / Manufacturing",
      stack: ["Bambu Lab", "FDM/SLA", "Industrial Design"],
      essence:
        "Полный цикл производства: от реверс-инжиниринга до печати функциональных деталей.",
      keySolution:
        "Оперативное изготовление оснастки, шаблонов и запасных частей для промышленного оборудования, сокращающее время простоя линий.",
      result:
        `${PROFILE_FACTS.serialPositions}+ серийных позиций; до ${PROFILE_FACTS.sparePartsCoveragePercent}% номенклатуры пластиковых вспомогательных деталей роботов окраски; эффект более ${PROFILE_FACTS.annualSavingsMillionsRub} млн ₽/год.`,
    },
    {
      id: "expertise",
      title: "Engineering Expertise",
      category: "Expertise",
      stack: ["Technical Audit", "Mentoring", "Project Management"],
      essence:
        "Оценка инженерных проектов молодых специалистов и школьников.",
      keySolution:
        "Технический аудит проектов в области робототехники, ИИ и промышленного дизайна. Наставничество и методологическая поддержка молодых инженеров.",
      result:
        "Формирование кадрового резерва и оценка жизнеспособности инновационных разработок на ранних стадиях.",
    },
  ] satisfies PowerStackItem[],

  projects: [
    {
      id: "dashboard",
      title: "ГАЗОН · Панель цеха и голосовой ассистент",
      category: "Industrial AI",
      summary: CASEBOOK.ru.cases.dashboard[1],
      result: CASEBOOK.ru.cases.dashboard[2],
      technologies: ["Python", "React", "Qwen", "Vosk", "Porcupine", "YOLOv8"],

    },
    {
      id: "cobots",
      title: "Нанесение герметика коботом",
      category: "Robotics",
      summary: CASEBOOK.ru.cases.cobots[1],
      result: CASEBOOK.ru.cases.cobots[2],
      technologies: ["CAD", "3D Printing", "Robot Programming"],

    },
    {
      id: "cat",
      title: "Центр аддитивных технологий (ЦАТ)",
      category: "Additive Tech",
      summary:
        "Полный цикл: от реверс-инжиниринга до 3D-печати функциональных деталей и промышленного дизайна.",
      result:
        `${PROFILE_FACTS.serialPositions}+ серийных позиций; до ${PROFILE_FACTS.sparePartsCoveragePercent}% номенклатуры пластиковых вспомогательных деталей роботов окраски; эффект более ${PROFILE_FACTS.annualSavingsMillionsRub} млн ₽/год.`,
      technologies: ["Bambu Lab", "FDM/SLA", "CAD", "Industrial Design"],

    },
    {
      id: "judging",
      title: "Экспертная деятельность и наставничество",
      category: "Expertise",
      summary:
        "Выступал экспертом регионального «ТехноФеста». Курировал проекты «Кванториума» и «Техноспейса».",
      result:
        "Помощь молодым инженерам в доработке решений под требования производства.",
      technologies: ["Technical Audit", "Mentoring", "Project Management"],

    },
  ] satisfies ProjectItem[],

  contacts: [
    { id: "website", label: "Сайт", value: "kanochkinmm.ru", href: "https://kanochkinmm.ru" },
    {
      id: "email-personal",
      label: "Email (личн.)",
      value: "maxi.k@mail.ru",
      href: "mailto:maxi.k@mail.ru",
    },
    {
      id: "email",
      label: "Email (завод)",
      value: "kanochkinmm@gaz.ru",
      href: "mailto:kanochkinmm@gaz.ru",
    },
    {
      id: "telegram",
      label: "Telegram",
      value: "@MaxSames",
      href: "https://t.me/MaxSames",
    },
    {
      id: "github",
      label: "GitHub",
      value: "MaxK1990II",
      href: "https://github.com/MaxK1990II",
    },
    {
      id: "vk",
      label: "ВКонтакте",
      value: "vk.com/id18385380",
      href: "https://vk.com/id18385380",
    },
    {
      id: "max",
      label: "MAX",
      value: "max.ru",
      href: "https://max.ru/u/f9LHodD0cOI9U_5US95o__gmjkzq3_4IJkK4hCHRr-2xfA-RMUTsLW011es",
    },
    {
      id: "wechat",
      label: "WeChat",
      value: "Maxim_Ka",
    },
    { id: "phone", label: "Телефон", value: "+7 953 565 50 88", href: "tel:+79535655088" },
    { id: "company", label: "Компания", value: "Автомобильный завод ГАЗ" },
    { id: "location", label: "Город", value: "Нижний Новгород" },
  ] satisfies ContactItem[],

  bentoDomains: [
    {
      id: "industrial-ai",
      title: "Промышленный\nИИ",
      description:
        "ИИ-решения для предиктивного обслуживания, контроля качества и оптимизации процессов.",
      icon: "brain",

      metrics: [
        { value: `${PROFILE_FACTS.localDataPercent}%`, label: "Данные внутри предприятия" },
        { value: "on-prem", label: "Решения в контуре предприятия" },
      ],
    },
    {
      id: "robotics",
      title: "Робототехника",
      description:
        `Интеграция роботизированных систем и программирование траекторий для ${PROFILE_FACTS.robotBodyTypes}+ типов кузовов и кабин.`,
      icon: "robot",

      metrics: [
        { value: "in-house", label: "Собственная интеграция" },
        { value: "полный цикл", label: "Разработка → ПНР → сопровождение" },
      ],
    },
    {
      id: "additive",
      title: "Аддитивные\nтехнологии",
      description:
        "Аддитивные решения полного цикла — от прототипирования до серийного выпуска.",
      icon: "cube",
      showWireframe: true,
      metrics: [
        { value: `>${PROFILE_FACTS.annualSavingsMillionsRub} млн ₽`, label: "Экономический эффект в год" },
        { value: `до ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "Охват номенклатуры пластиковых вспомогательных деталей роботов окраски" },
      ],
    },
    {
      id: "expertise",
      title: "Экспертиза",
      description:
        "Техническая экспертиза и наставничество в инженерных проектах.",
      icon: "shield",
      bullets: [
        "Промышленная стратегия",
        "Технологический роадмап",
        "Цифровая трансформация",
        "Умное производство",
        "Управление проектами",
        "Интеграция систем",
      ],
    },
  ] satisfies BentoDomainCard[],

  impactMetrics: [
    { value: `${PROFILE_FACTS.yearsInIndustry}`, label: "Лет в индустриальном секторе" },
    { value: `до ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "Охват номенклатуры пластиковых вспомогательных деталей роботов окраски" },
    { value: `${PROFILE_FACTS.itProjects}`, label: `IT/R&D проектов в ${PROFILE_FACTS.referenceYear} году` },
    { value: `${PROFILE_FACTS.inHousePercent}%`, label: "In-house разработка" },
  ] satisfies ImpactMetric[],

  connectBlurb: "Для предложений о работе — личная почта и Telegram.",
} as const;

export type ScenePhase = "intro" | "implode" | "burst" | "nebula" | "reform";
