export const ACCELERATOR = { selected: 11, applications: 82 } as const;

const newsroom = "https://autozavod.media/rubrics/people/";
export const POLYGON_URL = newsroom + "razvitie/utverzhdeny-luchshie-proekty-finalistov-pervogo-potoka-programmy-poligon-idey-i-opredelen-sostav-uch/";
export const MAGAZINE_URL = "https://autozavod.media/vmachine/articles/problemy-i-resheniya/plastik-na-ves-zolota/";
export const CAT_SOURCE_URL = "https://up-pro.ru/library/modernization/technologies_equipment/gaz-centr-additivnyh-tehnologij/";

// The publication headline is kept separate from our editorial summary.
// Month-only print issues must not acquire an invented publication day.
export type PressItem = {
  id: string;
  title: string;
  source: string;
  href: string;
  date?: string;
  summary: string;
};

export const PRESS_ITEMS = [
  {
    id: "poligon",
    title: "Утверждены лучшие проекты финалистов первого потока программы «Полигон идей» и определен состав участников второго",
    source: "Автозаводец",
    href: POLYGON_URL,
    date: "2026-12-02",
    summary: `Из ${ACCELERATOR.applications} заявок во второй поток акселератора отобрали ${ACCELERATOR.selected} инициатив. Среди них — проект Максима Каночкина по расширению услуг 3D-печати для подразделений завода и внешних заказчиков.`,
  },
  {
    id: "vm-cat",
    title: "Пластик на вес золота",
    source: "Время машин · № 2 (57)",
    href: MAGAZINE_URL,
    date: "2026-07",
    summary: "Как из задачи по замене изношенных деталей окрасочных роботов вырос Центр аддитивных технологий ГАЗ. Репортаж Татьяны Соколовой с фотографиями команды.",
  },
  {
    id: "up-pro-cat",
    title: "Пластик на вес золота: как ГАЗ создал Центр аддитивных технологий",
    source: "Управление производством",
    href: CAT_SOURCE_URL,
    date: "2026-07-30",
    summary: "Отраслевая публикация материала «Времени машин» о работе центра, экономическом эффекте и испытаниях коллаборативного робота.",
  },
  {
    id: "zr-humanoid",
    title: "Роботы-гуманоиды будут работать на покраске ГАЗелей",
    source: "За рулём",
    href: "https://www.zr.ru/content/news/983808-roboty-gumanoidy-budut-rabotat/",
    date: "2026-07-25",
    summary: "Как команда ЦАТ изготавливает запчасти для роботов и работает над лабораторным прототипом гуманоида для поддержки операторов.",
  },
  {
    id: "dzen-avtozavod-nn",
    title: "Центр аддитивных технологий – место, где печатают детали для роботов",
    source: "Автозавод NN / Дзен",
    href: "https://dzen.ru/a/al379Aez-j2Tldad",
    date: "2026-07-20",
    summary: "Почему Максим Каночкин предложил печатать комплектующие на заводе и как команда подбирает материалы для деталей окрасочных роботов.",
  },
  {
    id: "rabota-na-zavode",
    title: "Интервью: путь от слесаря до начальника отдела развития",
    source: "Работа на автозаводе",
    href: "https://rabotanazavode.ru/we-invite/specialist/",
    summary: "Максим Каночкин о переходе от обслуживания окрасочных роботов к руководству отделом развития, инноваций и аддитивных технологий ГАЗ.",
  },
  {
    id: "additive-award",
    title: "24 сотрудника стали победителями и призерами конференции «Будущее создается сегодня» в дивизионе «Коммерческие автомобили»",
    source: "Автозаводец",
    href: newsroom + "razvitie/24-sotrudnika-stali-pobeditelyami-i-prizerami-konferentsii-budushchee-sozdaetsya-segodnya-v-divizion/",
    date: "2022-06-22",
    summary: "Первое место в секции «Современные технологические процессы» на этапе дивизиона. Максим Каночкин представил проект изготовления запасных частей на 3D-принтере.",
  },
  {
    id: "engineering-expo",
    title: "Выставка проектов, выполненных для ГАЗа воспитанниками «Кванториума ГАЗ» и «Техноспейса», прошла в Корпуниверситете компании",
    source: "Автозаводец",
    href: newsroom + "karernaya-sreda/vystavka-proektov-vypolnennykh-dlya-gaza-vospitannikami-kvantoriuma-gaz-i-tekhnospeyse-proshla-v-kor/",
    date: "2022-06-08",
    summary: "Максим Каночкин оценил разработку юных инженеров и объяснил, какие требования производства нужно учесть при доработке фиксатора.",
  },
  {
    id: "pravda-nn",
    title: "Найти свой путь: как сделать карьеру на ГАЗе",
    source: "Нижегородская правда",
    href: "https://pravda-nn.ru/articles/najti-svoj-put-kak-sdelat-kareru-na-gaze/",
    date: "2021-08-31",
    summary: "Профессиональный путь от слесаря-ремонтника до главного специалиста по оборудованию. Первые решения в программировании роботов и 3D-печати.",
  },
  {
    id: "career-hobby",
    title: "Работа как хобби",
    source: "Автозаводец",
    href: newsroom + "karernaya-sreda/rabota-kak-khobbi/",
    date: "2021-08-25",
    summary: "Интервью о первых годах на заводе, самостоятельном освоении оборудования и разработке программ для окрасочного производства.",
  },
  {
    id: "it-award",
    title: "Технические решения молодых специалистов «Группы ГАЗ» реализуются на производстве",
    source: "Автозаводец",
    href: newsroom + "karernaya-sreda/tekhnicheskie-resheniya-molodykh-spetsialistov-gruppy-gaz-realizuyutsya-na-proizvodstve/",
    date: "2020-09-22",
    summary: "Мобильное приложение Максима Каночкина для оперативного управления цехом признано лучшим проектом в номинации «Информационные технологии».",
  },
] as const satisfies readonly PressItem[];

export type PressId = (typeof PRESS_ITEMS)[number]["id"];

export function pressItem(id: PressId): PressItem {
  return PRESS_ITEMS.find(item => item.id === id)!;
}
