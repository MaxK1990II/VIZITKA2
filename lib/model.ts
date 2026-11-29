export type Article = {
  id: string
  title: string
  summary: string
  action: string
  paragraphs: string[]
  topics: string[]
  kind: string
  region: string
  source: string
  url: string
  date: string
  art: string
  frame?: string
  frameAlt?: string
  priority: number
  roles: string[]
  minutes: number
  shelf?: boolean
  video?: {
    provider: 'youtube' | 'vk' | 'rutube' | 'tiktok' | 'instagram'
    watchUrl: string
    embedUrl: string
  }
  doc?: string
  approved?: string
  effective?: string
  status?: string
  revised?: string
  steps?: string[]
  quiz?: { question: string; answers: string[]; correct: number; why: string }
  counsel?: {
    gist: string
    exhibit?: { src: string; alt: string; caption: string }
    check: string[]
    change: string[]
  }
}
export type Edition = {
  day: string
  articles: Article[]
  lesson: Article | null
}
export const topics = [
  'ОВиК',
  'Нормы',
  'Архитектура',
  'Градостроительство',
  'Согласования',
  'ТИМ',
  'Электрика',
  'Стоимость',
  'Строительство',
  'Сроки',
  'Водоснабжение',
  'Пожарная безопасность',
]
export const roles = [
  'Руководитель проекта',
  'ГИП',
  'Инженер',
  'ТИМ-координатор',
]
export const artNames: Record<string, string> = {
  air: 'Воздуховод на фасаде здания',
  concrete: 'Жилой дом и линия границы участка',
  bim: 'Информационная модель здания',
  power: 'Оборудование электрического щита',
}
export const dateLabel = (d: string, year = true) =>
  new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    ...(year ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  })
    .format(new Date(d.slice(0, 10) + 'T12:00:00Z'))
    .replace(' г.', '')
