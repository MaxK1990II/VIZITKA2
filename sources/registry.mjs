export const sources = [
  {
    id: 'abok',
    name: 'АВОК',
    url: 'https://www.abok.ru/newsFeed/',
    type: 'industry',
    pattern: /\/news\.php\?id=\d+/i,
  },
  {
    id: 'region',
    name: 'Нижегородская правда',
    url: 'https://pravda-nn.ru/official/',
    type: 'regional',
    hosts: ['files.pravda-nn.ru'],
  },
  {
    id: 'sp',
    name: 'Росстандарт',
    url: 'https://protect.gost.ru/sp/changes',
    type: 'standard',
    pattern: /\/sp\/changesdetails\//i,
  },
  {
    id: 'gost',
    name: 'Росстандарт',
    url: 'https://protect.gost.ru/gost/changes',
    type: 'standard',
    pattern: /\/gost\/changesdetails\//i,
  },
  {
    id: 'pravo',
    name: 'Официальное опубликование',
    url: 'https://publication.pravo.gov.ru/',
    catalog:
      'https://publication.pravo.gov.ru/api/Documents?PageSize=200&Index=1',
    type: 'law',
  },
  {
    id: 'minstroy',
    name: 'Минстрой России',
    url: 'https://minstroyrf.gov.ru/press/',
    type: 'industry',
    pattern: /\/press\/[\w%-]+\/?$/i,
  },
  {
    id: 'bsi',
    name: 'buildingSMART International',
    url: 'https://www.buildingsmart.org/feed/',
    type: 'feed',
  },
]
export const subjects = [
  ['ОВиК', /вентиляц|отоплен|теплоснаб|теплов|кондиционир|hvac/i],
  ['Электрика', /электр|electri/i],
  ['ТИМ', /моделирован|\b(?:ifc|bim|ids|openbim)\b|информационн.{0,4} модел/i],
  ['Стоимость', /смет|стоимост|финансирован|cost/i],
  ['Сроки', /срок.{0,3} строитель|график|планирован/i],
  ['Водоснабжение', /водоснаб|водоотвед|канализац/i],
  ['Пожарная безопасность', /пожар|дымоудал|дымозащ/i],
  ['Градостроительство', /градостро|границ|землепольз|зонирован/i],
  [
    'Согласования',
    /экспертиз|согласован|наследи|разрешени.{0,3} на строитель/i,
  ],
  ['Архитектура', /архитектур|фасад/i],
  [
    'Строительство',
    /строитель|зданий|здания|сооружени|конструкц|проектиров|construction|building/i,
  ],
]
export function tags(text) {
  return subjects.filter(([, re]) => re.test(text)).map(([tag]) => tag)
}
